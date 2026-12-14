using UnrealBuildTool;
public class Tempest : ModuleRules {
 public Tempest(ReadOnlyTargetRules Target) : base(Target) {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
  PublicDependencyModuleNames.AddRange(new[]{"Core","CoreUObject","Engine","InputCore","SlateCore","RenderCore","RHI","ProceduralMeshComponent"});
 }
}
