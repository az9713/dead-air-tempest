#include "Relay.h"
#include "Camera/CameraComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/AudioComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundWaveProcedural.h"
#include "UnrealClient.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"
#include "Math/RotationMatrix.h"
#if WITH_EDITOR
#include "ShaderCompiler.h"
#endif
using V=FVector;
using R=FRotator;
using C=FLinearColor;

ARelayMode::ARelayMode(){DefaultPawnClass=ARelayPilot::StaticClass();HUDClass=ARelayHUD::StaticClass();}
ARelayPilot::ARelayPilot(){
 PrimaryActorTick.bCanEverTick=true;
 RootComponent=CreateDefaultSubobject<USceneComponent>("Station");
 Lens=CreateDefaultSubobject<UCameraComponent>("Camera");Lens->SetupAttachment(RootComponent);
 Lens->bUsePawnControlRotation=false;Lens->bConstrainAspectRatio=false;
}
void ARelayPilot::BeginPlay(){
 Super::BeginPlay();SetActorLocationAndRotation(V(0),R::ZeroRotator);
 auto* Args=FCommandLine::Get();
 Movie=FParse::Param(Args,TEXT("Film"));Test=FParse::Param(Args,TEXT("RelayTest"));
 FParse::Value(Args,TEXT("StartFrame="),Frame);FParse::Value(Args,TEXT("UntilFrame="),Until);
 FParse::Value(Args,TEXT("StepFrame="),Step);Step=FMath::Max(1,Step);
 Folder=FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir()/(Step>1?TEXT("Preview"):TEXT("Capture")));
 IFileManager::Get().MakeDirectory(*Folder,true);
 auto& PP=Lens->PostProcessSettings;
 PP.bOverride_AutoExposureMinBrightness=PP.bOverride_AutoExposureMaxBrightness=true;
 PP.AutoExposureMinBrightness=PP.AutoExposureMaxBrightness=1;
 PP.bOverride_AutoExposureBias=true;PP.AutoExposureBias=0;
 PP.bOverride_BloomIntensity=true;PP.BloomIntensity=.55f;
 PP.bOverride_VignetteIntensity=true;PP.VignetteIntensity=.42f;
 PP.bOverride_MotionBlurAmount=true;PP.MotionBlurAmount=Movie?.28f:.07f;
 PP.bOverride_ScreenSpaceReflectionIntensity=true;PP.ScreenSpaceReflectionIntensity=100;
 PP.bOverride_ScreenSpaceReflectionQuality=true;PP.ScreenSpaceReflectionQuality=92;
 PP.bOverride_AmbientOcclusionIntensity=true;PP.AmbientOcclusionIntensity=1.42;
 PP.bOverride_ColorContrast=true;PP.ColorContrast=FVector4(1,1,1,1.09);
 Build();
#if WITH_EDITOR
 // Resolve the new instanced permutations before the first playable title frame.
 if(GShaderCompilingManager)GShaderCompilingManager->FinishAllCompilation();
