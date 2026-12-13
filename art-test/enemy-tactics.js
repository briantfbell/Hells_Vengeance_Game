"use strict";
// Deliberate game tactics, not claims about historical Pathfinder feats.
window.EnemyTactics=(()=>{
 function plan(enemies,units,hp,stats,round){
  const live=units.filter(u=>hp[u.id]>0);
  enemies.forEach((e,i)=>{
   e.intent=null;if(e.hp<=0||!live.length)return;
   let target=live[(round-1+i)%live.length],move='Strike',extra=0,effect=null,physical=true;
   if(e.id==='cultist'){target=live.reduce((a,b)=>hp[b.id]/stats[b.id].hp<hp[a.id]/stats[a.id].hp?b:a);move='Press';}
   else if(/^deputy[1-4]$/.test(e.id)){move='Sap strike';}
   else if(e.id==='ovinnik'){move=round%2?'Heavy claw':'Claw';extra=round%2?3:0;}
   else if(e.id==='bolgart_wereboar'){if(round===1)target=live.find(u=>u.id==='jamal')||target;move=round%2?'Gore charge':'Tusk strike';extra=round%2?3:0;}
   else if(e.id==='devil_hog'){move=(round+i)%2?'Tusk charge':'Tusk strike';extra=(round+i)%2?2:0;}
   else if(e.id==='bolgart'){move='Brawling swing';target=live[(round-1)%Math.min(2,live.length)];}
   else if(e.id==='viggo'){move=round%2?'Scimitar cut':'Heavy slash';extra=round%2?0:2;}
   else if(e.id==='false_knight'){move=round%2?'Sword strike':'Heavy strike';extra=round%2?0:2;}
   else if(e.id==='jonas'){move='Cutlass strike';}
   else if(e.id==='angel_bro'){move=round%2?'Longsword cut':'Heavy sword strike';extra=round%2?0:2;}
   else if(e.id==='jalila'){move=round%2?'Unarmed strike':'Driving palm';extra=round%2?0:2;}
   else if(e.id==='lamashtu_sentry'){move='Curved blade';}
   else if(e.id==='lamashtu_adept'){move=round%2?'Staff strike':'Heavy staff';extra=round%2?0:2;}
   else if(e.id==='kantaria_guard'){move='Sword strike';}
   else if(e.id==='fastness_paladin'){move=round%2?'Sword cut':'Shield-led strike';extra=round%2?0:2;}
   else if(e.id==='fastness_cleric'){move='Mace strike';}
   else if(e.id==='fastness_mage'){move=round%2?'Arcane bolt':'Charged bolt';extra=round%2?0:3;effect='arcaneBolt';physical=false;}
   else if(e.id==='fastness_warpriest'){move=round%2?'Hammer blow':'Heavy hammer';extra=round%2?0:2;}
   else if(e.id==='fex'){move=round%2?'Arcane bolt':'Ritual lightning';extra=round%2?0:3;effect='arcaneBolt';physical=false;}
   else if(e.id==='arego_bearded_devil'){move=round%2?'Raking claws':'Barbed lash';extra=round%2?0:2;}
   else if(e.id==='arego_viona'){move=round%2?'Shield-led cut':'Countering slash';extra=round%2?2:0;}
   else if(e.id==='arego_champion'){move=round%2?'Glaive thrust':'Sweeping glaive';extra=round%2?0:2;}
   else if(e.id==='senara_balisse'){move=round%2?'Longsword sweep':'Radiant flame';extra=round%2?0:3;effect=round%2?null:'balisse_flame';physical=round%2!==0;}
   else if(e.id==='whisper_unicorn'){move=round%2?'Horn thrust':'Hoof strike';}
   else if(e.id==='whisper_spider'){move='Venomous bite';}
   else if(e.id==='whisper_ettercap'){move=round%2?'Hooked claws':'Spider bite';}
   else if(e.id==='whisper_giant'){move=round%2?'Club swing':'Heavy club swing';extra=round%2?0:2;}
   else if(e.id==='whisper_bear'){move=round%2?'Raking claw':'Maul';extra=round%2?0:2;}
   else if(e.id==='south_road_knight'){move=round%2?'Lance charge':'Cavalry thrust';extra=round%2?2:0;}
   else if(e.id==='darkrain_bear'){move=round%2?'Raking claws':'Bite';extra=round%2?0:2;}
   else if(e.id==='ilnius_sylvestra'){
    move=round%2?'Silent Vigil shot':'Silent Vigil aimed shot';
    extra=round%2?0:3;
   }
   else if(e.id==='ilnius_archon_statue'){
    const hammer=(round+i)%3===0;
    move=hammer?'Hammer slam':'Stone hammer';
    extra=hammer?2:0;
   }
   else if(e.id==='parnoneryx'){
    const breath=round%3===2;
    move=breath?'Fire breath':round%3===0?'Wing slam':'Bite and claws';
    extra=breath?4:round%3===0?2:0;
    effect=breath?'parnoneryx_breath':null;
    physical=!breath;
   }
   else if(e.id==='tathlum_cave_giant'){move='Heavy club swing';extra=round%2?1:3;}
   else if(e.id==='luthon_malix'){
    physical=false;move=round%2?'Arcane bolt':'Infernal blast';extra=round%2?0:3;effect='arcaneBolt';
   }
   else if(e.id==='barrow_druid'){
    physical=round%2===0;
    move=physical?'Oak staff':'Thorn volley';
    extra=physical?0:2;
    effect=physical?null:'arcaneBolt';
   }
   else if(e.id==='sethic'){
    physical=round%2===0;
    move=physical?'Hidden dagger':'Arcane bolt';
    extra=physical?0:3;
    effect=physical?null:'arcaneBolt';
   }
   else if(e.id==='vokadus'){move=round%2?'Heavy mace':'Overhead mace';extra=round%2?0:2;}
   else if(e.id==='gray_man'){move=(round+i)%2?'Dagger thrust':'Low slash';}
   else if(e.id==='egorian_bodyguard'){move='Longsword cut';}
   else if(e.id==='oppian'){move=round%2?'Sword cut':'Heavy sword cut';extra=round%2?0:2;}
   else if(e.id==='fastness_archon'){move=round%2?'Greatsword cut':'Radiant strike';extra=round%2?0:2;}
   else if(e.id==='court_rhona'){move=round%2?'Twin hand axes':'Press the crossing';extra=round%2?1:0;}
   else if(e.id==='lencia'){move=round%2?'Longsword cut':'Shield-led strike';extra=round%2?0:2;}
   else if(e.id==='court_ranger'){move='Hand axe';}
   else if(e.id==='manticore'){move=round%2?'Tail-spine volley':'Diving claws';extra=round%2?0:2;target=live.find(u=>u.id==='jason')||target;}
   else if(e.id==='armory_bo'){target=live.find(u=>u.id==='freya')||target;move='Repeating crossbow';}
   else if(e.id==='armory_dent'){move='Longsword';}
   else if(e.id==='heist_ranger'){move='Hand axe';}
   else if(e.id==='porch_guard'){move='Sword strike';}
   else if(e.id==='church_acolyte'){move='Sword cut';}
   else if(['twin1','twin2'].includes(e.id)){move='Heavy mace';}
   else if(e.id==='allamar'){move=round%2?'Sword strike':'Spiritual sword';extra=round%2?0:2;physical=round%2!==0;}
   else if(e.id==='celestial_wolf'){move='Celestial bite';}
   // Rank-and-file pairs focus together; intentions remain visible while initiative determines when they act.
   if(['kantaria_guard','court_ranger','church_acolyte','heist_ranger'].includes(e.id))target=live[(round-1+Math.floor(i/2))%live.length];
   e.intent={target:target.id,move,extra,heavy:extra>0,round,effect,physical,canMend:e.id==='fastness_cleric'&&round%2===0,battlePrayer:e.id==='fastness_warpriest'&&round%2===0&&!e.prayerSpent};
  });
 }
 function defense(target,enemies,stats){
  const covered=target.resolve&&enemies.some(enemy=>enemy.id==='fastness_archon'&&enemy.hp>0);
  return stats[target.id].ac+(covered?2:0);
 }
 const damage=(value,guard,armor=0)=>{const through=Math.max(0,value-armor);return guard&&through>0?Math.max(1,Math.floor(through/2)):through;};
 const compactMoves={'Shield-led strike':'Shield strike','Silent Vigil aimed shot':'Aimed shot'};
 function preview(enemy,names,compact=false,enemies,hp){
  const intent=enemy.intent;
  if(!intent)return '';
  const label=((compact&&enemy.shortName)||enemy.name)+' · ';
  if(enemy.actedRound===intent.round)return label+'Done this round';
  const target=' → '+names[intent.target];
  const attack=((compact&&compactMoves[intent.move])||intent.move)+target;
  // Clerics can only help another living foe. Support can still resolve
  // before the check for a fallen target, and a revival can restore a strike.
  const mend=intent.canMend&&(!enemies||enemies.some(e=>e!==enemy&&e.hp>0));
  if(hp?.[intent.target]===0){
   const option=mend?'Mend':intent.battlePrayer?'Pray':'';
   const condition=mend?'Mend if an ally is wounded. ':intent.battlePrayer?'Battle prayer at half HP or below. ':'';
   return label+(compact?(option?option+'? ':'Skip · ')+names[intent.target]+' down':condition+'No attack while '+names[intent.target]+' is down.');
  }
  if(enemy.id==='allamar'&&intent.round%2===0)return label+(compact?'Heal + sword'+target:'Channel energy (self, up to 5 HP), then '+attack);
  if(mend)return label+(compact?'Mend or attack'+target:'Mend if an ally is wounded, else '+attack);
  if(intent.battlePrayer)return label+(compact?'Pray or attack'+target:'Battle prayer at half HP or below, else '+attack);
  return label+attack;
 }
 return {plan,defense,damage,preview};
})();
