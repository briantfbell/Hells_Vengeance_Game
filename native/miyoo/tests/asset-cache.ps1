$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../asset-cache.ps1')
$testRoot=Join-Path ([IO.Path]::GetTempPath()) ('hv-asset-cache-'+[Guid]::NewGuid().ToString('N'))
$null=New-Item -ItemType Directory -Path $testRoot
$source=Join-Path $testRoot 'source.png';$output=Join-Path $testRoot 'output.bmp';$recipe=Join-Path $testRoot 'recipe.ps1';$cachePath=Join-Path $testRoot 'cache.json'
[IO.File]::WriteAllText($source,'source1');[IO.File]::WriteAllText($recipe,'recipe1')
function Fresh {return New-HVAssetCache $testRoot $testRoot $cachePath @($recipe)}
function Check($Value,$Message) {if(-not $Value){throw $Message}}
try {
 $cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png'))) 'Missing output reused'
 [IO.File]::WriteAllText($output,'baked1');Save-HVAssetCache $cache | Out-Null
 $cache=Fresh;Check (Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png')) 'Identical recipe not reused'
 $cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' ([ordered]@{height=55;nested=[ordered]@{a=1;b=@(2,3)}}) @('source.png'))) 'Changed nested settings reused';Save-HVAssetCache $cache | Out-Null
 $cache=Fresh;Check (Test-HVAssetCache $cache 'output.bmp' ([ordered]@{nested=[ordered]@{b=@(2,3);a=1};height=55}) @('source.png')) 'Object key order changed fingerprint'
 $cache=Fresh;$null=Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png');Save-HVAssetCache $cache | Out-Null
 [IO.File]::WriteAllText($output,'tampered');$cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png'))) 'Tampered output reused'
 [IO.File]::WriteAllText($output,'baked1');$cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' @{height=56} @('source.png'))) 'Changed settings reused'
 [IO.File]::WriteAllText($source,'source2');$cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png'))) 'Changed source reused'
 [IO.File]::WriteAllText($source,'source1');[IO.File]::WriteAllText($recipe,'recipe2');$cache=Fresh;Check (-not (Test-HVAssetCache $cache 'output.bmp' @{height=55} @('source.png'))) 'Changed recipe reused'
 Write-Output 'PASS asset cache verifies unchanged inputs and rejects output/source/recipe/settings changes'
} finally {
 $resolved=[IO.Path]::GetFullPath($testRoot);$expectedParent=[IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')+'\'
 if(-not $resolved.StartsWith($expectedParent,[StringComparison]::OrdinalIgnoreCase) -or [IO.Path]::GetFileName($resolved) -notlike 'hv-asset-cache-*'){throw 'Unsafe test cleanup path'}
 Remove-Item -LiteralPath $resolved -Recurse -Force
}
