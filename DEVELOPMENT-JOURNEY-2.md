# Development Journey 2 — Dead Air / Tempest in Unreal Engine 5

**December 13, 2026 · [Unreal project](UE5/README.md) · [Trailer](README.md#unreal-engine-5-trailer) · [Original development record](DEVELOPMENT-JOURNEY.md)**

> Now make a separate Unreal Engine 5 version of Dead Air Tempest and remake the trailer. I want to see how close we can get to AAA photorealism. Keep the Three.js version intact.    Then commit and push. rename the repo to gpt-6.3-astra-fps-game. update all docs accordingly.

## 1. What would make the experiment useful?

The browser game already ran on Vercel. Replacing it would have removed the baseline. I kept its code, artwork and MP4 in place and built a second game in [UE5](UE5/). The same yard, dish, three waves and 32-second timeline make the results easier to compare.

The user chose the new repository name. I renamed the existing repository to [az9713/gpt-6.3-astra-fps-game](https://github.com/az9713/gpt-6.3-astra-fps-game), updated the local origin and verified that the remote still pointed to the original release commit `6c792d7`. I kept [the existing Vercel URL](https://dead-air-tempest.vercel.app/) and excluded the UE5 folder from web deployment. The directory name on a previous clone can stay unchanged.

## 2. What the machine actually had

The default Program Files probe failed with `Cannot find path 'C:\Program Files\Epic Games' because it does not exist.` The working installation was in the user’s Epic Games folder. Its build file reported Unreal Engine 5.8.4, changelist 58902052. The installation included the editor, built-in shapes and Entry map. I used the supplied template-free installation.

I found Visual Studio 2022 Build Tools with MSVC 14.44 and a Windows SDK. UnrealBuildTool selected toolchain 14.44.35228, SDK 10.0.22621.0 and the bundled .NET 10 runtime. The machine had 32 GB of system memory and a GeForce RTX 3050 Laptop GPU with 4 GB of VRAM. Roughly half of the GPU memory was already occupied at the initial check.

I inspected the installed Unreal skills. One covers authoring agent skills. The other expects a live MCP editor connection. No such toolset was available here. I used the installed engine’s C++ headers, Build.bat, UnrealEditor-Cmd and its Python scripting plugin. I worked inline in Codex and used the Claude Code `/dev-journey` guide for the record. No separate agent ran the port.

## 3. From an empty map to a playable station

1. I created [Tempest.uproject](UE5/Tempest.uproject), editor and game targets, and a runtime module. The initial editor module built in about 80 seconds. The project selects the engine’s Entry map and the native `ARelayMode` game mode.
2. I selected Direct3D 11, conventional shadow maps and screen-space reflections to fit the available GPU headroom. I left Nanite, Lumen, virtual shadow maps and hardware ray tracing off. This choice keeps the comparison specific to the machine and this renderer configuration.
3. I verified the existing 13 JPEGs using the browser release’s hashes, capped the sky at 4096 × 2048, inverted the green normal channel and prepared PNGs. The [import script](UE5/Tools/materials.py) constructs 13 texture assets and nine materials, including an equirectangular sky sampled by camera direction.
4. I grouped repeated meshes by parent, material and shape. The yard includes ribbed buildings, numbered doors, rooftop vents, service pipes, hazard paint, drains, tower braces, cable spans, perimeter lights and lane markings. The game constructs these at runtime. The source of the level is [Yard.cpp](UE5/Source/Tempest/Yard.cpp).
5. For the dish I sampled a paraboloid at 64 angular intervals and 12 radial intervals. With radius in centimeters, the surface height is `z = 0.00028 r²`. The normal follows directly from the gradient. Mesh panels catch light while the ribs and suspended receiver preserve the outline against the clouds.
6. I added five reusable drone rigs. Each has two moving fan assemblies, a layered housing and a central optic. The game spawns three, four and five opponents. The final group includes a larger commander. Effects use separate instances for streaks and fragments.
7. I implemented a first-person pawn, camera-relative equipment, collision checks, movement, view controls, aiming, recharge, damage, cover, recovery, pause, defeat, retry and victory. The player and film director share the same station and actors.
8. I created gameplay sound from synthesized waveforms. The cinematic has a separate stereo mix. The [launcher](UE5/Relay.ps1) separates build, editor, play, test, preview and film modes.

## 4. The hard part was reading the scene through the storm

### First preview

Unreal initialized the scene and reported successful camera possession. The result was still visibly wrong. Most of the yard was black. The engine overlaid a sky coverage warning. Material imports had succeeded, but the runtime logged `Material /Game/Relay/M_asphalt.M_asphalt missing usage flag InstancedStaticMeshes! Default Material will be used in game.`

I enabled `used_with_instanced_static_meshes` in the material generator and regenerated the assets. The resulting preview showed real surface textures, a cloudy sky and reflected highlights. Raising exposure before fixing that flag would have brightened the fallback material.

### Second preview

The first distant rocks looked like spheres. I replaced them with two procedural quarry ridges. Each uses 360 angular steps, ten height intervals and multiple noise frequencies. This improved the outline. Individual peaks still show straight edges.

I reduced the glow on the front of the drones, added small face panels and cool and warm light sources, increased fill light and adjusted the first-person framing. Thin patches of low roughness give pools a different response from the surrounding asphalt. The reflection depends on visible screen content. It can disappear at the frame edge.

### Camera and timing

[Director.cpp](UE5/Source/Tempest/Director.cpp) uses a frame index at 24 fps. The script marks camera cuts so temporal effects can discard history. It changes perspective, aperture, focus distance and subject positions independently of real-time gameplay.

| Start frame | Time | Shot |
| ---: | ---: | --- |
| 0 | 0.000 s | Move from the puddles toward the station. |
| 75 | 3.125 s | Reveal the yard from above. |
| 120 | 5.000 s | Rise past the signal dish. |
| 192 | 8.000 s | Track the approaching formation. |
| 264 | 11.000 s | Enter the lane in first person. |
| 336 | 14.000 s | Follow two drones through the first encounter. |
| 432 | 18.000 s | Track a low pass and bank under the drone. |
| 480 | 20.000 s | Cross the yard laterally. |
| 576 | 24.000 s | Face the command drone. |
| 621 | 25.875 s | Cut outside at the final impact. |
| 648 | 27.000 s | Resolve on the title. |

I preserved the cue sheet from [score.py](score.py) and added filtered gusts, radio noise, thunder, transitions and low-frequency impacts in [mix.py](UE5/Tools/mix.py). The title compositor uses Windows fonts. FFmpeg grades the shots, isolates highlights for a horizontal glow, adds scope bars, composites three title layers and encodes the music and picture.

## 5. Tools and outputs

| Tool | Use |
| --- | --- |
| UnrealBuildTool, UnrealHeaderTool and MSVC | Native compilation and reflected Unreal types |
| Unreal Editor 5.8.4 and Direct3D 11 | Windows game, shader compilation and offscreen rendering |
| Python, Pillow and Unreal Python | Input hashes, normal conversion, material generation and title artwork |
| NumPy and SciPy | 48 kHz stereo synthesis and effects |
| FFmpeg and ffprobe | Film edit, master, two-pass distribution file and stream checks |
| Git, GitHub CLI and Chrome | Repository rename, versioning, README and playback checks |

The render runs locally. No cloud GPU, asset purchase or paid engine service was used. No direct measure of electricity or subscription costs was available.

## 6. Failures and recoveries

- **C++ types.** The first full build produced `error C3535: cannot deduce type for 'auto *' from 'TObjectPtr<USceneComponent>'` and `error C2397: conversion from 'double' to 'float' requires a narrowing conversion`. I used `GetRootComponent()` and an explicit float conversion for particle lifetime. MSVC also emitted floating-point conversion warnings. The editor module built successfully.
- **Shader contention.** Several workers received little CPU time while the editor was busy. One job logged `compile time exceeded threshold (137.540s)`. I reduced the priority of this offscreen editor process and restored its own shader workers to normal priority. The project configuration reserves more threads during play. The loaded machine makes the timing unsuitable as a GPU benchmark.
- **Missing HUD text.** A sharper typography experiment using a Slate text item lost the labels in the screenshot even though the test cleared the encounter. I switched back to Canvas DrawText and a larger title font. A passing simulation test cannot check typography.
- **Publication hygiene.** The generated texture assets contained local import paths. I kept them out of Git. The launcher rebuilds them from the shared art. I removed an automatically generated Android file-server setting and disabled the unused plugin in the Windows project.

- **Startup timing.** On a later test the title appeared while the sky material was still compiling. The first screenshot contained a sky coverage warning. I added a compilation wait in BeginPlay. The next run showed the full title over the textured scene without that warning.
- **End title.** The first export passed decoding but the last two thumbnails were black. The fade at 26.62 seconds kept applying after the cut. I limited that fade to the outgoing shot, rendered again and added a brightness check at 29 seconds. I inspected the title in the master and the distribution copy.

## 7. Verification and comparison

The runtime test is a separate mode. It starts with deliberately reduced health for the defeat assertion, resets the encounter, moves the pawn and steers automatically. The 1280 × 720 test logged `RELAY DEFEAT CHECK 1` and `RELAY TEST finished score=12 wave=3 hp=67.0 x=334.9`. The game’s ordinary start screen waits for the player. An automated win does not validate mouse feel, difficulty or audio on a particular set of speakers.

The engine captured 768 PNG files totaling 2,159,450,416 bytes. The offscreen capture took about six minutes once the scene loaded. I ran the launcher in Test mode again after the HUD changes. It reported a successful defeat check and a three-wave victory. I checked the title and the in-game overlay separately. The playthrough used offscreen capture with audio disabled. The cinematic soundtrack was mixed and encoded separately.

Both MP4s passed full decoding. ffprobe reported 768 H.264 frames at 1920 × 1080 and two-channel 48 kHz AAC. Both tracks run 32 seconds. The master occupies 35,235,821 bytes. The published [two-pass encode](media/tempest-ue5-1080p.mp4) occupies 24,114,221 bytes and has SHA-256 `8baf3063a24f9686a7c22cd7ee0ad5ff9702908c6bc9bec82a5fa01caffa5d23`. I used GitHub’s Markdown attachment editor to embed that same file in the README, verified the 1080p preview and cleared the draft without creating an issue.

I tested playback, seeking and single-view mode in the local comparison page in Chrome. A one-frame step from 6.4 seconds put both videos at 6.441666 seconds. The player uses the Unreal soundtrack and mutes the browser film to avoid doubling the music.

![Matched moment at 10.375 seconds, Three.js left and Unreal right](media/engines.jpg)

The Unreal puddles and fog separate the foreground and background well. In the approach shot the browser drone has more visible housing detail, richer color separation and a stronger silhouette. The Unreal station still repeats forms, particularly the utility bays and ridge peaks. Neither cut establishes AAA photorealism. A stronger comparison would share a production-quality drone mesh, a scanned quarry environment and identical camera transforms between engines.

## 8. Where things stand

Use the [UE5 guide](UE5/README.md) to play or rebuild the Windows edition. The original [browser game](https://dead-air-tempest.vercel.app/) remains available. The [local comparison player](media/compare.html) synchronizes the 32-second films and supports single-frame stepping. The native project requires an Unreal installation. The repository contains no packaged Windows distribution or browser port of the Unreal runtime.
