# Development Journey — Dead Air / Tempest in Three.js

> This is the browser edition’s original build record. The [UE5 sequel](DEVELOPMENT-JOURNEY-2.md) covers the native project and the later repository rename. Links now use the current name.

**December 13, 2026 · [Play the game](https://dead-air-tempest.vercel.app/) · [Watch the trailer in the README](README.md#threejs-trailer) · [1080p MP4](media/tempest-1080p.mp4)**

> make an FPS everything ultra realistic then make a beautiful trailer mp4\

## 1. The brief and how it changed

The first request left the setting, engine, controls, opponents and running time open. I picked one location, Relay 07, and put a satellite dish above the yard. The dish gives a player a landmark after a fast turn. It also makes the location recognizable when the film cuts from ground level to an aerial view.

The first version was a sunset game called *Dead Air*. The next request raised the visual target to AAA photorealism, suggested Unreal Engine 5 if necessary and asked for a new trailer. I kept the first version and built a second edition, *Tempest*. This repository contains the second edition.

The next requests moved the project from an offline file to Chrome and Vercel. After a failed deployment the user asked for another attempt, then supplied the Vercel setup guide. Finally the user requested a GitHub-sized film, the game source, an embedded 1080p trailer, a way to play from the README and a record of the build. The user chose a public repository.

I followed the Claude Code `/dev-journey` skill to write this retrospective. I reconstructed the earlier work from the session’s progress messages, recorded commands and errors, both source trees, production scripts, screenshots and finished files. The opening stages predate Git. The first commit is a release snapshot. Its timestamp cannot tell you when the individual shots changed.

I did the work inline in Codex. I used the installed Claude Code skill as a writing guide. No separate Claude Code process, subagent or outside reviewer produced the game or this document. Private machine paths, login codes and credentials are omitted.

## 2. Starting with a blank directory

### 15:43–16:09 Pacific · The first game and film

1. I inspected the folder, graphics hardware and available tools. The directory held a brief and a video link. Git returned `fatal: not a git repository (or any of the parent directories): .git`.
2. I checked an asset-vendoring skill. It expected an existing game catalog and the `game-dev` command was unavailable. I queried Poly Haven directly for photographic material maps and a panorama.
3. I selected Sunset in the Chalk Quarry, Sandy Gravel, Concrete Wall 004, Metal Plate and Rock Face 03. The preparation script verified each download against its provider MD5, saved prepared JPEGs and recorded their SHA-256 hashes. Two checks matter because resizing or recompressing a JPEG changes its bytes.
4. I laid out the dish, towers, yard, containers, barriers and service structures. The station uses procedural meshes and photographic surfaces. Grouping static geometry by material reduced the number of objects the renderer had to submit separately.
5. I added flying drones, moving rotors, the first-person view, collision volumes, movement, hit feedback, sound and a three-wave encounter. I put status information on a second canvas so the text could stay sharp when the 3D view ran at lower resolution.
6. I opened the scene in Chromium. A spare drone sat on the ground, the distant silhouette broke up in high shots and the foreground model obscured too much of the scene. I corrected the staging and framing before starting the expensive full capture.
7. I wrote a 32-second camera timeline, checked representative stills, synthesized a score and timed effects, then ran input checks and an automated playthrough. The final drone got a health bar and the HUD gained directional damage feedback.
8. The first recording failed partway through. I salvaged five seconds, captured the rest through a different path, corrected the export range and verified the completed 1080p cut. The original stayed local alongside its standalone game and guide.

### 18:08–18:25 Pacific · The storm edition

I checked the Unreal installation before choosing an engine. Unreal Engine 5.8.4 was present. Its game templates and samples were missing, and Blender was already using much of a 4 GB GPU. The existing browser game had a working combat loop, camera system and automated tests. Reusing them left time to change the scene and shoot a second film. A native Unreal build would also have required a separate delivery plan for the later browser request.

The visual upgrade centered on wet ground, hard light against a cold sky and objects that would hold up in close-up. I replaced the sunset with Quarry Cloudy. Worn Asphalt, Rusty Metal 04 and Dirty Concrete supplied new surface detail. Rock Face 03 and Metal Plate carried over. I kept the 13 maps actually sampled by Tempest.

I added cables, cabinets, vents, tower hardware, floodlights, drone optics and surface wear. The first close-up made the face read as a set of flat glowing rings. I reduced the luminous trim, added depth around the lens and pulled focus forward. I also gave the new yard fixtures collision volumes.

![The local comparison viewer at roughly 10.5 seconds, with sunset on the left and Tempest on the right](media/comparison.jpg)

The screenshot comes from a local two-film comparison tool. I checked synchronized playback, seeking and the single-film toggle. Matching elapsed time shows how the direction changed. The camera paths differ, so this comparison cannot isolate the effect of a single shader.

### 19:11 onward · Browser deployment and publication

I opened the portable file in desktop Chrome. The browser showed its title but restricted automated inspection of the local file. I built an HTTP version, served it on loopback and used Playwright to check the running scene.

The first Vercel attempts failed during authentication and project creation. The user retried and supplied the [Vercel setup guide](https://vercel.com/get-started.md). I checked the CLI, plugin and direct connection separately. The authenticated Vercel MCP connection accepted production deployment. Chrome then loaded the public site.

I compressed two separate distribution copies. The user selected the 1080p version for GitHub. I checked for an existing repository and verified the GitHub account. After the visibility decision, I created [az9713/gpt-6.3-astra-fps-game](https://github.com/az9713/gpt-6.3-astra-fps-game) with the Vercel URL as its homepage.

## 3. Design decisions

### One yard with a short, testable ending

[game.js](game.js) owns the scene, player, encounter state, effects and live audio. [yard.js](yard.js) adds the industrial details. [hud.js](hud.js) handles input, menus and the display. Three, four and five drones spawn in successive waves. The commander appears in wave three. The order in which drones disappear depends on the player.

The browser calls `requestAnimationFrame`. The loop clamps elapsed time to 69 ms and advances play in steps of at most 16 ms. Bounding the step keeps a stalled frame from becoming one enormous movement. The tradeoff is that sustained slow rendering can slow simulation time. When the page loses focus it releases mouse capture.

A player can finish all three waves in one sitting. The project stops there. Multiplayer, accounts, persistent saves and a backend would add infrastructure outside the requested single-player experience.

### Two formats for different jobs

[build.cjs](build.cjs) verifies the prepared JPEG hashes and embeds the images, game bundle and Three.js license in one HTML file. Copying that file is enough for offline play. The tradeoff is an 83,527,587-byte document that includes base64 image data.

[web.cjs](web.cjs) builds a small HTML shell and external assets. It reads the local JPEGs when available. A fallback retrieves missing source files and checks their provider MD5. Sharp converts the storm panorama at up to 6144 pixels wide and the material maps at up to 2048. Normal maps use WebP quality 94, the others 89.

The web builder bundles the five JavaScript sources with esbuild, sets film mode to false and writes hashed filenames. [vercel.json](vercel.json) gives assets a one-year immutable cache lifetime. Changing their bytes changes the filenames. The HTML points to the new names. The MP4 stays out of the game download.

The first hosted build used the download fallback. The repository supplies the prepared files. Four earlier rock and steel images had been re-encoded locally, so their WebP sizes differ between the two paths. Both paths passed browser checks. The hosted game is an independent deployment. A Git push alone does not update it.

## 4. How one scene became a real-time game and a 32-second film

### Rendering the storm

The puddles needed to follow the camera during motion. A painted reflection would have slid across the surface. [weather.js](weather.js) renders a second view from a camera mirrored across the ground plane.

1. Mirror the camera and project its view onto the pavement. Hide the terrain, rain and first-person foreground during this pass. This avoids reflecting the receiving surface back into itself.
2. Render that view at half width and half height. That is one quarter of the main pixel count. Procedural masks, surface normals and ripples break up the reflection.
3. Restore the scene and draw the main view into a half-float target with depth. Freeze shadow updates between the two views to avoid repeating that work.
4. Extract and blur bright regions in two directions at quarter width and height. Combine the light with the main image, depth-based contact shading, atmospheric haze, lens effects and a filmic tone curve.
5. Draw the HUD at display resolution. The Q key changes the 3D resolution while leaving the overlay legible.

The interactive path uses 15,000 rain streaks. The film uses 35,500, four samples on the main scene target and shot-specific depth of field. The film can spend longer than 41.67 ms computing one frame and still play at 24 fps. A player feels that delay immediately.

### Directing the cut

[film.js](film.js) defines `window.frame(t)`. [capture.py](capture.py) calls it at `i / 24` for frame indices 0 through 767. Time comes from the frame index. The machine’s rendering speed determines how long the export takes.

| Film time | Staging |
| --- | --- |
| 0–5 s | Rise from the puddles, identify Relay 07, then cut overhead at 3.125 s. |
| 5–8 s | Sweep past the dish as the signal falls silent. |
| 8–11 s | Track the arriving formation and pull focus to the lead drone. |
| 11–14 s | Switch to the first-person run into the station. |
| 14–18 s | Move the camera between two targets and narrow the field of view. |
| 18–20 s | Follow a close pass at a low angle. |
| 20–24 s | Move laterally through the yard for the second encounter. |
| 24–27 s | Close in on the commander, cut outside at 25.875 s, then fade. |
| 27–32 s | Hold the title and resolve the score. |

![Sixteen stills sampled from the finished master at two-second intervals](media/shot-sheet.jpg)

The dark panel in the fourth row falls on the transition into the title. I checked the surrounding frames near 25.875 seconds separately. A contact sheet alone can make a deliberate fade look like a dropped shot.

### Sound and export

[score.py](score.py) creates two 48 kHz channels in NumPy. A seeded generator drives filtered noise, rain, gusts and transients. SciPy supplies filtering and FFT convolution for spatial decay. The final notes enter at 27 seconds. The game itself synthesizes sounds through Web Audio.

The film and audio scripts share frame numbers for key events. For example, the last impact occurs 45 frames into the segment starting at 24 seconds. That gives `24 + 45 / 24 = 25.875` seconds. At 48 kHz each video frame spans exactly 2,000 audio samples. The event belongs at sample 1,242,000. That relationship is a simple way to audit future edits.

Playwright drives Chromium at 2560 × 1440. The capture script passes JPEG frames over a pipe to FFmpeg. [finish.py](finish.py) checks the silent video, copies the H.264 track, normalizes the mix with a target of −14 LUFS and a −1.7 dB true-peak ceiling, encodes AAC and moves the MP4 index to the front. Those are filter targets. They do not constitute a post-encode loudness measurement.

### Making the GitHub copy

The 1440p master occupied 108,962,719 bytes. I used Lanczos scaling and two-pass x264 with a 5,800 kb/s target and copied the stereo AAC track. The resulting 1080p film uses 24,309,759 bytes. The separate 720p option used 2,220 kb/s video and 160 kb/s AAC for 9,580,730 bytes. Only the 1080p edition is in this repository.

To reproduce the 1080p settings after running the [production commands](README.md#test-and-remake-the-browser-film), use PowerShell in the project root. Choose a fresh pass-log name if another encode is running.

```powershell
$master = 'Tempest - Official Trailer.mp4'
$video = @('-vf','scale=-2:1080:flags=lanczos','-c:v','libx264','-preset','medium','-threads','6','-pix_fmt','yuv420p','-b:v','5800k','-passlogfile','tempest-pass')
ffmpeg -i $master @video -pass 1 -an -f null NUL
ffmpeg -i $master @video -pass 2 -c:a copy -movflags +faststart tempest-1080p.mp4
ffprobe -v error -show_streams tempest-1080p.mp4
ffmpeg -v error -xerror -i tempest-1080p.mp4 -f null -
```

Encoder builds, fonts, browser versions and GPU drivers can change a fresh render. Compare the published file’s hash to verify an exact copy.

## 5. Tools and features used

| Tool | Role in this build |
| --- | --- |
| Codex, PowerShell and Git | Inspected Windows graphics and tools, edited both versions, ran checks and assembled the release. |
| Poly Haven API, Requests and Pillow | Retrieved the source imagery and prepared the original materials. The release includes the JPEGs, so these download utilities are unnecessary for a normal build. |
| Three.js 0.180.0, WebGL 2 and GLSL | Built the scene, drew the reflected and direct views and applied the storm effects. |
| Canvas 2D, Pointer Lock and Web Audio | Composed the HUD, captured the mouse and generated live sound. |
| Node.js 22.22.0, npm 9.9.4, esbuild 0.28.2 and Sharp 0.34.5 (later 0.35.6) | Bundled JavaScript, checked hashes and converted assets to WebP. |
| Python 3.13.5, NumPy 2.2.6 and SciPy 1.16.0 | Synthesized and mixed the soundtrack. |
| Playwright 1.57.0, Chromium and Google Chrome | Drove the frame-by-frame capture, simulated play and exercised local and hosted builds. |
| FFmpeg 7.1.1, ffprobe, libx264 and libvmaf | Encoded H.264 and AAC, inspected streams, decoded the files and sampled compression quality. |
| Vercel CLI, Vercel MCP and the deployment skill | Diagnosed separate login states and published the static site via MCP. |
| GitHub CLI 2.88.1, Git and Chrome | Created the public repository, pushed the binaries and source, and uploaded the native Markdown video. |
| Claude Code `/dev-journey` | Structured the retrospective around the actual decisions, mistakes, checks and remaining limitations. |

## 6. What went wrong and how I fixed it

1. **The asset catalog would not parse.** Python reported `UnicodeDecodeError: 'charmap' codec can't decode byte 0x9d in position 738900: character maps to <undefined>`. The Windows default decoder was reading UTF-8 JSON. I reopened `tex.json` with `encoding='utf8'`.
2. **A source-edit script expected text that no longer existed.** The first pass stopped at `AssertionError: t*36`. I removed the stale substitution from the temporary refinement script and reran it against the current source. An assertion on an edit can prevent a silent partial patch.
3. **The screenshots lagged the inspection.** Attempts to open `check.jpg` and `title.jpg` returned `The system cannot find the file specified. (os error 2)`. I waited for the producing process and inspected the files after they appeared. An absent screenshot says nothing about the renderer.
4. **The first film stopped at a frame transfer.** The browser reported `playwright._impl._errors.Error: Page.evaluate: TypeError: Failed to fetch` while posting frames to `/frame`. The error establishes a failed transfer. It does not prove which end timed out. I retained frames 0–119, pulled frames 120–767 directly through Playwright and piped the decoded JPEGs to FFmpeg. The second edition uses the direct path for the whole film.
5. **A plausible frame count hid a bad export.** The first join reported `('h264', '31.958333', '768')` alongside `('aac', '32.000000', '1501')` and pixel format `yuvj420p`. The format assertion failed. I regenerated timestamps from frame index, used constant 24 fps, converted to video range and enforced `yuv420p`. Duration, frame count and color range need separate checks.
6. **The first storm close-up had the wrong focal plane.** The brightest trim flattened the drone and the background retained too much definition. I changed the material and mesh detail and let each shot set focus distance. The opening starts close enough to see the moving puddle reflections.
7. **A destroyed drone could remain visible.** Removing pooled models only at a cut left the previous frame’s objects in the world. The director now removes them before staging each frame and adds only the current cast. I aligned disappearance and effect timing with integer frame offsets and reviewed the last impact from both sides of the cut.
8. **A later edit had the opposite encoding problem.** Python reported `UnicodeDecodeError: 'utf-8' codec can't decode byte 0x95 in position 17485: invalid start byte`. An inline shell repair also hit `ParserError:`. I used a PowerShell here-string, read the affected file as CP1252, wrote UTF-8 and resumed the unfinished edits without reapplying the completed ones.
9. **The Vercel clients disagreed.** The CLI said ``Error: The specified token is not valid. Use `vercel login` to generate a new token.`` The first connector returned `Vercel API request failed (403: forbidden). You don't have permission to create a project.` A retry reproduced the 403. I opened the device approval page. The earlier CLI confirmed sign-in, then the updated 69.1.0 installation reported a separate signed-out state. The direct MCP connection passed the setup checks and deployed the project. The separate CLI authorization session ended unsuccessfully. A working production URL proves that the deployment succeeded. It cannot establish the CLI’s current login state.
10. **Git storage and a README player are separate.** I committed [the 1080p MP4](media/tempest-1080p.mp4), then used GitHub’s Markdown attachment control in an unsubmitted draft. GitHub returned a video attachment for [the README player](README.md#threejs-trailer). I checked the rendered preview, copied the standalone URL into the README and cleared the draft. No issue was posted. The file in Git remains available if the separate attachment disappears.

### Limits and costs

GitHub’s [browser file upload limit](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) and [Markdown attachment limits](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files) apply to different paths. I prepared the smaller version for a potential 10 MB attachment ceiling. The actual editor accepted the full 24.31 MB file. The largest checked-in source asset is `art/storm.jpg` at 36,461,784 bytes. I used Git for the repository transfer.

The wall-clock intervals above include inspection, script edits and rendering. They are approximate session windows. The music and frames were generated locally. No paid rendering service or plan upgrade was used for this release. The session did not measure electricity, compute billing, account subscription costs or future hosting traffic.

## 7. Verification

### The game

I tested a fresh local clone of the source commit `a1b3c77`. I installed from the lockfile with `npm ci`, rebuilt the web and portable versions, ran the browser and gameplay checks, and regenerated the soundtrack. This catches missing files that a build in the original working folder could silently reuse.

- [verify.py](verify.py) builds a separate instrumented page with [qa.js](qa.js). Ten assertions covered movement, barrier collision, firing, recharging, aiming, defeat, retry, all waves, automatic recharge and victory. The simulated player cleared 12 drones with 58 health after 17.2833 simulated seconds. It steers automatically. This test checks for regressions. A human player may take much longer.
- [test.py](test.py) exercised pointer capture, movement, aiming, recharge and pause in Chromium. The first sunset test sampled approximately 56 fps. The storm test sampled 24.7 fps on Intel graphics at 1366 × 768. Both were short 45-frame samples. They cannot predict sustained performance on a different GPU.
- [check-site.py](check-site.py) loaded the local build and [public Vercel URL](https://dead-air-tempest.vercel.app/) in Chrome. Both returned HTTP 200 with title `DEAD AIR / TEMPEST`. Both reached `window.done`, loaded 13 WebPs with status 200, captured the pointer after a click and recorded zero page errors.
- The clean build reproduced the original portable HTML and stereo mix byte for byte. The production site check covers startup and input. The complete three-wave test runs separately in the instrumented build.

### The film

I decoded the 1440p master and both compressed copies through the end. The selected file has 768 frames at 24 fps, H.264 at 1920 × 1080, and two-channel AAC audio. The video and audio streams each report 32.000000 seconds. I also checked that the MP4 index precedes the media payload.

I compared 64 sampled frames per encode with the master scaled to the same size. Mean VMAF was 99.68 for the 1080p version and 99.48 for 720p. These scores measure compression loss at each output size. They say nothing about detail lost by scaling, subjective realism or unsampled frames.

| Artifact | SHA-256 |
| --- | --- |
| Published 1080p MP4 | `941254c823887d8b1bf1f5a2c662481fb1092822c0dc0196710e94920716685c` |
| Portable HTML | `bbdcdec18a272a00bbf5340c5b49c16ccbdb97b56ba4dcf38006d342d95d54fa` |
| Stereo WAV | `64f1eb00592096c0dde1027baf7a11edc1fc51d0f61d6e46d0fe5ab85c05ea21` |

### Checking the public release

I pushed the source and MP4 first, then the README and production notes. I compared the remote main branch with the local commit and checked the uploaded MP4’s Git blob ID, `5bf21b4136119c6c92016c72e8dd3e88047cc9df`. The direct download returned the expected 24,309,759 bytes and SHA-256 digest.

The Markdown preview in Chrome reported a native player with controls, 1920 × 1080 pixels and 32 seconds of video. A separate anonymous request to the bare attachment URL returned HTTP 404. That was a misleading test. GitHub turns the Markdown attachment reference into a time-limited media URL when it renders the page.

I fetched both the public repository homepage and the standalone README page without credentials. Each returned HTTP 200 and contained a video element. I checked the source of each rendered player. Both returned HTTP 200 with `video/mp4` and exactly the SHA-256 above. A byte-range request also returned HTTP 206. Use the rendered player for streaming and the committed MP4 for downloading. Never hard-code the temporary media URL.

### Rechecking the build after publication

GitHub reported three high-severity alerts against Sharp 0.34.5 in the lockfile. The advisories concerned [libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), [libheif](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c) and [librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w). Sharp runs during the static build. The browser receives the finished WebPs.

I pinned Sharp 0.35.6, updated the lockfile, installed with `npm ci` and ran `npm audit`. It reported zero vulnerabilities. I rebuilt the site and compared the SHA-256 hashes of all 13 referenced WebPs and the JavaScript bundle against the earlier clean clone. All 14 matched. The local Chrome check and all ten gameplay assertions passed again. The dependency update applies to future builds from this repository. I left the existing Vercel deployment in place.

## 8. Where things stand

[Play Tempest](https://dead-air-tempest.vercel.app/) or open the [README](README.md) for the embedded trailer, controls and build commands. The [repository](https://github.com/az9713/gpt-6.3-astra-fps-game) holds the source, lockfile, prepared art, credits, tests, capture scripts and selected film. I excluded dependencies, build outputs, the original sunset game, temporary scripts and the larger master. Those earlier production files remain in the local project.

The game runs in desktop browsers with the required GPU capabilities. The README links to the live game. The cinematic uses different render settings and scripted action. The visual target was AAA photorealism. At that stage there was no independent assessment against a commercial game, native Unreal edition or mobile control pass. The [separate Unreal project](UE5/README.md) came later.

The most useful next experiment would be a fixed camera replay that measures frame time with the mirrored view enabled and disabled. The existing Q control reduces the cost of several passes at once. An isolated measurement would reveal how much time the reflection alone consumes and whether its resolution should adapt separately.
