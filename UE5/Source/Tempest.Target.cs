using UnrealBuildTool;
public class TempestTarget : TargetRules {
 public TempestTarget(TargetInfo target) : base(target) {
  Type = TargetType.Game;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
  ExtraModuleNames.Add("Tempest");
 }
}
