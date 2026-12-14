param(
 [ValidateSet("Play","Build","Test","Film","Preview","Editor")]
 [string]$Mode="Play",
 [string]$EngineRoot=$env:UE58_ROOT,
 [int]$Width=1920,
 [int]$Height=1080
)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!$EngineRoot) {
 $EngineRoot=@("$HOME\Epic Games\UE_5.8","$env:ProgramFiles\Epic Games\UE_5.8") |
   Where-Object {Test-Path "$_\Engine\Build\BatchFiles\Build.bat"} | Select-Object -First 1
}
if (!$EngineRoot) { throw 'Pass -EngineRoot with the UE_5.8 folder.' }
$Editor="$EngineRoot\Engine\Binaries\Win64\UnrealEditor-Cmd.exe"
$Project=(Resolve-Path Tempest.uproject).Path
function Confirm-RelayStep([string]$Step) {
 if ($LASTEXITCODE -ne 0) { throw "$Step failed with exit code $LASTEXITCODE" }
}
& "$EngineRoot\Engine\Build\BatchFiles\Build.bat" TempestEditor Win64 Development "-Project=$Project" -MaxParallelActions=3 -WaitMutex -NoHotReloadFromIDE
Confirm-RelayStep 'UnrealBuildTool'
if (@(Get-ChildItem 'Content/Relay/*.uasset' -ErrorAction SilentlyContinue).Count -lt 22) {
 New-Item -Force -ItemType Directory Content | Out-Null
 python Tools/prepare.py
 Confirm-RelayStep 'Texture preparation'
 & $Editor $Project -run=pythonscript "-script=$PSScriptRoot/Tools/materials.py" -nullrhi -nop4 -unattended -nosound -nosplash -NoLiveCoding -stdout
 Confirm-RelayStep 'Material import'
 if (@(Get-ChildItem 'Content/Relay/*.uasset').Count -lt 22) {throw 'Incomplete Unreal asset import. Check Saved/Logs/Tempest.log.'}
}
if ($Mode -eq 'Build') {return}
if ($Mode -eq 'Editor') { & "$EngineRoot\Engine\Binaries\Win64\UnrealEditor.exe" $Project -dx11;return }
$options=@('-game','-dx11','-NoSplash','-NoLiveCoding','-NoScreenMessages','-nop4',"-ResX=$Width","-ResY=$Height")
if ($Mode -eq 'Play') {$options+='-windowed'}
else {
 $options+=@('-unattended','-RenderOffscreen','-nosound','-ForceRes','-stdout')
 if ($Mode -eq 'Test') {$options+='-RelayTest'}
 else {
  $options+='-Film'
  if ($Mode -eq 'Preview') {$options+=@('-StartFrame=24','-StepFrame=48')}
 }
}
& $Editor $Project /Engine/Maps/Entry @options
Confirm-RelayStep $Mode

if ($Mode -eq 'Test') {
 $log=Get-Content -Raw Saved/Logs/Tempest.log
 if ($log -notmatch 'RELAY DEFEAT CHECK 1' -or $log -notmatch 'RELAY TEST finished score=12 wave=3 hp=[1-9]') {
   throw 'Expected the defeat check and all three waves. See Saved/Logs/Tempest.log.'
 }
 Write-Host 'Relay test passed.'
}
if ($Mode -eq 'Film' -and @(Get-ChildItem Saved/Capture/frame*.png).Count -lt 768) {throw 'Missing rendered frames'}