#endif
 ResetRun();Phase=EPhase::Title;
 UE_LOG(LogTemp,Display,TEXT("RELAY READY groups=%d bots=%d"),Groups.Num(),Fleet.Num());
}
void ARelayPilot::Sound(float Freq,float Seconds,float Loud,float Noise){
 if(Movie||Muted||Test)return;
 auto* S=NewObject<USoundWaveProcedural>();S->SetSampleRate(24000);S->NumChannels=1;S->Duration=Seconds;
 TArray<int16> PCM;
 for(int i=0;i<Seconds*24000;i++){
  double t=i/24000.,x=t/Seconds;
  PCM.Add((int16)(27000*Loud*exp(-5*x)*((1-Noise)*sin(6.283185*Freq*t*(1-.42*x))+Noise*Rand.FRandRange(-1,1))));
 }
 S->QueueAudio(reinterpret_cast<uint8*>(PCM.GetData()),PCM.Num()*2);if(auto* a=UGameplayStatics::SpawnSound2D(this,S))a->FadeOut(Seconds,0);
}
void ARelayPilot::WeatherSound(){
 if(Muted||Movie||Test)return;
 constexpr int Rate=24000,N=Rate*8;
 auto* S=NewObject<USoundWaveProcedural>();S->SetSampleRate(Rate);S->NumChannels=1;S->Duration=8;
 TArray<int16> buf;buf.Reserve(N);
 FRandomStream rain(3107+int(Time));double wind=0,low=0;
 for(int i=0;i<N;i++){
  double t=double(i)/Rate,white=rain.FRandRange(-1,1);
  wind+=.31*(white-wind);low+=.021*(wind-low);
  double env=FMath::Clamp(FMath::Min(t,8.-t)*4,0.,1.);
  buf.Add(int16(env*(white*430+wind*(900+300*sin(1.5*t))+low*3800)));
 }
 S->QueueAudio(reinterpret_cast<uint8*>(buf.GetData()),N*2);
 Ambience=UGameplayStatics::SpawnSound2D(this,S);
 if(Ambience)Ambience->FadeOut(8.f,0.f);
}
int ARelayPilot::Remaining() const {int n=0;for(auto& b:Fleet)if(b.Life>0)n++;return n;}
void ARelayPilot::SpawnWave(){
 ++Wave;NextWave=0;
 V sites[]={{1440,-214,378},{2200,397,504},{3040,13,654},{422,771,445},{936,-838,620}};
 for(int i=0;i<5;i++){
  auto& b=Fleet[i];bool big=Wave==3&&i==2;
  b.Home=sites[i];b.Life=i<Wave+2?(big?16:2+Wave):0;b.Hit=0;b.Next=2.2f+i*.74f;
  b.Rig->SetRelativeScale3D(V(big?1.58:1));b.Rig->SetVisibility(b.Life>0,true);b.Rig->SetRelativeLocation(b.Home);
 }Sound(740,.48,.5,.07);
}
void ARelayPilot::ResetRun(){
 Position=V(0,0,165);Look=R(9,0,0);Hp=100;Wave=Score=0;Cells=24;
 PlayTime=Reload=FireWait=Walk=SpeedZ=Zoom=Hurt=Kick=Mark=0;LastHit=-10;Phase=EPhase::Live;
 SpawnWave();
}
void ARelayPilot::Shot(V From,V To,bool Destroy){
 auto line=[&](V a,V b,double width){
  Arc->AddInstance(FTransform(FRotationMatrix::MakeFromZ(b-a).ToQuat(),(a+b)*.5,V(width,width,(a-b).Size())*.01));
 };
 line(From,To,Destroy?2.7:1.35);
 Flash=Destroy?.31f:.09f;Burst->SetWorldLocation(To);
 for(int i=0;i<(Destroy?138:13);i++){
  V v=Rand.VRand()*Rand.FRandRange(230,Destroy?1580:640);v.Z+=190;
  Particles.Add({To,v,0,float(Rand.FRandRange(.09f,Destroy?.87f:.37f))});
 }
 Sound(Destroy?93:340,Destroy?.78:.22,.76,Destroy?.81:.44);
}
void ARelayPilot::Play(float dt,APlayerController* pc){
 auto key=[&](FKey k){return pc->IsInputKeyDown(k);};
 PlayTime+=dt;FireWait-=dt;float dx=0,dy=0;pc->GetInputMouseDelta(dx,dy);
 Look.Yaw+=dx*.115*(1-Zoom*.55);Look.Pitch=FMath::Clamp(Look.Pitch+dy*.115*(1-Zoom*.55),-73.,84.);
 V f=R(0,Look.Yaw,0).Vector(),right=V::CrossProduct(V::UpVector,f);
 V move=f*(int(key(EKeys::W))-int(key(EKeys::S)))+right*(int(key(EKeys::D))-int(key(EKeys::A)));
 if(Test&&PlayTime>.02&&PlayTime<.8)move=f;
 double speed=key(EKeys::LeftShift)?715:423;
 V delta=move.GetSafeNormal()*dt*speed;
 for(int axis=0;axis<2;axis++){
  V next=Position;next[axis]+=delta[axis];
  bool ok=next.X>-1460&&next.X<3710&&FMath::Abs(next.Y)<1800;
  for(auto& wall:Walls){
   V diff=(wall.Center-next).GetAbs();
   if(diff.X<wall.Half.X+36&&diff.Y<wall.Half.Y+36)ok=false;
  }
  if(ok)Position=next;
 }
 if(Position.Z<=165&&pc->WasInputKeyJustPressed(EKeys::SpaceBar))SpeedZ=440;
 SpeedZ=FMath::Max(-1070.f,SpeedZ-1060*dt);Position.Z=FMath::Max(165.,Position.Z+SpeedZ*dt);
 Walk+=delta.Size()*.023;
 if(PlayTime-LastHit>4.5)Hp=FMath::Min(100.f,Hp+dt*8);
 int target=-1;double best=5000;
 for(int i=0;i<5;i++){
  auto& b=Fleet[i];if(!b.Life)continue;
  double t=PlayTime*.77+i*3.3;
  V p0=b.Home+V(170*sin(t),237*cos(t*1.4),105*sin(t*1.7));
  b.Rig->SetWorldLocationAndRotation(p0,(Position-p0).Rotation()+R(0,0,sin(t)*12));
  b.Next-=dt;b.Hit-=dt;b.Eye->SetIntensity(b.Next<.58?18:4);
  if(b.Next<=0){
   b.Next=4.25f-.31f*Wave+.4f*i;
   bool blocked=false;
   for(auto& w:Walls)if(FMath::LineBoxIntersection(FBox(w.Center-w.Half,w.Center+w.Half),p0,Position,Position-p0))blocked=true;
   V end=Position+V(0,0,-27);
   if(blocked||delta.Size()/dt>350)end+=right*240;
   else{Hp=FMath::Max(0.f,Hp-11);Hurt=.43;LastHit=PlayTime;}
   Shot(p0,end,false);
  }
  V a=p0-Position;double d=a.Size();
  if(Test&&PlayTime>4&&target<0)Look=a.Rotation();
  V ray=Look.Vector();
  if(d<best&&V::DotProduct(a,ray)>0&&V::CrossProduct(a,ray).Size()<98*b.Rig->GetComponentScale().X){
   bool occluded=false;
   for(auto& w:Walls)if(FMath::LineBoxIntersection(FBox(w.Center-w.Half,w.Center+w.Half),Position,p0,a))occluded=true;
   if(!occluded){target=i;best=d;}
  }
 }
 Zoom=FMath::FInterpTo(Zoom,(key(EKeys::RightMouseButton)||(Test&&PlayTime>4))?1:0,dt,16);
 Lens->SetWorldLocationAndRotation(Position+V(0,0,2.5*sin(Walk)),Look+R(Kick*.77,0,0));
 Lens->SetFieldOfView(89-Zoom*34);
 if(Reload>0){Reload-=dt;if(Reload<=0){Cells=24;Sound(1950,.15,.38,.2);}}
 if(pc->WasInputKeyJustPressed(EKeys::R)&&Cells<24&&Reload<=0)Reload=1.24;
 if((key(EKeys::LeftMouseButton)||(Test&&PlayTime>4&&target>=0))&&FireWait<=0&&Reload<=0){
  FireWait=.125;Kick=1;
  V end=Position+Look.Vector()*4070;bool boom=false;
  if(target>=0){
   auto& b=Fleet[target];end=b.Rig->GetComponentLocation();Mark=.15;boom=--b.Life==0;
   if(boom){b.Rig->SetVisibility(false,true);Score++;}
  }
  Shot(Position+Look.RotateVector(V(95,13,-14)),end,boom);
  if(--Cells==0)Reload=1.3;
 }
 if(Hp<=0){Phase=EPhase::Lost;return;}
 if(Remaining()==0){
  NextWave+=dt;
  if(NextWave>1.9){if(Wave==3)Phase=EPhase::Clear;else SpawnWave();}
 }
 Gear->SetVisibility(true,true);
 Gear->SetRelativeLocationAndRotation(V(-6*Zoom-Kick*3,17*(1-Zoom),-21+Zoom*7-9*sin(PI*FMath::Clamp(Reload/1.3f,0.f,1.f))),R(Kick*2,0,-27*FMath::Max(0.f,Reload)));
}
void ARelayPilot::Atmosphere(float dt){
 for(auto& b:Fleet)for(int j=0;j<2;j++)b.Fans[j]->SetRelativeRotation(R(0,(j?1:-1)*Time*1663,0));
 float pulse=0;
 for(float t:{3.44f,7.33f,10.52f,17.48f,24.1f,25.83f}){
  float x=FMath::Fmod(Time,32.f)-t;
  if(x>=.18&&x<.18+dt&&!Test&&!Movie&&Phase!=EPhase::Pause)Sound(62,2.1f,.75f,.14f);
  if(x>=0&&x<.42)pulse+=exp(-8*x)*(9+7*cos(56*x));
 }
 Moon->SetIntensity(2.1f+pulse);
 Burst->SetIntensity(Flash*156);Flare->SetIntensity(Kick*6);
 Sparks->ClearInstances();
 for(int i=Particles.Num()-1;i>=0;i--){
  auto& p=Particles[i];p.Age+=dt;if(p.Age>=p.End){Particles.RemoveAtSwap(i);continue;}
  p.Pos+=p.Speed*dt;p.Speed.Z-=1715*dt;
  if(p.Pos.Z<2){p.Pos.Z=3;p.Speed.Z=FMath::Abs(p.Speed.Z)*.46;}
  double w=1.8*(1-p.Age/p.End);
  Sparks->AddInstance(FTransform(FRotationMatrix::MakeFromZ(p.Speed).ToQuat(),p.Pos,V(w,w,p.Speed.Size()*.023)*.01));
 }
 TArray<FTransform> tr;tr.Reserve(Drops.Num());
 V eye=Lens->GetComponentLocation();
 V center(round(eye.X/400)*400,round(eye.Y/400)*400,round(eye.Z/400)*400);
 for(auto& d:Drops){
  double z=2400-FMath::Fmod(d.Z+Time*(1650+.08*d.X),2400.)-1100;
  V pos=center+V(d.X-z*.15,d.Y+z*.13,z);
  tr.Emplace(R(-9,0,-7),pos,V(.007,.007,.31+.00005*d.Y));
 }
 if(Rain->GetInstanceCount()==0)Rain->AddInstances(tr,false,false,false);
 else Rain->BatchUpdateInstancesTransforms(0,tr,false,true,true);
}
void ARelayPilot::Tick(float DeltaSeconds){
 Super::Tick(DeltaSeconds);
 auto* pc=Cast<APlayerController>(Controller);if(!pc)return;
 if(!Pre){
  pc->SetInputMode(FInputModeGameOnly());pc->bShowMouseCursor=false;
  UE_LOG(LogTemp,Display,TEXT("RELAY POSSESSED"));
 }
 ++Pre;
 float dt=(Movie||Test)?1.f/24:FMath::Clamp(DeltaSeconds,.0001f,.06f);
 Arc->ClearInstances();Hurt=FMath::Max(0.f,Hurt-dt);Mark=FMath::Max(0.f,Mark-dt);
 Flash=FMath::Max(0.f,Flash-dt);Kick*=exp(-14*dt);
 if(Movie){
  Time=Frame/24.f;Direct(Time);Atmosphere(dt);
#if WITH_EDITOR
  if(GShaderCompilingManager&&GShaderCompilingManager->IsCompiling()){Pre=1;return;}
#endif
  if(Pre<46||FScreenshotRequest::IsScreenshotRequested())return;
  if(Frame>=Until){UE_LOG(LogTemp,Display,TEXT("RELAY CAPTURE COMPLETE %d"),Frame);FPlatformMisc::RequestExit(false);return;}
  FScreenshotRequest::RequestScreenshot(Folder/FString::Printf(TEXT("frame%04d.png"),Frame),false,false);
  if(Frame%24==0)UE_LOG(LogTemp,Display,TEXT("RELAY FRAME %d"),Frame);
  Frame+=Step;return;
 }
 if(pc->WasInputKeyJustPressed(EKeys::Escape)||pc->WasInputKeyJustPressed(EKeys::P)){
  if(Phase==EPhase::Live)Phase=EPhase::Pause;else if(Phase==EPhase::Pause)Phase=EPhase::Live;
 }
 if(pc->WasInputKeyJustPressed(EKeys::M)){
  Muted=!Muted;RainTime=0;
  if(Ambience)Ambience->Stop();
 }
 if(!Muted&&!Test){
  RainTime-=dt;
  if(RainTime<=0){WeatherSound();RainTime=7.79f;}
 }
 if(pc->WasInputKeyJustPressed(EKeys::F))pc->ConsoleCommand(TEXT("fullscreen"));
 if(pc->WasInputKeyJustPressed(EKeys::Q)){ScaleIndex=(ScaleIndex+1)%3;pc->ConsoleCommand(ScaleIndex==1?TEXT("r.ScreenPercentage 75"):ScaleIndex==2?TEXT("r.ScreenPercentage 55"):TEXT("r.ScreenPercentage 100"));}
 if(Test&&Phase==EPhase::Title&&Pre>52){
  Hp=1;Phase=EPhase::Live;Fleet[0].Next=0;Play(.016f,pc);
  UE_LOG(LogTemp,Display,TEXT("RELAY DEFEAT CHECK %d"),int(Phase==EPhase::Lost));
  ResetRun();
 }
 if(Phase!=EPhase::Live&&(pc->WasInputKeyJustPressed(EKeys::LeftMouseButton)||pc->WasInputKeyJustPressed(EKeys::Enter))){
  if(Phase==EPhase::Pause)Phase=EPhase::Live;else ResetRun();
 }
 if(Phase==EPhase::Pause)return;
 Time+=dt;
 if(Phase==EPhase::Title){
  Gear->SetVisibility(false,true);AimAt(V(-415,173,122),V(2860,-325,573),76);
  for(int i=0;i<3;i++){
   auto& b=Fleet[i];V loc=b.Home+V(-340,40*sin(Time+i),33*cos(Time+i));b.Rig->SetWorldLocationAndRotation(loc,(Lens->GetComponentLocation()-loc).Rotation());
  }
 }else if(Phase==EPhase::Live)Play(dt,pc);
 Atmosphere(dt);
 if(Test){
  if(Pre==50||Pre==101||Pre==135||Pre==400||Pre==254)FScreenshotRequest::RequestScreenshot(Folder/FString::Printf(TEXT("test%d.png"),Pre),false,false);
  if(Phase==EPhase::Clear||Phase==EPhase::Lost||Pre>1800){
   UE_LOG(LogTemp,Display,TEXT("RELAY TEST finished score=%d wave=%d hp=%.1f x=%.1f"),Score,Wave,Hp,Position.X);
   FPlatformMisc::RequestExit(false);
  }
 }
}
