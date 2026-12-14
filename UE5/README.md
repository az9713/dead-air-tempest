# Dead Air / Tempest — Unreal Engine 5

**[Repository](https://github.com/az9713/gpt-6.3-astra-fps-game)** · [UE5 trailer](../README.md#unreal-engine-5-trailer) · [Development journey](../DEVELOPMENT-JOURNEY-2.md) · [Play the browser edition](https://dead-air-tempest.vercel.app/)

This is a standalone C++ game project for Unreal Engine 5.8. The game runs locally using the installed engine. The [Three.js edition](../README.md#threejs-edition) remains at the repository root. Both games feature lightning flashes.

![Unreal gameplay at Relay 07](../media/ue5-gameplay.jpg)

## First run on Windows

The tested machine used Unreal Engine 5.8.4, Visual Studio 2022 Build Tools with the C++ workload, MSVC 14.44, Windows SDK 10.0.22621.0 and Direct3D 11. The launcher also uses Python with Pillow on the first run. During development, verify that no copy of this project is open before rebuilding its DLL.

Clone the **whole repository**. The importer reads the original [CC0 maps](../art/sources.json) from the parent folder.

```powershell
git clone https://github.com/az9713/gpt-6.3-astra-fps-game.git
cd gpt-6.3-astra-fps-game\UE5
python -m pip install Pillow
.\Relay.ps1 -Mode Play -Width 1600 -Height 900
```

You can also double-click [Play.cmd](Play.cmd) after installing the prerequisites. The launcher searches the Epic Games folders in your user directory and Program Files. For a custom installation, pass `-EngineRoot 'D:\Epic Games\UE_5.8'` or set `UE58_ROOT`.

The first launch compiles the C++ module, verifies the 13 texture hashes, converts normal maps from OpenGL to DirectX orientation and creates Unreal materials. Shader compilation can take several minutes. Wait for the title to appear. For a manual editor session, run `.\Relay.ps1 -Mode Editor` and press Play. The Entry map is empty in edit mode because the game generates the yard at runtime.

## Controls

| Input | Action |
| --- | --- |
| Enter or click | Start, resume or retry |
| WASD and mouse | Move and look |
| Left / right mouse | Fire / aim |
| Left Shift / Space | Sprint / jump |
| R | Recharge |
| P or Esc | Pause in standalone play |
| Q | Select 100%, 75% or 55% render scale |
| F / M | Fullscreen / mute |

Hold Relay 07 against waves of three, four and five drones. The command drone joins the third wave. Health begins returning after 4.5 seconds without damage. Use P inside the editor because Esc may end Play in Editor.

## Rebuild and test

```powershell
.\Relay.ps1 -Mode Build
.\Relay.ps1 -Mode Test -Width 1280 -Height 720
.\Relay.ps1 -Mode Preview -Width 960 -Height 540
```

The test runs an offscreen game, forces one defeat, resets the player, then uses automatic aiming to clear the encounter. It checks the final log and records screenshots in `Saved/Capture`. Preview samples the film at two-second intervals in `Saved/Preview`. The game test does not validate physical mouse feel, audio playback or sustained frame rate.

## Render the film

Install FFmpeg and ffprobe on PATH. Use Python with Pillow, NumPy and SciPy. The title compositor uses the Windows fonts Impact, Bahnschrift and Consolas. Allow several GB of free space. Repeating these commands replaces generated files under `Saved`.

```powershell
python -m pip install Pillow numpy scipy
.\Relay.ps1 -Mode Film
python Tools/mix.py
python Tools/finish.py
```

The master is `Saved/Edit/Tempest-UE5-1080p.mp4`. The optional `python Tools/publish.py` command replaces the compact MP4 in `../media`. The game uses neither video file at runtime. A new render may differ with GPU, driver, engine revision and font version.

## Source guide

| Path | Responsibility |
| --- | --- |
| [Tempest.uproject](Tempest.uproject) and [configuration](Config/DefaultEngine.ini) | Runtime module, map, renderer and editor plugins |
| [Relay.cpp](Source/Tempest/Relay.cpp) | Game loop, movement, waves, sound, weather, tests and frame capture |
| [Yard.cpp](Source/Tempest/Yard.cpp) | Procedural dish and ridges, instanced structures, lights and drones |
| [Display.cpp](Source/Tempest/Display.cpp) | HUD, menus and off-screen cues |
| [Director.cpp](Source/Tempest/Director.cpp) | Shot timing, cameras, drone staging and effects |
| [prepare.py](Tools/prepare.py) and [materials.py](Tools/materials.py) | Convert shared textures and generate 22 local Unreal assets |
| [mix.py](Tools/mix.py), [finish.py](Tools/finish.py) and [publish.py](Tools/publish.py) | Stereo mix, titles, edit and distribution encode |

The project uses the engine’s built-in meshes, fonts and Entry map from your installation. Generated content, build products and cached shaders stay local. The GitHub project is source plus build automation. It does not include a packaged Windows executable.
