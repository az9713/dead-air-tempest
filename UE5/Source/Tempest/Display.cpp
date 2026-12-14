#include "Relay.h"
#include "Engine/Canvas.h"
#include "Engine/Font.h"
#include "Engine/Engine.h"
#include "GameFramework/PlayerController.h"
void ARelayHUD::DrawHUD(){
 Super::DrawHUD();auto* p=Cast<ARelayPilot>(PlayerOwner->GetPawn());if(!p||p->Movie||!Canvas)return;
 float w=Canvas->SizeX,h=Canvas->SizeY,s=w/1600;
 FLinearColor gold(1,.48,.105),ice(.76,.91,1),shade(.002,.008,.016,.74);
 auto label=[&](FString str,float x,float y,float z,FLinearColor c){
  if(z>3&&!TitleFace){
   if(auto* face=LoadObject<UFont>(nullptr,TEXT("/Engine/EngineFonts/Roboto.Roboto"))){
    TitleFace=DuplicateObject<UFont>(face,this);
    TitleFace->LegacyFontSize=90;
    TitleFace->LegacyFontName=FName("Bold");
   }
  }
  auto* font=(z>3&&TitleFace)?TitleFace.Get():GEngine->GetLargeFont();
  float scale=(font==TitleFace.Get()?1.f:z*1.16f)*s;
  DrawText(str,FLinearColor(0,0,0,.8),x*s+1,y*s+2,font,scale,false);
  DrawText(str,c,x*s,y*s,font,scale,false);
 };
 auto rect=[&](float x,float y,float a,float b,FLinearColor c){DrawRect(c,x*s,y*s,a*s,b*s);};
 using Phase=ARelayPilot::EPhase;
 if(p->Phase!=Phase::Live){
  DrawRect(FLinearColor(0,.003,.009,.32),0,0,w,h);
  rect(70,197,6,276,gold); label(TEXT("K A L A H A R I     /     R E L A Y   0 7"),105,194,1.18,gold);
  label(p->Phase==Phase::Title?TEXT("DEAD AIR"):p->Phase==Phase::Clear?TEXT("RELAY HELD"):p->Phase==Phase::Pause?TEXT("PAUSED"):TEXT("SIGNAL LOST"),95,223,5.2,ice);
  label(TEXT("T  E  M  P  E  S  T"),105,385,2,gold);
  rect(103,521,425,71,shade);rect(103,521,6,71,gold);
  label(p->Phase==Phase::Title?TEXT("DEPLOY    /    ENTER"):p->Phase==Phase::Pause?TEXT("RESUME    /    ENTER"):TEXT("RETRY    /    ENTER"),130,536,1.48,ice);
  label(TEXT("WASD    MOVE      /      MOUSE    LOOK      /      Q    SCALE"),104,621,.93,ice);
  label(TEXT("03  WAVES     /     12  DRONES"),105,661,1,gold);return;
 }
 if(p->Hurt>0)DrawRect(FLinearColor(.65,.01,.001,p->Hurt*.45),0,0,w,h);
 label(FString::Printf(TEXT("07   /   RELAY      WAVE   %02d   /   03"),p->Wave),49,44,1.1,ice);
 label(FString::Printf(TEXT("%02d   DOWN"),p->Score),1370,44,1.12,gold);
 float y=h/s-100;
 rect(43,y,245,66,shade);label(FString::Printf(TEXT("+   %03d"),int(p->Hp)),63,y+4,1.54,ice);rect(62,y+49,p->Hp*2,4,ice);
 rect(1314,y,235,66,shade);label(p->Reload>0?TEXT("CHARGING"):FString::Printf(TEXT("%02d   /   24"),p->Cells),1334,y+7,1.36,gold);
 rect(1334,y+49,p->Cells*8,4,gold);
 float mid=h/s*.5;
 if(p->Zoom<.8)for(float a:{-1.f,1.f}){rect(799+a*15,mid-1,6,2,ice);rect(799,mid+a*15-2,2,6,ice);}
 rect(798,mid-2,4,4,p->Mark>0?gold:ice);
 if(p->NextWave>0)label(TEXT("SECTOR CLEAR"),685,145,1.35,gold);
 for(auto& b:p->Fleet)if(b.Life){
  FVector2D xy;
  bool visible=PlayerOwner->ProjectWorldLocationToScreen(b.Rig->GetComponentLocation(),xy);
  if(!visible||xy.X<0||xy.X>w){
   auto a=PlayerOwner->PlayerCameraManager->GetCameraRotation().UnrotateVector(b.Rig->GetComponentLocation()-p->Position);
   label(a.Y<0?TEXT("<<"):TEXT(">>"),a.Y<0?40:1505,mid,1.35,gold);
  }
 }
}
