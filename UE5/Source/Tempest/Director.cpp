#include "Relay.h"
#include "Camera/CameraComponent.h"
#include "Components/PointLightComponent.h"
#include "Camera/PlayerCameraManager.h"
#include "GameFramework/PlayerController.h"
using V=FVector;
using R=FRotator;
void ARelayPilot::AimAt(V From,V To,float Fov,float Roll){
 R rot=(To-From).Rotation();rot.Roll=Roll;
 Lens->SetWorldLocationAndRotation(From,rot);Lens->SetFieldOfView(Fov);
 auto& pp=Lens->PostProcessSettings;
 pp.bOverride_DepthOfFieldFocalDistance=Movie;pp.DepthOfFieldFocalDistance=(From-To).Size();
 pp.bOverride_DepthOfFieldFstop=Movie;pp.DepthOfFieldFstop=5.6;
}
void ARelayPilot::Direct(float t){
 int starts[]={0,75,120,192,264,336,432,480,576,621,648,768};
 int cut=0;while(cut<10&&Frame>=starts[cut+1])cut++;
 int n=Frame-starts[cut];double u=double(n)/(starts[cut+1]-starts[cut]);
 if(OldCut!=cut||Step>1){
  OldCut=cut;Particles.Reset();Flash=Kick=0;
  if(auto* c=Cast<APlayerController>(Controller))if(c->PlayerCameraManager)c->PlayerCameraManager->SetGameCameraCutThisFrame();
 }
 Gear->SetVisibility(false,true);for(auto& bot:Fleet)bot.Rig->SetVisibility(false,true);
 auto show=[&](int i,V pt,double size=1.){
  auto& b=Fleet[i];b.Rig->SetVisibility(true,true);b.Rig->SetWorldScale3D(V(size));
  b.Rig->SetWorldLocationAndRotation(pt,(Lens->GetComponentLocation()-pt).Rotation()+R(0,0,8*sin(t*3+i)));
  b.Eye->SetIntensity(9+5*sin(t*8));
 };
 auto hand=[&](double zoom){
  Gear->SetVisibility(true,true);
  Gear->SetRelativeLocationAndRotation(V(-Kick*4,17*(1-zoom),-21+7*zoom+cos(t*13)*.55),R(Kick*1.8,0,.8*sin(t*12)));
 };
 if(cut==0)AimAt(V(-356+621*u,147-108*u,18+145*u*u),V(1550+1270*u,-380,54+933*u*u),71-12*u,-3+4*u);
 if(cut==1)AimAt(V(-450+963*u,1760-580*u,1340+310*u),V(2130,-480,431),78,-5+5*u);
 if(cut==2)AimAt(V(1220+510*u,660-1790*u,1290+771*u),V(3320,-1300,1930+226*u),64-9*u,-6+9*u);
 if(cut==3){
  V lead(1330-721*u,72-103*u,405-99*u+26*sin(4*t));
  AimAt(V(5+71*u,-435+313*u,309),lead,49+7*u,3-7*u);
  show(2,lead,1.15);show(0,V(1570,-516,660));show(1,V(1820,477,540));
 }
 if(cut==4){
  AimAt(V(-670+984*u,-87+146*u,155+4*sin(17*t)),V(2070,-196,504),86,2*cos(7*t));
  show(0,V(1880,-480,430));show(1,V(2190,587,505));hand(0);
 }
 if(cut==5||cut==7||cut==8){
  bool last=cut==8;
  V p=cut==7?V(343+501*u,-987+962*u,158):V(210+124*u,70,151+3*sin(t*9));
  V a=last?V(1550-895*u,114*sin(t*4),598-271*u):V(1520-274*u,-351+121*u,390+54*sin(t*3));
  V b(2070-633*u,472-186*u,477+41*cos(t*4));
  int first=cut==7?30:31,second=cut==7?75:76;
  double w=last?0:FMath::SmoothStep(1.27,1.98,n/24.);
  V goal=FMath::Lerp(a,b,w);
  AimAt(p,goal+V(0,0,Kick*20),last?67+8*u:70-22*w,1.7*sin(t*4));
  if(last||n<first)show(0,a,last?1.62:1.);
  if(!last&&n<second)show(1,b);
  static const TArray<int> beats[]={{14,17,20,25,28,31,56,59,62,70,73,76},{9,12,15,21,24,27,30,51,54,57,60,69,72,75},{2,5,8,11,14,17,27,30,33,36,39,42}};
  if(beats[cut==5?0:cut==7?1:2].Contains(n)){
   Kick=1;Shot(p+Lens->GetComponentRotation().RotateVector(V(89,13,-12)),goal,!last&&(n==first||n==second));
  }
  hand(last?0:w);
 }
 if(cut==6){
  V q(770-601*u,327-526*u,402-109*u);
  AimAt(V(171,-316,108+24*u),q,65+14*u,-12+19*u);show(2,q,1.26);
  if(n==21||n==30)Shot(q,V(0,-235,27),false);
 }
 if(cut==9){
  V q(655,101,327);AimAt(V(60-420*u,684+252*u,93+219*u),q,62+9*u,-5+8*u);
  if(n==0)Shot(q+V(-499,0,-172),q,true);

 }
 if(cut==10)AimAt(V(-138,33,121+27*u),V(2880,-722,956),67-12*u);
}
