#include "Relay.h"
#include "Camera/CameraComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyLightComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Engine/StaticMesh.h"
#include "ProceduralMeshComponent.h"
#include "Math/RotationMatrix.h"

using V=FVector;
using R=FRotator;
using C=FLinearColor;

USceneComponent* ARelayPilot::Pivot(USceneComponent* Parent,V At){
 auto* P=NewObject<USceneComponent>(this);
 P->SetupAttachment(Parent); P->SetRelativeLocation(At); P->RegisterComponent();return P;
}
UInstancedStaticMeshComponent* ARelayPilot::Group(USceneComponent* Parent,FName Mat,int Form){
 FString Id=Parent->GetName()+TEXT(".")+Mat.ToString()+FString::FromInt(Form);
 if(auto G=Groups.Find(Id))return *G;
 auto* M=NewObject<UInstancedStaticMeshComponent>(this);
 M->SetupAttachment(Parent);
 const TCHAR* Shapes[]={TEXT("Cube"),TEXT("Cylinder"),TEXT("Sphere"),TEXT("Cone"),TEXT("Plane")};
 FString Path=FString(TEXT("/Engine/BasicShapes/"))+Shapes[Form];
 M->SetStaticMesh(LoadObject<UStaticMesh>(nullptr,*Path));
 M->SetMaterial(0,Paint.FindRef(Mat));
 M->SetCollisionEnabled(ECollisionEnabled::NoCollision); M->SetCanEverAffectNavigation(false);
 if(Mat=="Sky"||Mat=="Drop"||Mat=="Lamp"||Mat=="Ice"||Mat=="Red"||Mat=="Fire"||Mat=="Beam") M->SetCastShadow(false);
 M->RegisterComponent();
 Groups.Add(Id,M);return M;
}
void ARelayPilot::Shape(USceneComponent* Parent,FName Mat,V At,V Size,R Rot,int Form){
 Group(Parent,Mat,Form)->AddInstance(FTransform(Rot,At,Size/100.));
}
void ARelayPilot::Bar(USceneComponent* Parent,FName Mat,V A,V B,double Width){
 Shape(Parent,Mat,(A+B)*.5,V(Width,Width,(A-B).Size()),FRotationMatrix::MakeFromZ(B-A).Rotator(),1);
}
UPointLightComponent* ARelayPilot::Light(USceneComponent* Parent,V At,C Color,float Power,float Range){
 auto* L=NewObject<UPointLightComponent>(this); L->SetupAttachment(Parent);L->SetRelativeLocation(At);
 L->SetCastShadows(false); L->SetUseInverseSquaredFalloff(false);L->SetSourceRadius(12);
 L->SetAttenuationRadius(Range);L->SetLightColor(Color);L->SetIntensity(Power);
 L->SetVolumetricScatteringIntensity(.67f);L->RegisterComponent();return L;
}
void ARelayPilot::Sign(FString Text,V At,float Yaw,float Height,FColor Color){
 auto* S=NewObject<UTextRenderComponent>(this); S->SetupAttachment(RootComponent);
 S->SetText(FText::FromString(Text));S->SetTextRenderColor(Color);
 S->SetHorizontalAlignment(EHTA_Center);S->SetWorldSize(Height);
 S->SetRelativeLocationAndRotation(At,R(0,Yaw,0));S->RegisterComponent();
}

