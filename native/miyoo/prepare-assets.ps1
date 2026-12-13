param([string]$Ffmpeg)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$dest=Join-Path $PSScriptRoot 'dist/App/HellsVengeance/assets'
$null=New-Item -ItemType Directory -Force -Path $dest
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Color].Assembly.Location,(Join-Path $PSHOME 'System.Private.Windows.GdiPlus.dll'),(Join-Path $PSHOME 'System.Private.Windows.Core.dll')) -TypeDefinition @"
using System.Drawing;
using System.Drawing.Imaging;
public static class AtlasKey {
 public static void Save(Bitmap source,string path,int[] crop) {
  bool trim=crop!=null && crop.Length>0;
  int width=source.Width,height=source.Height;
  if(trim) {
   if(crop.Length!=4 || width%64!=0 || height%64!=0 || crop[0]<0 || crop[1]<0 ||
      crop[2]<=0 || crop[3]<=0 || crop[0]+crop[2]>64 || crop[1]+crop[3]>64)
    throw new System.ArgumentException("Invalid 64 px field crop for "+path);
   width=width/64*crop[2];
   height=height/64*crop[3];
  }
  using(var output=new Bitmap(width,height,PixelFormat.Format24bppRgb)) {
   for(int y=0;y<source.Height;y++) for(int x=0;x<source.Width;x++) {
    Color c=source.GetPixel(x,y);
    int dx=x,dy=y;
    if(trim) {
     int col=x%64-crop[0],row=y%64-crop[1];
     if(col<0 || row<0 || col>=crop[2] || row>=crop[3]) {
      if(c.A>=128) throw new System.InvalidOperationException(
       "Field crop would hide pixel at "+x+","+y+" in "+path);
      continue;
     }
     dx=x/64*crop[2]+col;
     dy=y/64*crop[3]+row;
    }
    output.SetPixel(dx,dy,c.A<128?Color.Magenta:Color.FromArgb(c.R,c.G,c.B));
   }
   output.Save(path,ImageFormat.Bmp);
  }
 }
}
"@
. (Join-Path $PSScriptRoot 'asset-cache.ps1')
$assetCache=New-HVAssetCache (Join-Path $repo 'art-test') $dest (Join-Path $PSScriptRoot 'build/asset-cache.json') @($PSCommandPath,(Join-Path $PSScriptRoot 'asset-cache.ps1'))
$manifest=Get-Content (Join-Path $PSScriptRoot 'build/assets.json') -Raw | ConvertFrom-Json
if(-not $manifest.spriteCleanRects -or -not $manifest.spriteCleanup.sha256){throw 'Missing source sprite cleanup metadata; run generate.cjs first.'}
foreach($map in $manifest.maps.PSObject.Properties){
 $mapLayer=$manifest.mapLayers.($map.Name);$gatePatch=if($mapLayer.openGatePatch){$manifest.nativeGatePatch}else{$null}
 $mapSources=@($map.Value);if($mapLayer.openGatePatch){if(-not $gatePatch.base -or $gatePatch.polygon.Count -lt 3){throw 'Missing original open-gate composite geometry'};$mapSources+=@($gatePatch.base,$gatePatch.source)}
 $lit=$map.Name -in $manifest.fieldLighting
 if($lit){$mapSources+=@('field-light.js','../native/miyoo/bake-field-light.cjs')}
 $ripples=if($mapLayer.background.type -eq 'ocean'){$manifest.oceanRows}else{$null}
 if(Test-HVAssetCache $assetCache ($map.Name+'.bmp') @{image=$map.Value;layer=$mapLayer;name=$map.Name;gatePatch=$gatePatch;ripples=$ripples} $mapSources){continue}
 $im=[Drawing.Image]::FromFile((Join-Path $repo ('art-test/'+$map.Value)))
 # The original 1653 x 951 combat artwork fills the desktop's 640 x 368
 # battlefield. Stretching to 480 squeezed its rings behind the command panel.
 $height=if($map.Name -eq 'combat'){368}elseif($map.Name -in @('title','briefing','safehouse') -or $map.Name.StartsWith('journey-')){480}else{400}
 $bmp=[Drawing.Bitmap]::new(640,$height,[Drawing.Imaging.PixelFormat]::Format24bppRgb)
 $g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::FromArgb(11,16,24));$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half
 $layer=$manifest.mapLayers.($map.Name);if($layer.background.palette){$g.Clear([Drawing.ColorTranslator]::FromHtml($layer.background.palette[1]))}elseif($layer.background.color){$g.Clear([Drawing.ColorTranslator]::FromHtml($layer.background.color))};if($layer.background.type -eq 'ocean'){
  $water=$layer.background;$g.Clear([Drawing.ColorTranslator]::FromHtml($water.palette[0]))
  # Bake the exact phase-zero ocean reused by the native underlay.
  foreach($row in $manifest.oceanRows){
   $ink=[Drawing.ColorTranslator]::FromHtml($water.palette[$row[3]])
   $brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb([int]$row[4],$ink))
   try{
    for($y=$row[1];$y -lt $height;$y+=256){
     for($x=$row[0];$x -lt 640;$x+=256){
      $g.FillRectangle($brush,[int]$x,[int]$y,[int]$row[2],1)
     }
    }
   }finally{$brush.Dispose()}
  }
  if($null -ne $water.waterline){$landBrush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($water.landColor));$g.FillRectangle($landBrush,0,0,640,[single]($water.waterline*$height/400));$landBrush.Dispose()}
 };if($layer.background.surface){$surface=$layer.background.surface;$surfaceBrush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($surface.color));$g.FillRectangle($surfaceBrush,[single]$surface.x,[single]($surface.y*$height/400),[single]$surface.w,[single]($surface.h*$height/400));$surfaceBrush.Dispose()};if($layer.background.type -eq 'sky'){$sky=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Rectangle]::new(0,0,640,$height),[Drawing.Color]::Black,[Drawing.Color]::White,[single]90);$blend=[Drawing.Drawing2D.ColorBlend]::new(3);$blend.Colors=[Drawing.Color[]]@([Drawing.ColorTranslator]::FromHtml('#121826'),[Drawing.ColorTranslator]::FromHtml('#32384d'),[Drawing.ColorTranslator]::FromHtml('#685260'));$blend.Positions=[single[]]@(0,.55,1);$sky.InterpolationColors=$blend;$g.FillRectangle($sky,0,0,640,$height);$sky.Dispose()};if($layer.openGatePatch){
  $jail=[Drawing.Image]::FromFile((Join-Path $repo ('art-test/'+$gatePatch.base)));$gateState=$g.Save();$gatePath=[Drawing.Drawing2D.GraphicsPath]::new()
  try{$g.DrawImage($jail,0,0,640,$height);$points=[Drawing.PointF[]]@($gatePatch.polygon | ForEach-Object {[Drawing.PointF]::new([single]($_[0]*640/$gatePatch.sourceWidth),[single]($_[1]*$height/$gatePatch.sourceHeight))});$gatePath.AddPolygon($points);$g.SetClip($gatePath,[Drawing.Drawing2D.CombineMode]::Intersect);$g.DrawImage($im,0,0,640,$height)}finally{$g.Restore($gateState);$gatePath.Dispose();$jail.Dispose()}
 }elseif($layer.contain){$mapScale=[Math]::Min(640/$im.Width,$height/$im.Height);$mapWidth=[int][Math]::Round($im.Width*$mapScale);$mapHeight=[int][Math]::Round($im.Height*$mapScale);$g.DrawImage($im,[int][Math]::Round((640-$mapWidth)/2),[int][Math]::Round(($height-$mapHeight)/2),$mapWidth,$mapHeight)}else{$g.DrawImage($im,0,0,640,$height)};$bmp.Save((Join-Path $dest ($map.Name+'.bmp')),[Drawing.Imaging.ImageFormat]::Bmp);$g.Dispose();$bmp.Dispose();$im.Dispose()
 if($lit){
  & node (Join-Path $PSScriptRoot 'bake-field-light.cjs') $map.Name
  if($LASTEXITCODE -ne 0){throw "Could not light $($map.Name)"}
 }
}
$baseAtlases=@(@{name='walking';w=1024;h=448;entries=$manifest.walking;cellHeight=64},@{name='portraits';w=640;h=180;entries=$manifest.portraits;cellHeight=180},@{name='combatants';w=384;h=1408;entries=$manifest.combat;cellHeight=128},@{name='briefing-cast';w=384;h=180;entries=$manifest.briefing;cellHeight=180},@{name='actions';w=384;h=1152;entries=$manifest.actions;cellHeight=128},@{name='effects';w=1024;h=384;entries=$manifest.effects;cellHeight=128},@{name='dice';w=320;h=96;entries=$manifest.dice;cellHeight=64})
foreach($atlas in @($baseAtlases)+@($manifest.extraAtlases)){
 $crop=$manifest.fieldCrops.($atlas.name)
 if(Test-HVAssetCache $assetCache ($atlas.name+'.bmp') @{atlas=$atlas;cleanup=$manifest.spriteCleanup;crop=$crop} @(@($atlas.entries | ForEach-Object {$_.src})+@($manifest.spriteCleanup.source))){continue}
 $bmp=[Drawing.Bitmap]::new($atlas.w,$atlas.h,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::Transparent)
 $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half
 foreach($e in $atlas.entries){
  $im=[Drawing.Image]::FromFile((Join-Path $repo ('art-test/'+$e.src)))
  $cropKey=@($e.x,$e.y,$e.w,$e.h) | ForEach-Object {([double]$_).ToString([Globalization.CultureInfo]::InvariantCulture)};$cropKey=$cropKey -join ','
  $sourceRules=$manifest.spriteCleanRects.($e.src);$cuts=if($sourceRules){$sourceRules.$cropKey}else{$null}
  if($cuts){
   $clean=[Drawing.Bitmap]::new($im.Width,$im.Height,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$cg=[Drawing.Graphics]::FromImage($clean)
   try{$cg.DrawImageUnscaled($im,0,0);$cg.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy;$clear=[Drawing.SolidBrush]::new([Drawing.Color]::Transparent);try{foreach($cut in $cuts){$cg.FillRectangle($clear,[single]($e.x+$cut.x),[single]($e.y+$cut.y),[single]$cut.w,[single]$cut.h)}}finally{$clear.Dispose()}}finally{$cg.Dispose()}
   $im.Dispose();$im=$clean
  }
  $cellHeight=if($e.cellHeight){$e.cellHeight}else{$atlas.cellHeight}
  $scale=$e.height/$e.basis;$w=if($e.targetWidth){[int]$e.targetWidth}else{[int][Math]::Round($e.w*$scale)};$h=[int][Math]::Round($e.h*$scale)
  $anchor=if($null -ne $e.anchorX){$e.anchorX-$e.x}else{$e.w/2}
  $x=[int][Math]::Round($e.dx+$e.size/2-$anchor*$scale);$y=[int]($e.dy+$atlas.cellHeight-1-$h)
  if($e.anchorBottom){$y=[int][Math]::Round($e.dy+$cellHeight-1+($e.y-$e.anchorY)*$scale)}
  if($e.centered){$x=[int][Math]::Round($e.dx+($e.size-$w)/2);$y=[int][Math]::Round($e.dy+($cellHeight-$h)/2)}
  if($e.rotateBottom){$g.TranslateTransform([single]($e.dx+$e.size/2),[single]($e.dy+$cellHeight-1-[int]$e.rotateInset));$g.RotateTransform([single]$e.rotate);$x=[int](-$anchor*$scale);$y=[int](-$h)+[int]$e.rotateLocalY}
  elseif($e.rotate){$g.TranslateTransform([single]($e.dx+$e.size/2),[single]($e.dy+$cellHeight/2));$g.RotateTransform([single]$e.rotate);$x=[int](-$w/2);$y=[int](-$h/2)}
  if($e.flipLocal){$g.ScaleTransform(-1,1)}
  if($e.flip){$g.TranslateTransform([single](2*$e.dx+$e.size),0);$g.ScaleTransform(-1,1)}
  if($e.colorMatrix){$cm=[Drawing.Imaging.ColorMatrix]::new();for($row=0;$row -lt 5;$row++){for($col=0;$col -lt 5;$col++){$cm.('Matrix'+$row+$col)=[single]$e.colorMatrix[$row][$col]}};$attrs=[Drawing.Imaging.ImageAttributes]::new();$attrs.SetColorMatrix($cm);$g.DrawImage($im,[Drawing.Rectangle]::new($x,$y,$w,$h),[single]$e.x,[single]$e.y,[single]$e.w,[single]$e.h,[Drawing.GraphicsUnit]::Pixel,$attrs);$attrs.Dispose()}
  else{$g.DrawImage($im,[Drawing.Rectangle]::new($x,$y,$w,$h),[single]$e.x,[single]$e.y,[single]$e.w,[single]$e.h,[Drawing.GraphicsUnit]::Pixel)}
  $g.ResetTransform();$im.Dispose()
 }
 $g.Dispose()
 foreach($run in $atlas.stitches){
  $shade=[Drawing.ColorTranslator]::FromHtml($run[3])
  for($i=0;$i -lt $run[2];$i++){$bmp.SetPixel(($run[0]+$i),$run[1],$shade)}
 }
 [AtlasKey]::Save($bmp,(Join-Path $dest ($atlas.name+'.bmp')),$crop);$bmp.Dispose()
}
# Export the existing title art as an optional Onion theme splash.
$bootImage=[Drawing.Image]::FromFile((Join-Path $dest 'title.bmp'))
$bootImage.Save((Join-Path $PSScriptRoot 'build/bootScreen.png'),[Drawing.Imaging.ImageFormat]::Png)
$bootImage.Dispose()
# Bake the same existing pixel font without depending on diagnostic build output.
$fonts=[Drawing.Text.PrivateFontCollection]::new();$fonts.AddFontFile((Join-Path $repo 'art-test/folken-pixel.ttf'))
$font=[Drawing.Font]::new($fonts.Families[0],14,[Drawing.FontStyle]::Regular,[Drawing.GraphicsUnit]::Pixel)
$bmp=[Drawing.Bitmap]::new(256,120,[Drawing.Imaging.PixelFormat]::Format24bppRgb);$g=[Drawing.Graphics]::FromImage($bmp);$g.Clear([Drawing.Color]::Black)
$g.TextRenderingHint=[Drawing.Text.TextRenderingHint]::SingleBitPerPixelGridFit;$brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(242,219,169))
for($code=32;$code -le 126;$code++){$g.DrawString([string][char]$code,$font,$brush,(($code-32)%16)*16,[single]([Math]::Floor(($code-32)/16)*20),[Drawing.StringFormat]::GenericTypographic)}
$bmp.Save((Join-Path $dest 'font.bmp'),[Drawing.Imaging.ImageFormat]::Bmp);$brush.Dispose();$g.Dispose();$bmp.Dispose();$font.Dispose();$fonts.Dispose()
if(-not $Ffmpeg){$Ffmpeg=(Get-Command ffmpeg -ErrorAction SilentlyContinue).Source}
if(-not $Ffmpeg){$Ffmpeg=(Get-ChildItem "$HOME/.cache/hells-vengeance-tools/imageio_ffmpeg/binaries" -Filter '*.exe' -ErrorAction SilentlyContinue | Select-Object -First 1).FullName}
if(-not $Ffmpeg){throw 'Pass -Ffmpeg with the encoder path or install ffmpeg on PATH.'}
foreach($cue in @('title','selection','briefing','street','tavern','temple','silver-star-battle')) {
 & $Ffmpeg -hide_banner -loglevel error -y -i (Join-Path $repo ('art-test/music/'+$cue+'.ogg')) -ar 22050 -ac 1 -c:a pcm_s16le (Join-Path $dest ($cue+'.wav'))
 if($LASTEXITCODE -ne 0){throw "Music conversion failed: $cue"}
}$icon=[Drawing.Bitmap]::new(96,72);$g=[Drawing.Graphics]::FromImage($icon);$im=[Drawing.Image]::FromFile((Join-Path $repo 'art-test/title-card.png'));$g.DrawImage($im,0,0,96,72);$icon.Save((Join-Path $dest '../icon.png'),[Drawing.Imaging.ImageFormat]::Png);$im.Dispose();$g.Dispose();$icon.Dispose()

& (Join-Path $PSScriptRoot 'prepare-water.ps1') -ManifestPath (Join-Path $PSScriptRoot 'build/assets.json') -AssetDirectory $dest
Save-HVAssetCache $assetCache
