$ErrorActionPreference='Stop'
function Get-HVHash([string]$Path) { return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash }
function New-HVAssetCache([string]$SourceRoot,[string]$OutputRoot,[string]$CachePath,[string[]]$Recipes) {
 $previous=@{}
 if(Test-Path -LiteralPath $CachePath) {try {$previous=Get-Content -LiteralPath $CachePath -Raw | ConvertFrom-Json -AsHashtable} catch {$previous=@{}}}
 $recipe=@($Recipes | ForEach-Object {Get-HVHash $_}) -join ':'
 return @{SourceRoot=$SourceRoot;OutputRoot=$OutputRoot;CachePath=$CachePath;Previous=$previous;Pending=@{};Sources=@{};Recipe=($recipe+':'+$PSVersionTable.PSVersion+':'+[Environment]::OSVersion.VersionString);Hits=0;Misses=0}
}
function ConvertTo-HVCanonical($Value) {
 if($null -eq $Value){return $null}
 if($Value -is [System.Collections.IDictionary]) {$result=[ordered]@{};foreach($key in @($Value.Keys | Sort-Object -CaseSensitive)){$result[$key]=ConvertTo-HVCanonical $Value[$key]};return $result}
 if($Value -is [System.Management.Automation.PSCustomObject]) {$result=[ordered]@{};foreach($key in @($Value.PSObject.Properties.Name | Sort-Object -CaseSensitive)){$result[$key]=ConvertTo-HVCanonical $Value.$key};return $result}
 if($Value -is [array]) {$items=[Collections.Generic.List[object]]::new();foreach($item in $Value){$items.Add((ConvertTo-HVCanonical $item))};return ,$items.ToArray()}
 return $Value
}
function Test-HVAssetCache($Cache,[string]$Name,$Settings,[string[]]$Sources) {
 $digests=[ordered]@{}
 foreach($source in @($Sources | Sort-Object -Unique)) {
  if(-not $Cache.Sources.ContainsKey($source)) {$Cache.Sources[$source]=Get-HVHash (Join-Path $Cache.SourceRoot $source)}
  $digests[$source]=$Cache.Sources[$source]
 }
 $payload=ConvertTo-Json -InputObject ([ordered]@{recipe=$Cache.Recipe;settings=(ConvertTo-HVCanonical $Settings);sources=$digests}) -Depth 100 -Compress
 $digest=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($payload)))
 $Cache.Pending[$Name]=@{fingerprint=$digest}
 $target=Join-Path $Cache.OutputRoot $Name
 $old=$Cache.Previous[$Name]
 if($old -and $old.fingerprint -eq $digest -and (Test-Path -LiteralPath $target) -and $old.output -eq (Get-HVHash $target)) {$Cache.Hits++;return $true}
 $Cache.Misses++;return $false
}
function Save-HVAssetCache($Cache) {
 foreach($name in $Cache.Pending.Keys) {$Cache.Pending[$name].output=Get-HVHash (Join-Path $Cache.OutputRoot $name)}
 [IO.File]::WriteAllText($Cache.CachePath,($Cache.Pending | ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
 Write-Output ('Asset cache: '+$Cache.Hits+' reused, '+$Cache.Misses+' rebuilt; source, recipe and output SHA-256 verified.')
}