void ARelayPilot::Build(){
 auto* P=GetRootComponent();
 auto material=[&](FName Name,FString Base,C Tint,float Rough=.4f,float Metal=.1f,float Repeat=1){
  auto* Asset=LoadObject<UMaterialInterface>(nullptr,*(TEXT("/Game/Relay/M_")+Base));
  if(!Asset){ UE_LOG(LogTemp,Error,TEXT("Missing M_%s"),*Base);return; }
  auto* D=UMaterialInstanceDynamic::Create(Asset,this);
  D->SetVectorParameterValue("Tint",Tint);D->SetScalarParameterValue("Rough",Rough);
  D->SetScalarParameterValue("Metal",Metal);D->SetScalarParameterValue("Repeat",Repeat);Paint.Add(Name,D);
 };
 material("Sky",TEXT("storm"),C(.24,.41,.62));
 material("Tarmac",TEXT("asphalt"),C(.64,.71,.79),.34,.18,19);
 material("Cement",TEXT("aged"),C(.8,.85,.86),.74,.08,2);
 material("Cliff",TEXT("rock"),C(.38,.49,.59),.8,0,4);
 material("Tin",TEXT("steel"),C(.47,.56,.62),.27,.6);
 material("Hull",TEXT("worn"),C(.61,.7,.74),.32,.55);
 material("Rust",TEXT("worn"),C(.95,.29,.105),.42,.38);
 material("Blue",TEXT("steel"),C(.12,.32,.45),.32,.28);
 material("White",TEXT("aged"),C(.93,.95,.94),.49,.18);
 material("Gold",TEXT("worn"),C(1,.64,.08),.45,.21);
 material("Void",TEXT("plain"),C(.008,.011,.013),.43,.09);
 material("Rubber",TEXT("plain"),C(.024,.035,.044),.65,.04);
 material("Alloy",TEXT("plain"),C(.15,.19,.24),.25,.68);
 material("Glass",TEXT("plain"),C(.005,.052,.08),.13,.45);
 material("Ice",TEXT("glow"),C(3,10,17));
 material("Lamp",TEXT("glow"),C(35,13,3));
 material("Fire",TEXT("glow"),C(60,9,.55));
 material("Red",TEXT("glow"),C(24,.32,.05));
 material("Drop",TEXT("rain"),C(.51,.71,.88));
 material("Beam",TEXT("glow"),C(5,22,35));
 Shape(P,"Sky",V(0),V(400000),R::ZeroRotator,2);
 Shape(P,"Tarmac",V(1200,0,0),V(12800,12800,100),R::ZeroRotator,4);
 auto* Fog=NewObject<UExponentialHeightFogComponent>(this);Fog->SetupAttachment(P);
 Fog->SetRelativeLocation(V(0,0,110));Fog->SetFogDensity(.055f);Fog->SetFogHeightFalloff(.22f);
 Fog->SetFogInscatteringColor(C(.14,.21,.31));Fog->SetVolumetricFog(true);
 Fog->SetVolumetricFogDistance(9800);Fog->SetVolumetricFogExtinctionScale(1.52f);Fog->RegisterComponent();
 Moon=NewObject<UDirectionalLightComponent>(this);Moon->SetupAttachment(P);
 Moon->SetRelativeRotation(R(-25,140,0));Moon->SetIntensity(2.1);Moon->SetLightColor(C(.48,.68,1));
 Moon->SetDynamicShadowDistanceMovableLight(5200);Moon->RegisterComponent();
 auto* Sky=NewObject<USkyLightComponent>(this);Sky->SetupAttachment(P);Sky->SkyDistanceThreshold=29000;
 Sky->SetIntensity(1.85);Sky->SetLowerHemisphereColor(C(.092,.132,.172));Sky->RegisterComponent();
 FRandomStream Gen(431);
 auto rnd=[&](float a,float b){return Gen.FRandRange(a,b);};
 // Irregular quarried ridgelines. Mesh normals come from the surface gradients.
 for(int ring=0;ring<2;ring++){
  auto* Ridge=NewObject<UProceduralMeshComponent>(this);Ridge->SetupAttachment(P);Ridge->RegisterComponent();
  TArray<V> pts,normals;TArray<int32> faces;TArray<FVector2D> uv;
  constexpr int steps=360;
  for(int i=0;i<=steps;i++){
   double a=(i%steps)*2*PI/steps;
   auto noise=[&](double n){
    return FMath::PerlinNoise2D(FVector2D(n*cos(a)+13.1*ring,n*sin(a)+2.345));
   };
   double h=1140+920*ring+noise(3)*984+noise(11)*553+noise(31)*254+noise(77)*116;
   for(int j=0;j<11;j++){
    double u=j/10.,d=4900+ring*3600+2120*u+noise(6)*630+noise(j+46)*170+74*sin(j*5.);
    V x(d*cos(a),d*sin(a),-131+h*u+noise(j+39)*91);
    pts.Add(x);normals.Add(V(0));uv.Add(FVector2D(a*13.,x.Z/850));
    int k=i*11+j;if(i&&j)faces.Append({k-12,k-11,k,k-12,k,k-1});
   }
  }
  for(int i=0;i<faces.Num();i+=3){
   int a=faces[i],b=faces[i+1],c=faces[i+2];
   V n=V::CrossProduct(pts[b]-pts[a],pts[c]-pts[a]).GetSafeNormal();
   normals[a]+=n;normals[b]+=n;normals[c]+=n;
  }
  for(V& n:normals)n.Normalize();
  Ridge->CreateMeshSection(0,pts,faces,normals,uv,TArray<FColor>(),TArray<FProcMeshTangent>(),false);
  Ridge->SetMaterial(0,Paint["Cliff"]);
 }

 auto solid=[&](FName m,V pos,V size){
  Walls.Add({pos,size*.5});Shape(P,m,pos,size);
 };
 // Broken low-roughness patches in the wheel tracks pick up the floodlights.
 material("Pool",TEXT("plain"),C(.021,.03,.048),.085,.36);
 for(int i=0;i<75;i++){
  V center(rnd(-1080,3690),rnd(-1320,1320),.22);
  for(int j=0;j<6;j++){
   V x=center+V(rnd(-97,97),rnd(-42,42),rnd(0,.16));
   Shape(P,"Pool",x,V(rnd(45,211),rnd(31,122),.29),R(0,rnd(-35,35),0),1);
  }
 }
 auto* Fill=NewObject<UDirectionalLightComponent>(this);Fill->SetupAttachment(P);
 Fill->SetRelativeRotation(R(-32,27,0));Fill->SetLightColor(C(.68,.81,1));Fill->SetIntensity(1.46f);
 Fill->SetCastShadows(false);Fill->RegisterComponent();
 // Cable trays, drains, lane markings and expansion joints.
 for(int side:{-1,1}){
  for(int i=-6;i<16;i++){
   Shape(P,"Gold",V(i*226,side*350,.75),V(187,9,1));
   Shape(P,"Rubber",V(i*235,side*955,1),V(234,49,2));
   for(int j=0;j<14;j++)Shape(P,"Tin",V(i*235+j*16-106,side*955,2),V(6,46,2));
  }
  for(int i=0;i<280;i++){
   double y=side*rnd(510,2200);
   Shape(P,"Cliff",V(rnd(-1350,3650),y,2),V(rnd(4,39),rnd(5,24),rnd(4,19)),R(0,i*34,14),2);
  }
 }
 for(int i=-4;i<12;i++)Shape(P,"Void",V(i*345,0,.65),V(1.8,4300,1));
 // Ribbed utility buildings with external services and numbered bay doors.
 auto bay=[&](V pos,int side,int id){
  V inward(0,-side,0);
  V face=pos+inward*365;
  solid(id%2?"Blue":"Rust",pos+V(0,0,274),V(1080,720,548));
  Shape(P,"Cement",pos+V(0,0,41),V(1110,744,82));
  Shape(P,"Alloy",pos+V(0,0,551),V(1140,801,23));
  for(int i=-20;i<=20;i++)
   Shape(P,id%2?"Blue":"Rust",face+V(25*i,0,302),V(9,18,469));
  V door=face+inward*20;
  Shape(P,"Void",door+V(0,0,193),V(450,22,386));
  for(int j=0;j<24;j++)Shape(P,"Tin",door+V(0,0,8+15*j)+inward*12,V(401,11,13));
  for(int i:{-1,1}){
   Shape(P,"Tin",face+V(524*i,0,281),V(42,46,562));
   Shape(P,"Alloy",door+V(219*i,0,185)+inward*22,V(27,41,374));
   for(int j=0;j<4;j++)Shape(P,"Gold",door+V(i*219,0,40+j*35)+inward*44,V(27,4,16),R(23,0,0));
  }
  Shape(P,"Void",face+V(0,0,402)+inward*70,V(540,160,19));
  Shape(P,id%2?"Lamp":"Ice",face+V(0,0,389)+inward*120,V(258,12,8));
  Light(P,face+inward*163+V(0,0,334),id%2?C(1,.29,.072):C(.27,.6,1),10,735);
  Sign(FString::Printf(TEXT("0%d"),id),face+inward*22+V(350,0,224),-90*side,127,FColor(219,218,186));
  for(int i=0;i<3;i++){
   V posA=face+inward*33+V(-340-i*33,0,0);
   Bar(P,"Tin",posA,posA+V(0,0,503),22);
   for(int j=0;j<5;j++)Shape(P,"Rubber",posA+V(0,0,71+99*j),V(30,30,7),R::ZeroRotator,1);
  }
  for(int i=0;i<6;i++){
   V vent=pos+V(-395+145*i,0,581);
   Shape(P,"Tin",vent,V(116,188,88));
   for(int n=0;n<6;n++)Shape(P,"Void",vent+inward*95+V(0,0,n*10-24),V(96,6,6));
  }
 };
 bay({190,-1550,0},-1,1);bay({1680,-2010,0},-1,2);bay({900,1620,0},1,3);bay({2540,1810,0},1,4);
 bay({-1100,2070,0},1,5);
 for(int side:{-1,1}){
  V back(side==1?3880:-1630,0,0);
  solid("Cement",back+V(0,0,198),V(140,5050,396));
  for(int i=-8;i<=8;i++){
   V pillar=back+V(0,300*i,0);
   Shape(P,"Cement",pillar+V(0,0,236),V(194,41,472));
   Shape(P,"Tin",pillar+V(0,0,505),V(9,9,192));
  }
  for(int i=0;i<6;i++)Bar(P,"Rubber",back+V(0,-2400,498+i*19),back+V(0,2400,498+i*19),3);
  for(int i=0;i<8;i++){
   V pos(back.X-side*120,-2100+600*i,365);
   Shape(P,"Lamp",pos,V(12,75,17));Light(P,pos+V(-side*60,0,-11),C(1,.33,.06),10,791);
  }
 }
 Sign(TEXT("R E L A Y     /     0 7"),V(3778,150,185),180,103,FColor::White);
 for(V a:TArray<V>{{470,-518,0},{1050,560,0},{2050,-687,0},{2600,520,0},{-620,486,0},{120,-970,0},{3000,-800,0}}){
  solid("Cement",a+V(0,0,61),V(91,449,122));
  Shape(P,"Cement",a+V(0,0,21),V(142,468,42));
  for(int s:{-1,1}){
   Shape(P,"Void",a+V(s*47,0,88),V(6,424,58));
   for(int i=-3;i<=3;i++) Shape(P,"Gold",a+V(s*51,i*57,88),V(4,26,53),R(0,0,26));
  }
 }
 // Parabolic signal reflector, separate face panels and receiver truss.
 V mast(3470,-1320,0);
 for(int a:{-1,1})for(int b:{-1,1}){
  Bar(P,"Hull",mast+V(a*421,b*421,0),mast+V(127*a,127*b,1530),69);
  for(int i=0;i<6;i++){
   double w=421-49*i;
   Bar(P,"Tin",mast+V(a*w,b*w,i*250),mast+V(-a*(w-49),b*(w-49),i*250+250),22);
  }
 }
 auto* Dish=Pivot(P,mast+V(0,0,1570));Dish->SetRelativeRotation(R(49,-21,0));
 auto pt=[](double i,double rad){double a=2*PI*i/64;return V(rad*cos(a),rad*sin(a),.00028*rad*rad);};
 auto* Face=NewObject<UProceduralMeshComponent>(this);Face->SetupAttachment(Dish);Face->RegisterComponent();
 TArray<V> Vert,Norm;TArray<int32> Index;TArray<FVector2D> UV;
 for(int i=0;i<=64;i++){
  for(int j=0;j<=12;j++){
   V x=pt(i,j*96);Vert.Add(x);Norm.Add(V(-x.X*.00056,-x.Y*.00056,1).GetSafeNormal());UV.Add(FVector2D(x.X/510,x.Y/510));
   int n=i*13+j;if(i&&j)Index.Append({n-14,n-13,n,n-14,n,n-1});
   if(i<64&&j)Bar(Dish,j==12?"White":"Tin",x,pt(i+1,j*96),j==12?26:8);
   if(i%2==0&&i<64&&j)Bar(Dish,"Alloy",x,pt(i,(j-1)*96),13);
  }
 }
 Face->CreateMeshSection(0,Vert,Index,Norm,UV,TArray<FColor>(),TArray<FProcMeshTangent>(),false);
 Face->SetMaterial(0,Paint["White"]);
 for(int i=0;i<64;i+=16){
  for(int s:{-1,1})Bar(Dish,"Tin",pt(i+s,930),V(0,0,919),16);
  Shape(Dish,"Red",pt(i,1152),V(35),R::ZeroRotator,2);
 }
 Shape(Dish,"Rubber",V(0,0,940),V(157,157,223),R::ZeroRotator,1);
 Shape(Dish,"Red",V(0,0,1056),V(124,124,14),R::ZeroRotator,1);
 Light(Dish,V(0,0,615),C(.36,.62,1),4,1440);
 for(V pole:TArray<V>{{-850,-1080,0},{740,-1220,0},{2760,1170,0},{-520,1260,0},{3120,-160,0}}){
  Bar(P,"Tin",pole,pole+V(0,0,976),24);
  Shape(P,"Alloy",pole+V(0,0,938),V(108,217,82));
  for(int a:{-1,1})for(int b=-2;b<=2;b++)Shape(P,"Ice",pole+V(a*56,b*39,938),V(5,29,52));
  Light(P,pole+V(-56,0,837),C(.32,.71,1),13,1640);
  for(int a:{-1,1}){
   Bar(P,"Alloy",pole+V(0,a*95,840),pole+V(0,a*95,929),13);
   Bar(P,"Alloy",pole+V(0,a*95,840),pole+V(0,0,746),12);
  }
 }
 auto cable=[&](V A,V B,int count){
  for(int j=0;j<count;j++){
   V prev=A+V(0,0,j*34);
   for(int i=1;i<=19;i++){
    double f=i/19.;V next=A+(B-A)*f+V(0,0,j*34-(640+j*51)*f*(1-f));
    Bar(P,"Void",prev,next,6);prev=next;
   }
  }
 };
 cable(V(-850,-1080,840),V(740,-1220,825),3);cable(V(740,-1220,825),V(2760,1170,850),4);
 cable(V(2760,1170,850),V(-520,1260,830),3);
 for(V at:TArray<V>{{4710,1170,0},{5120,2390,0},{1070,-3580,0},{-1980,-1480,0}}){
  for(int j=0;j<16;j++){
   V p0=at+V(0,0,j*174);double w=118-4*j;
   for(int a:{-1,1})for(int b:{-1,1}){
    V m=p0+V(a*w,b*w,0);
    Bar(P,"Hull",m,p0+V(a*(w-4),b*(w-4),174),13);
    Bar(P,"Alloy",m,p0+V(-a*(w-4),b*(w-4),174),6);
    Bar(P,"Alloy",m,p0+V(a*w,-b*w,0),7);
   }
   if(j%4==3)Shape(P,"Red",p0+V(0,0,170),V(115,115,7));
  }
  Bar(P,"Tin",at+V(0,0,2600),at+V(0,0,3210),21);
  Shape(P,"Red",at+V(0,0,3210),V(43),R::ZeroRotator,2);
 }
 Rain=Group(P,"Drop",0); Sparks=Group(P,"Fire",1);Arc=Group(P,"Beam",1);
 const int N=Movie?8700:3700;
 for(int i=0;i<N;i++)Drops.Add(V(rnd(-2600,2600),rnd(-2600,2600),rnd(0,2400)));
 Machines();
}

