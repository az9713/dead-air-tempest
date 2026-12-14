# Dead Air / Tempest

**[Play in your browser](https://dead-air-tempest.vercel.app/)**  ·  **[Run Unreal Engine 5 on Windows](UE5/README.md#first-run-on-windows)**  ·  [Compare the builds](#two-engines-one-station)

Relay 07 has gone silent. Hold the station through three waves of drones as a thunderstorm rolls across the quarry. The last wave brings an armored command drone. Both games and films include lightning flashes.

## Unreal Engine 5 trailer

https://github.com/user-attachments/assets/fbeb8e90-6e05-4422-b7c7-f7788f77d200

*32 seconds · 1920 × 1080 · 24 fps · stereo.* The cameras and drone choreography run inside the Unreal project.

[Download the UE5 trailer](https://github.com/az9713/gpt-6.3-astra-fps-game/raw/refs/heads/main/media/tempest-ue5-1080p.mp4) · [Build and controls](UE5/README.md) · [Making the UE5 edition](DEVELOPMENT-JOURNEY-2.md)

## Two engines, one station

![Three.js on the left and Unreal Engine 5 on the right at 10.375 seconds](media/engines.jpg)

*Left — Three.js. Right — Unreal Engine 5. Both frames are from the drone approach at 10.375 seconds.*

| | Browser edition | Native edition |
| --- | --- | --- |
| Play | [Vercel](https://dead-air-tempest.vercel.app/) | [Windows launcher](UE5/Play.cmd) after [setup](UE5/README.md) |
| Source | JavaScript, Three.js r180, WebGL 2, GLSL | C++, Unreal Engine 5.8.4, Direct3D 11 |
| Wet surfaces | Mirrored camera, masks and ripples | Physically based materials, low-roughness puddles and screen-space reflections |
| Film | [Three.js trailer](#threejs-trailer) | [UE5 trailer](#unreal-engine-5-trailer) |
| Build record | [Original journey](DEVELOPMENT-JOURNEY.md) | [Unreal journey](DEVELOPMENT-JOURNEY-2.md) |

**Watch in sync.** After cloning, open [media/compare.html](media/compare.html) locally in Chrome. Keep both MP4s beside it. Click a shot name to jump to a matching time, switch to a single view or use the arrow keys to step one frame. Both films run 32 seconds at 24 fps. The paths and staging differ, so the comparison includes changes in direction as well as rendering.

The Unreal project generates its own scene and uses the shared [photographic maps](art/sources.json). Its renderer targets a 4 GB laptop GPU using conventional shadows and screen-space reflections. Lumen, Nanite and hardware ray tracing are disabled. The existing Vercel site serves the Three.js version.

## Three.js trailer

https://github.com/user-attachments/assets/97404478-adfa-4d02-9651-a1d800746302

*32 seconds · 1080p · 24 fps · stereo*. The film uses the game’s 3D scene with scripted camera moves, denser rain and cinematic focus. The screenshot below shows the playable view.

[![Play Dead Air Tempest — first-person view of the relay station with the live HUD](media/gameplay.jpg)](https://dead-air-tempest.vercel.app/)

## Three.js edition

Use desktop Chrome or Edge with hardware acceleration. Wait for the scene to load and click **Deploy**. Press **Esc** to release the mouse.

### Controls

| Input | Action |
| --- | --- |
| WASD / mouse | Move / look |
| Left / right mouse | Fire / aim |
| Shift / Space | Sprint / jump |
| R | Recharge early |
| Q | Cycle render scale through 100%, 75% and 55% |
| F / M | Fullscreen / mute |
| Esc / click | Pause / resume or retry |

Watch the orange markers for drones outside your view. Health starts recovering after 4.5 seconds without damage. If the storm slows your machine down, press **Q**. The HUD stays sharp at every scale.

### Browser tech stack

| Layer | Implementation |
| --- | --- |
| Game | JavaScript, [Three.js r180](https://threejs.org/), WebGL 2, Pointer Lock, Canvas 2D and Web Audio |
| Rendering | Custom GLSL, physically based materials, planar reflections, half-float render targets, depth effects, bloom and filmic tone mapping |
| Build | Node.js 22, npm, esbuild 0.28.2 and Sharp 0.35.6 |
| Cinematics | [Scripted shots](film.js), Python, Playwright, NumPy, SciPy, FFmpeg and ffprobe |
| Hosting | Static HTML, JavaScript and WebP on Vercel |

### Run the browser game locally

With Node.js 22, npm and Python 3 installed, run these commands from a terminal.

```sh
git clone https://github.com/az9713/gpt-6.3-astra-fps-game.git
cd gpt-6.3-astra-fps-game
npm ci
npm run build
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://127.0.0.1:8080/). The web build keeps the trailer separate, so playing never requires downloading the MP4. All 13 game textures are in [art](art/).

For a portable copy, run `node build.cjs` after `npm ci` and open `Dead Air - Tempest.html` directly. The file includes the game and its textures.

### Test and remake the browser film

The capture and test scripts target Windows Chromium with Direct3D 11. Install the [Python dependencies](requirements.txt) and Chromium, then run the checks from the repository root. The last check uses installed Google Chrome.

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium
node build.cjs
python verify.py
python test.py
python check-site.py https://dead-air-tempest.vercel.app/
```

With FFmpeg and ffprobe on PATH, use the portable build to render a new 1440p master. These commands write local intermediates and `Tempest - Official Trailer.mp4`. They leave the [published 1080p file](media/tempest-1080p.mp4) alone.

```sh
python score.py
python capture.py render
python finish.py
```

See the [development journey](DEVELOPMENT-JOURNEY.md) for the shot list, compression settings, verification results and fixes.

## Credits

The [art manifest](art/sources.json) records the provider URLs, original MD5 values and SHA-256 digests of prepared files. Photographic assets come from [Poly Haven under CC0](https://polyhaven.com/license) — [Quarry Cloudy](https://polyhaven.com/a/quarry_cloudy), [Worn Asphalt](https://polyhaven.com/a/worn_asphalt), [Rusty Metal 04](https://polyhaven.com/a/rusty_metal_04), [Dirty Concrete](https://polyhaven.com/a/dirty_concrete), [Rock Face 03](https://polyhaven.com/a/rock_face_03) and [Metal Plate](https://polyhaven.com/a/metal_plate).

[Three.js license](THREE-LICENSE.txt) · [Original score and sound design](score.py)
