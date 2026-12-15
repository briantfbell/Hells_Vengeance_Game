param(
 [string]$Toolchain='/home/brian/.cache/hells-vengeance/miyoomini-toolchain',
 [string]$Emulator='/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm',
 [string]$Distribution='Ubuntu',
 [string]$Ffmpeg,
 [int]$AuditFrom=1,
 [switch]$IncludeStartup
)
$ErrorActionPreference='Stop'
foreach($name in @('build.sh','check.sh','check-enemy-labels.sh','check-recovery.sh','check-focus.sh','check-ui.sh','check-story-ui.sh','check-effects-ui.sh','check-parity-ui.sh','check-profile.sh','bootstrap.sh','launch.sh','audio-env.sh','tests/audio-env.sh','boot/hells-vengeance.sh','tests/boot-hook.sh')) {
 $scriptPath=Join-Path $PSScriptRoot $name
 [IO.File]::WriteAllText($scriptPath,([IO.File]::ReadAllText($scriptPath).Replace("`r`n","`n")),[Text.UTF8Encoding]::new($false))
}
Push-Location $PSScriptRoot
try {
 & node generate.cjs
 if($LASTEXITCODE -ne 0){throw 'Source extraction failed; run npm ci first.'}
 & ./prepare-assets.ps1 -Ffmpeg $Ffmpeg
 & ./tests/asset-cache.ps1
 & python tests/package-assets.py
 if($LASTEXITCODE -ne 0){throw 'Game asset validation failed.'}
 & npm test
 if($LASTEXITCODE -ne 0){throw 'Native regression checks failed.'}
 $linuxPath=(& wsl -d $Distribution -- wslpath -a $PSScriptRoot.Replace('\','/')).Trim()
 if($LASTEXITCODE -ne 0){throw 'WSL path conversion failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/bootstrap.sh"
 if($LASTEXITCODE -ne 0){throw 'QuickJS source verification failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check.sh" $Toolchain $Emulator $AuditFrom
 if($LASTEXITCODE -ne 0){throw 'ARM checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-focus.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'SDL focus and suspended input checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-recovery.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM dialogue reload or score recovery failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-ui.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM presentation checks failed.'}
 & node tests/check-harbor.cjs build/ui-checks-v108/startup-harbor.bmp
 if($LASTEXITCODE -ne 0){throw 'Native startup image failed verification.'}
 & node tests/check-field-map.cjs build/ui-checks-v108/ui-street-guide.bmp
 if($LASTEXITCODE -ne 0){throw 'Native field guide image failed verification.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-story-ui.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM story presentation checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-effects-ui.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM effects presentation checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-profile.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM profile storage checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-parity-ui.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM desktop-parity presentation checks failed.'}
 & wsl -d $Distribution -u brian -- sh "$linuxPath/check-enemy-labels.sh" $Toolchain $Emulator
 if($LASTEXITCODE -ne 0){throw 'ARM enemy label audit failed.'}
 $zip=Join-Path $PSScriptRoot 'dist/Hells-Vengeance-Miyoo-UI-v108.zip'
 & python package-onion.py
 if($LASTEXITCODE -ne 0){throw 'Package integrity checks failed.'}
 & python tests/upgrade.py $zip
 if($LASTEXITCODE -ne 0){throw 'Upgrade simulation failed.'}
 Get-FileHash -LiteralPath $zip
 Get-Item -LiteralPath $zip | Select-Object FullName,Length
 if(-not $IncludeStartup){return}
 $packageRoot=Join-Path $PSScriptRoot ('build/package-'+[Guid]::NewGuid().ToString('N'))
 Expand-Archive -LiteralPath $zip -DestinationPath $packageRoot
 $optional=Join-Path $packageRoot 'Optional'
 $null=New-Item -ItemType Directory -Force -Path (Join-Path $optional 'startup'),(Join-Path $optional 'branding')
 Copy-Item 'boot/hells-vengeance.sh' (Join-Path $optional 'startup/hells-vengeance.sh') -Force
 Copy-Item 'build/bootScreen.png' (Join-Path $optional 'branding/bootScreen.png') -Force
 Copy-Item 'boot/README.md' (Join-Path $packageRoot 'BOOT-INSTALL.txt') -Force
 $bootZip=Join-Path $PSScriptRoot 'dist/Hells-Vengeance-Miyoo-Boot-v108.zip'
 Compress-Archive -Path (Join-Path $packageRoot 'App'),$optional,(Join-Path $packageRoot 'BOOT-INSTALL.txt'),(Join-Path $packageRoot 'BUILD-HISTORY.md') -DestinationPath $bootZip -Force
 Get-FileHash -LiteralPath $bootZip
 Get-Item -LiteralPath $bootZip | Select-Object FullName,Length
}finally{Pop-Location}