void ARelayPilot::Machines(){
 auto loop=[&](USceneComponent* P,FName M,V Center,double Radius,double W,bool Vertical){
  V last(0);for(int i=0;i<=32;i++){
   double a=i*PI/16;V q=Center+(Vertical?V(0,cos(a),sin(a)):V(cos(a),sin(a),0))*Radius;
   if(i)Bar(P,M,last,q,W);last=q;
  }
 };
 for(int k=0;k<5;k++){
  FRelayBot& B=Fleet.AddDefaulted_GetRef();auto* D=B.Rig=Pivot(RootComponent,V(0,0,-4000));
  Shape(D,"Rubber",V(0),V(124,132,82),R::ZeroRotator,2);
  Shape(D,"Hull",V(-10,0,9),V(101,148,44));
  Shape(D,"Alloy",V(-12,0,32),V(106,100,27));
  Shape(D,"Rust",V(-7,0,46),V(78,81,5));
  for(int i=-3;i<=3;i++)Shape(D,"Void",V(i*9,0,49),V(4,64,3));
  for(int a:{-1,1}){
   Shape(D,"Hull",V(11,a*56,3),V(91,43,54),R(0,-13*a,11*a));
   for(int j=0;j<8;j++)Shape(D,"Void",V(j*7-19,a*74,9),V(4,11,26),R(30,0,0));
   for(int x:{-1,1}){
    Bar(D,"Alloy",V(x*41,a*62,9),V(x*22,144*a,30),16);
    Bar(D,"Gold",V(x*42,a*68,17),V(x*24,129*a,37),3.5);
    Bar(D,"Rubber",V(x*20,a*50,-15),V(x*48,a*69,-62),6);
    Bar(D,"Alloy",V(x*48,a*69,-62),V(x*26,a*69,-68),6);
   }
   V hub(0,a*149,35);
   loop(D,"Hull",hub,61,10,false); loop(D,"Rubber",hub+V(0,0,9),61,5,false);
   for(int j=0;j<3;j++){
    double u=j*2*PI/3;Bar(D,"Alloy",hub+V(0,0,-6),hub+V(59*cos(u),59*sin(u),0),5);
   }
   Shape(D,"Alloy",hub,V(31,31,42),R::ZeroRotator,1);
   auto* F=B.Fans[a==1?1:0]=Pivot(D,hub+V(0,0,8));
   for(int j=0;j<3;j++)Shape(F,"Void",V(0),V(109,10,1.8),R(0,60*j,0));
   Shape(D,"Red",hub+V(0,a*65,0),V(8,7,6));
   Shape(D,"Ice",V(56,54*a,16),V(10,9,9),R::ZeroRotator,2);
   Bar(D,"Rubber",V(-39,39*a,28),V(-62,48*a,96),2.8);
  }
  for(int j=0;j<5;j++){
   Shape(D,j%2?"Alloy":"Void",V(43+j*6,0,0),V(87-j*11,87-j*11,9),R(90,0,0),1);
   loop(D,j==3?"Alloy":"Tin",V(48+j*6,0,0),42-j*5.5,2.4,true);
  }
  for(int j=0;j<16;j++){
   double a=j*PI/8;Shape(D,"Tin",V(49,37*cos(a),37*sin(a)),V(4),R(90,0,0),1);
  }
  Shape(D,"Glass",V(72,0,0),V(14,39,39),R::ZeroRotator,2);
  Shape(D,"Red",V(79,0,0),V(6,15,15),R::ZeroRotator,2);
  Shape(D,"Fire",V(82,0,0),V(5,5,5),R::ZeroRotator,2);
  for(int a:{-1,1}){
   Shape(D,"Alloy",V(44,a*53,-9),V(14,28,23),R(0,a*17,0));
   for(int n=0;n<4;n++)Shape(D,"Void",V(54,a*54,-5-4*n),V(3,16,1.9));
   for(int n=0;n<3;n++)Shape(D,n==2?"Gold":"White",V(53,a*(48+n*5),26),V(5,3,7),R(-24,0,0));
   Shape(D,"Tin",V(31,a*63,20),V(42,15,16),R(14,-15*a,0));
   Bar(D,"Alloy",V(14,a*70,24),V(11,a*117,48),5);
   Bar(D,"Hull",V(-14,a*70,24),V(-11,a*117,48),5);
  }
  Light(D,V(78,-107,91),C(.38,.71,1),5.7,251)->SetVolumetricScatteringIntensity(0);
  Light(D,V(109,99,18),C(1,.38,.13),1.9,155)->SetVolumetricScatteringIntensity(0);
  B.Eye=Light(D,V(102,0,3),C(1,.015,.002),4,155);
 }
 // Camera-relative fictional pulse tool with layered ceramic shroud and a luminous reticle.
 Gear=Pivot(Lens,V(0));
 Light(Lens,V(12,-11,11),C(.47,.69,1),3.1,86)->SetVolumetricScatteringIntensity(0);auto* G=Gear;
 Shape(G,"Rubber",V(52,0,-2),V(67,11,13));
 Shape(G,"Hull",V(52,0,3),V(57,12,6));
 Shape(G,"Alloy",V(31,0,-1),V(15,13,17));
 Shape(G,"Void",V(22,0,-3),V(11,12,17));
 for(int a:{-1,1}){
  Shape(G,"Tin",V(62,5.9*a,1),V(32,2,8));
  Shape(G,"Gold",V(61,7.1*a,1),V(27,.5,1.2));
  for(int j=0;j<7;j++)Shape(G,"Void",V(45+j*5,7.4*a,1),V(1.8,.6,6),R(18,0,0));
  Shape(G,"Rubber",V(51,a*3.5,6.7),V(52,2,1.5));
 }
 for(int i=0;i<27;i++)Shape(G,"Alloy",V(26+i*2,0,7),V(1.3,9,.9));
 Shape(G,"Void",V(42,0,8),V(19,11,2));
 for(int i=0;i<3;i++)loop(G,i==1?"Tin":"Rubber",V(42+i*3,0,14),5.4,1.08,true);
 Shape(G,"Ice",V(43,0,14),V(.65,.38,.38),R::ZeroRotator,2);
 for(int i=0;i<19;i++){
  double a=i*PI/18;
  Shape(G,i==9?"Gold":"Tin",V(41.4,5.4*cos(a),14+5.4*sin(a)),V(.13,.18,.67),R(0,0,90-i*10));
 }
 for(int a:{-1,1}){
  Shape(G,"Gold",V(32,a*5.4,7),V(8,.64,1.04));
  Shape(G,"Tin",V(26,a*5.7,4.8),V(12,1.7,2.4),R(0,0,a*36));
  Shape(G,"Ice",V(35.8,a*4.3,8.7),V(.4,1.7,.3));
 }
 Shape(G,"Glass",V(22.8,0,2),V(1.4,9,5),R(18,0,0));
 for(int i=0;i<4;i++)Shape(G,"Ice",V(21.9,i*1.7-2.5,2),V(.65,.86,2));
 for(int j=0;j<4;j++)Shape(G,"Rubber",V(66-j*3,-6,-4),V(4.3,6.3,10),R(15,0,-16),2);
 Shape(G,"Rubber",V(48,-9,-17),V(52,16,14),R(22,15,-5),2);
 Flare=Light(G,V(92,0,4),C(.17,.65,1),0,390);
 Burst=Light(RootComponent,V(0),C(1,.21,.018),0,780);
}
