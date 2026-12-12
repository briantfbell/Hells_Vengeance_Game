param([string]$ManifestPath=(Join-Path $PSScriptRoot 'build/assets.json'),[string]$AssetDirectory=(Join-Path $PSScriptRoot 'dist/App/HellsVengeance/assets'),[switch]$ValidateOnly,[object]$Manifest=$null)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
if(-not ('NativeWaterMaskBaker' -as [type])){
 Add-Type -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Color].Assembly.Location,(Join-Path $PSHOME 'System.Private.Windows.GdiPlus.dll'),(Join-Path $PSHOME 'System.Private.Windows.Core.dll')) -TypeDefinition @"
using System;using System.IO;using System.Drawing;using System.Drawing.Imaging;using System.Runtime.InteropServices;
public static class NativeWaterMaskBaker {
 public static byte[] EncodeLights(Bitmap bmp,int[][] lights) {
  if(bmp.Width!=640||bmp.Height!=400||lights.Length>64)throw new Exception("Lamp mask dimensions/count");
  var bits=bmp.LockBits(new Rectangle(0,0,640,400),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);byte[] pixels=new byte[Math.Abs(bits.Stride)*400];try{Marshal.Copy(bits.Scan0,pixels,0,pixels.Length);}finally{bmp.UnlockBits(bits);}
  using(var result=new MemoryStream())using(var output=new BinaryWriter(result)){
   output.Write(new byte[]{72,86,76,70});output.Write((ushort)33);output.Write((ushort)49);output.Write((uint)lights.Length);
   foreach(var lamp in lights){output.Write((short)(lamp[0]-16));output.Write((short)(lamp[1]-24));for(int y=0;y<49;y++)for(int x=0;x<33;x++){
    int wx=lamp[0]-16+x,wy=lamp[1]-24+y;double distance=Math.Pow((x-16)/16.0,2)+Math.Pow((y-24)/24.0,2);byte r=0,g=0,b=0,a=0;
    if(distance<1&&wx>=0&&wy>=0&&wx<640&&wy<400){int p=wy*Math.Abs(bits.Stride)+wx*4;r=pixels[p+2];g=pixels[p+1];b=pixels[p];a=pixels[p+3];if(a==0||r<=125||g<=65||r<=g*1.12||g<=b*1.2){r=g=b=a=0;}else{a=(byte)Math.Floor(a*Math.Min(1,(r-110)/120.0)*(1-distance)+.5);}}
    output.Write(r);output.Write(g);output.Write(b);output.Write(a);
   }}return result.ToArray();
  }
 }
 public static byte[] Encode(Bitmap bmp,int landRows) {
  if(bmp.Width!=640||bmp.Height!=400)throw new Exception("Water mask dimensions");
  var data=bmp.LockBits(new Rectangle(0,0,640,400),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
  byte[] pixels=new byte[Math.Abs(data.Stride)*400];try{Marshal.Copy(data.Scan0,pixels,0,pixels.Length);}finally{bmp.UnlockBits(data);}
  using(var body=new MemoryStream())using(var runs=new BinaryWriter(body)){
   int value=-1,count=0,totalRuns=0;for(int y=0;y<400;y++)for(int x=0;x<640;x++){
    int a=y<landRows?255:pixels[y*Math.Abs(data.Stride)+x*4+3];
    if(count>0&&(a!=value||count==65535)){runs.Write((ushort)count);runs.Write((byte)value);totalRuns++;count=0;}value=a;count++;
   }if(count>0){runs.Write((ushort)count);runs.Write((byte)value);totalRuns++;}
   using(var result=new MemoryStream())using(var output=new BinaryWriter(result)){output.Write(new byte[]{72,86,87,65});output.Write((ushort)640);output.Write((ushort)400);output.Write((uint)totalRuns);output.Write(body.ToArray());return result.ToArray();}
  }
 }
}
"@
}
$manifest=if($null -ne $Manifest){$Manifest}else{Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json}
$repo=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$totalBytes=0
foreach($mask in $manifest.nativeWaterMasks.PSObject.Properties){
 if($mask.Name -notmatch '^water-alpha-[a-f0-9]{16}$'){throw 'Invalid water mask key'}
 $m=$mask.Value
 if($m.width -ne 640 -or $m.height -ne 400 -or [IO.Path]::GetFileName($m.source) -ne $m.source){throw 'Invalid water mask descriptor'}
 $sourcePath=Join-Path (Join-Path $repo 'art-test') $m.source
 if((Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $m.sourceSHA256){throw ('Water source changed: '+$m.source)}
 $image=[Drawing.Image]::FromFile($sourcePath)
 $bitmap=[Drawing.Bitmap]::new(640,400,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 try{
  $g=[Drawing.Graphics]::FromImage($bitmap)
  try{$g.Clear([Drawing.Color]::Transparent);$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half
   if($m.contain){$scale=[Math]::Min(640/$image.Width,400/$image.Height);$width=[int][Math]::Round($image.Width*$scale);$height=[int][Math]::Round($image.Height*$scale);$g.DrawImage($image,[int][Math]::Round((640-$width)/2),[int][Math]::Round((400-$height)/2),$width,$height)}else{$g.DrawImage($image,0,0,640,400)}
  }finally{$g.Dispose()}
  $landRows=if($null -ne $m.waterline){[Math]::Clamp([int][Math]::Ceiling([double]$m.waterline),0,400)}else{0}
  $bytes=[NativeWaterMaskBaker]::Encode($bitmap,$landRows)
  if($bytes.Length -gt 768012){throw 'Water mask exceeds bounded format'}
  if(-not $ValidateOnly){$null=New-Item -ItemType Directory -Force -Path $AssetDirectory;$target=Join-Path $AssetDirectory ($mask.Name+'.bin');$existing=if(Test-Path -LiteralPath $target){[IO.File]::ReadAllBytes($target)}else{$null};if($null -eq $existing -or [Convert]::ToBase64String($existing) -ne [Convert]::ToBase64String($bytes)){[IO.File]::WriteAllBytes($target,$bytes)}}
  $totalBytes+=$bytes.Length
  Write-Output ('PASS water alpha '+$mask.Name+' '+$m.source+' '+$bytes.Length+' bytes')
 }finally{$bitmap.Dispose();$image.Dispose()}
}
Write-Output ('PASS '+@($manifest.nativeWaterMasks.PSObject.Properties).Count+' source water masks; '+$totalBytes+' bytes; validateOnly='+$ValidateOnly)
$lampBytes=0
foreach($mask in $manifest.nativeLightMasks.PSObject.Properties){
 if($mask.Name -notmatch '^scene-lamps-[a-f0-9]{16}$'){throw 'Invalid source lamp key'}
 $m=$mask.Value
 $sourcePath=Join-Path (Join-Path $repo 'art-test') $m.source
 if($m.width -ne 640 -or $m.height -ne 400 -or @($m.lights).Count -gt 64 -or [IO.Path]::GetFileName($m.source) -ne $m.source -or (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $m.sourceSHA256){throw 'Invalid/changed source lamp descriptor'}
 $image=[Drawing.Image]::FromFile($sourcePath);$bitmap=[Drawing.Bitmap]::new(640,400,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 try{
  $g=[Drawing.Graphics]::FromImage($bitmap)
  try{$g.Clear([Drawing.Color]::Transparent);$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half;if($m.contain){$scale=[Math]::Min(640/$image.Width,400/$image.Height);$width=[int][Math]::Round($image.Width*$scale);$height=[int][Math]::Round($image.Height*$scale);$g.DrawImage($image,[int][Math]::Round((640-$width)/2),[int][Math]::Round((400-$height)/2),$width,$height)}else{$g.DrawImage($image,0,0,640,400)}}finally{$g.Dispose()}
  $bytes=[NativeWaterMaskBaker]::EncodeLights($bitmap,[int[][]]$m.lights)
  if($bytes.Length -gt 414220){throw 'Source lamp mask exceeds bounded format'}
  if(-not $ValidateOnly){$null=New-Item -ItemType Directory -Force -Path $AssetDirectory;$target=Join-Path $AssetDirectory ($mask.Name+'.bin');$existing=if(Test-Path -LiteralPath $target){[IO.File]::ReadAllBytes($target)}else{$null};if($null -eq $existing -or [Convert]::ToBase64String($existing) -ne [Convert]::ToBase64String($bytes)){[IO.File]::WriteAllBytes($target,$bytes)}}
  $lampBytes+=$bytes.Length
 }finally{$bitmap.Dispose();$image.Dispose()}
}
Write-Output ('PASS '+@($manifest.nativeLightMasks.PSObject.Properties).Count+' original33x49 lamp masks; '+$lampBytes+' bytes; validateOnly='+$ValidateOnly)
