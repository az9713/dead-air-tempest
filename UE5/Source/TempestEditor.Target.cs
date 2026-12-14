using UnrealBuildTool;
public class TempestEditorTarget : TargetRules {
 public TempestEditorTarget(TargetInfo target) : base(target) {
  Type = TargetType.Editor;
  DefaultBuildSettings = BuildSettingsVersion.Latest;
  IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
  ExtraModuleNames.Add("Tempest");
 }
}
