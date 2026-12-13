'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const primary=JSON.stringify(require('./fixtures/checkpoint-chapter13-v15.json'));
function press(app,...buttons){
 for(const b of buttons)app.evaluate('Port.press('+b+');Port.release('+b+');');
}
function rows(app){
 app.evaluate('Port.render()');
 return app.drawing().filter(c=>c.op==='text').map(c=>c.args);
}
function marked(app){
 return rows(app).filter(([x,y,label])=>label.endsWith(' (session)')).map(r=>r[2]);
}
function message(app,pattern){
 const value=app.evaluate('noticeText()');
 assert.match(value,pattern);
 assert.ok(rows(app).some(([x,y,text])=>y===401&&text===value&&x+text.length*11<=622),value);
}

test('failed settings remain visible past the notice, under checkpoint warnings and on the pause shortcut',()=>{
 const a=createSession({primary,preferences:JSON.stringify({version:1,music:50,effects:100,reduced:false}),quickDice:'false'});
 const before=a.files(),native=a.context.Native;
 const {writePreferences,writeQuickDice}=native;
 native.writePreferences=()=>false;
 native.writeQuickDice=()=>{throw Error('read-only');};
 a.evaluate('resume()');
 press(a,8,7,3);
 message(a,/could not be saved.*SD/);
 a.evaluate('Port.tick(6)');
 assert.equal(a.evaluate('noticeText()'),'');
 assert.deepEqual(marked(a),['75% (session)']);
 press(a,1,3,1,3,1,1,1,4);
 message(a,/session only.*SD/);
 assert.equal(a.audioState.musicPercent,75);
 assert.equal(a.audioState.effectsPercent,0);
 assert.equal(a.evaluate('reduce.matches'),true);
 assert.deepEqual(marked(a),['75% (session)','Off (session)','On (session)','On (session)']);
 a.evaluate('setCheckpointError()');
 press(a,5,1,1,1,4);
 message(a,/^Save failed/);
 assert.ok(rows(a).some(([x,y,label])=>label==='100% unsaved'&&x+label.length*11<=270));
 assert.deepEqual(a.files(),before);
 press(a,7);
 native.writePreferences=writePreferences;
 press(a,3);
 message(a,/^Save failed/);
 assert.deepEqual(marked(a),['On (session)']);
 a.evaluate('clearCheckpointError()');
 message(a,/^Audio and motion saved/);
 assert.deepEqual(JSON.parse(a.files().preferences),{version:1,music:0,effects:0,reduced:true});
 assert.equal(a.files().preferencesBackup,before.preferences);
 native.writeQuickDice=writeQuickDice;
 press(a,0,0,4);
 message(a,/^Quick dice saved/);
 assert.deepEqual(marked(a),[]);
 const reloaded=createSession(a.files());
 assert.equal(reloaded.audioState.musicPercent,0);
 assert.equal(reloaded.audioState.effectsPercent,0);
 assert.equal(reloaded.evaluate('reduce.matches'),true);
 assert.equal(reloaded.files().primary,primary);
});

test('saving Quick dice never claims to save a failed volume change and pause can retry the group',()=>{
 const a=createSession({primary}),native=a.context.Native,save=native.writePreferences;
 a.evaluate('resume()');
 native.writePreferences=()=>{throw Error('full');};
 press(a,8,7,3,0,0,4);
 assert.equal(a.files().quickDice,'true');
 message(a,/^Quick dice saved/);
 assert.deepEqual(marked(a),['75% (session)']);
 assert.equal(createSession(a.files()).audioState.musicPercent,50);
 native.writePreferences=save;
 press(a,5,1,1,1,4);
 message(a,/^Preferences saved/);
 assert.equal(createSession(a.files()).audioState.musicPercent,100);
 press(a,7);
 assert.deepEqual(marked(a),[]);
 assert.equal(a.files().primary,primary);
});
