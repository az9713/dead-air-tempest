#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/HUD.h"
#include "Relay.generated.h"

class UCameraComponent;
class UInstancedStaticMeshComponent;
class UPointLightComponent;
class UDirectionalLightComponent;
class UMaterialInstanceDynamic;
class USoundWaveProcedural;

UCLASS()
class ARelayMode : public AGameModeBase {
 GENERATED_BODY()
public:
 ARelayMode();
};
UCLASS()
class ARelayHUD : public AHUD {
 GENERATED_BODY()
public:
 virtual void DrawHUD() override;
 UPROPERTY(Transient) TObjectPtr<class UFont> TitleFace;
};
struct FRelayBot {
 USceneComponent* Rig=nullptr;
 USceneComponent* Fans[2]={};
 UPointLightComponent* Eye=nullptr;
 FVector Home=FVector::ZeroVector;
 float Next=0,Hit=0;
 int Life=0;
};
struct FRelaySpark {
 FVector Pos,Speed;
 float Age,End;
};
struct FRelayBarrier {
 FVector Center,Half;
};
UCLASS()
class ARelayPilot : public APawn {
 GENERATED_BODY()
public:
 ARelayPilot();
 virtual void BeginPlay() override;
 virtual void Tick(float Dt) override;
 enum class EPhase { Title, Live, Pause, Lost, Clear };
 EPhase Phase=EPhase::Title;
 UCameraComponent* Lens=nullptr;
 USceneComponent *Gear=nullptr;
 UPointLightComponent *Flare=nullptr, *Burst=nullptr;
 UDirectionalLightComponent* Moon=nullptr;
 UInstancedStaticMeshComponent *Rain=nullptr,*Sparks=nullptr,*Arc=nullptr;
 TArray<FRelaySpark> Particles;
 TArray<FRelayBot> Fleet;
 TArray<FRelayBarrier> Walls;
 TMap<FName,UMaterialInstanceDynamic*> Paint;
 TMap<FString,UInstancedStaticMeshComponent*> Groups;
 TArray<FVector> Drops;
 FRandomStream Rand{7107};
 float Time=0,PlayTime=0,Hp=100,Reload=0,FireWait=0,NextWave=0,LastHit=-10;
 float Zoom=0,Kick=0,Walk=0,SpeedZ=0,Hurt=0,Mark=0,Flash=0;
 int Wave=0,Score=0,Cells=24,ScaleIndex=0;
 bool Movie=false,Test=false,Muted=false;
 int Frame=0,Until=768,Step=1,Pre=0,OldCut=-1;
 FString Folder;
 FVector Position{0,0,165};
 FRotator Look=FRotator::ZeroRotator;
 USceneComponent* Pivot(USceneComponent* Parent,FVector At);
 UInstancedStaticMeshComponent* Group(USceneComponent* Parent,FName Mat,int Form);
 void Shape(USceneComponent* Parent,FName Mat,FVector At,FVector Size,FRotator Rot=FRotator::ZeroRotator,int Form=0);
 void Bar(USceneComponent* Parent,FName Mat,FVector A,FVector B,double Width);
 UPointLightComponent* Light(USceneComponent* Parent,FVector At,FLinearColor Color,float Power,float Range);
 void Sign(FString Text,FVector At,float Yaw,float Height,FColor Color);
 void Build();
 void Machines();
 void SpawnWave();
 void ResetRun();
 void Play(float Dt,APlayerController* PC);
 void AimAt(FVector From,FVector To,float Fov,float Roll=0);
 void Direct(float T);
 void Shot(FVector From,FVector To,bool Destroy);
 void Atmosphere(float Dt);
 UPROPERTY(Transient) TObjectPtr<class UAudioComponent> Ambience;
 float RainTime=0;
 void WeatherSound();
 void Sound(float Freq,float Seconds,float Loud,float Noise);
 int Remaining() const;
};
