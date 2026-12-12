param(
    [string]$Toolchain = '/home/brian/.cache/hells-vengeance/miyoomini-toolchain',
    [string]$Distribution = 'Ubuntu',
    [string]$Ffmpeg
)
$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'prepare-assets.ps1') -Ffmpeg $Ffmpeg
$windowsPath = $PSScriptRoot.Replace('\', '/')
$linuxPath = (& wsl -d $Distribution -- wslpath -a $windowsPath).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not resolve the build directory in WSL.' }
& wsl -d $Distribution -- sh "$linuxPath/build.sh" $Toolchain
if ($LASTEXITCODE -ne 0) { throw 'ARM build failed.' }
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'README.md') -Destination (Join-Path $PSScriptRoot 'dist/INSTALL.txt') -Force
$zip = Join-Path $PSScriptRoot 'dist/Hells-Vengeance-Miyoo-Test.zip'
Compress-Archive -Path (Join-Path $PSScriptRoot 'dist/App'), (Join-Path $PSScriptRoot 'dist/INSTALL.txt') -DestinationPath $zip -Force
Get-FileHash -LiteralPath $zip
Get-Item -LiteralPath $zip | Select-Object FullName, Length
