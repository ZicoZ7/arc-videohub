# Three.js, Remotion and VideoHub


Create video visuals without ImageGen or other generative image tools. Use code-built visuals, user-supplied assets, or appropriately licensed source media.

## Required style and reference preproduction

The [Studio production standard](STUDIO_PRODUCTION_STANDARD.md) is mandatory for all Main/Alternative Styles, hybrids and revisions. Plan the best tool/layer pipeline (including Python, Blender, native code, simulation and compositing), story-specific material/lighting, atmosphere, acting, weight/contact, camera, caption and sound choices before building.

Apply this section to every new YouTube video, YouTube Short, Reel, or other video in this workspace. Resolve the style and complete any required reference study before storyboarding, designing assets, or animating from that reference.

For either Roblox-inspired Basic or Pro, the [shared story direction](ROBLOX_STORY_DIRECTION.md) is mandatory: story-specific cast, distinct proportions and outfits, facial/body acting and motivated color/effects, complete locations, directed transitions and actual playback QA.

For a VideoHub workflow promo, use the [continuous workspace edit](CAMERA_AND_EDIT_DIRECTION.md#continuous-workspace-edit-for-videohub-promos), including the Basic or Story Style placement rules and the input-to-build-to-review handoffs.

### Read the selected style

- **Main Style.** Read the corresponding guide linked from [Choose a style](../SKILL.md#choose-a-style), including its style instructions, prompts, measured references, and relevant linked guides. “Wojak” selects Wojak Basic. “Wojak Pro” selects its own guide and shared Wojak Basic guidance. Review the accessible canonical demo or reference video for the chosen look using the procedure below. Use the guide’s existing measurements alongside the footage.
- **Alternative Style.** Match an explicitly named style in **Studio → Styles → Alternative Styles**. If the user asks for an Alternative Style without naming it, choose the best fit for the brief from that catalog and record the choice. An Alternative Style can guide the whole art direction or a specific treatment such as motion graphics, typography, diagrams, compositing, or transitions. When the user requests both a Main Style and an Alternative Style, apply each to its requested role.
- **Alternative Style materials.** Read the complete local `styles/<slug>/STYLE.md` and `DEMO.md`, the shared `plugin/skills/lemo-opuscar/SKILL.md`, and the relevant sections of `AGENTS.md`, `DIRECTOR.md`, and `TECHNIQUE.md` in `<workspace>/asset-library/github/lemo-opuscar/`. Read any additional style instructions, prompts, or text guides referenced by the chosen style. Studio’s **Style guide** and **Copy style prompt** expose the same `STYLE.md`. Record the chosen name, slug, and checkout revision in `alternative-style.json` or use the existing Studio selection. Study the style’s published demo using the procedure below. Apply the materials within the workspace’s rules for original work, user-provided narration, captions, and live review.

### Analyze every reference video at one-second intervals

This is mandatory for each chosen Alternative Style demo and every video the user provides as a reference for a similar film or art style. Apply the same procedure when studying a Main Style’s reference footage. If a request names a style and supplies a separate reference video, study both. Use the full duration of each supplied reference unless the user explicitly limits the reference to a time range.

1. Record the source, version, resolution, aspect ratio, frame rate, and duration. Inspect the opening frame, one decoded frame at each whole-second timestamp from `0:00` through the end, and the final visible frame if it falls between samples. For an explicitly supplied time range, start at the range’s first frame and sample each following second through its endpoint. Record the actual timestamps or frame numbers. Cover repeated holds and quiet passages as well as highlights.
2. Log every sample in the film’s `REFERENCE_ANALYSIS.md`. Record the shot and what changes or holds, then measure the visible characteristics that matter to the requested look. Include framing and subject position, composition and depth, palette and lighting, textures and linework, poses and movement, graphics and typography, and the timing of cuts or transitions where present. Label measured values and estimates distinctly. Use contact sheets to work through the samples and keep temporary stills in `qa/`.
3. Watch the intervals between samples and check additional frames at cuts, pose changes, and fast graphics or camera moves. Listen to the soundtrack where available and log important narration beats, music cues, or Foley against picture events. The one-second sample coverage is the minimum; use finer frame timing for events that happen between samples.
4. Turn the observations into concrete production targets for the requested aspect ratio and shot plan. Apply the measured style through original scenes, graphics, characters, and motion. Compare representative live preview frames and key transitions against the study before handing the film over for review. Keep private references and extracted frames local. If any required video or portion is inaccessible, record the gap and tell the user before claiming the study or look match is complete.
5. Record which reference techniques the story uses, where each appears in the shot plan, and how it enters, holds, changes state, and clears. During review, check those events at the transition frames as well as the settled frame. Apply this to color and masks, camera movement, layout, typography, interaction feedback, artwork, and sound.

Before handing over any film style, watch character shots in motion. Check that one expression holds through body poses and camera moves unless a story event changes the character’s emotion. Check blinks separately; never cycle expressions on a fixed timer.

## Start a film

For complex Blender modeling, garments, simulation, baking or rendered effect layers, choose an available and capable local or authorized remote Blender backend and return optimized checked assets to VideoHub. If local hardware is insufficient, use the AI agent's own available authorized cloud/server execution environment when possible. Read [local or remote Blender execution](STUDIO_PRODUCTION_STANDARD.md#blender-local-or-remote-execution-all-styles) before scheduling work. No Blender installation is required for playing or rendering an already-baked code-built project.

Apply the [shot and asset detail standard](PRODUCTION_DETAIL.md) before building a location or hero prop. Put the [visual acceptance gate](PRODUCTION_DETAIL.md#visual-acceptance-gate) into the shot plan: map the spoken time, action, visual treatment, and reason for each cut before building. Apply it equally to a revised beat.

1. Run `hub_workspace` for the watched `films` folder. If MCP is unavailable, use `node Videohub-main/server/cli.js hub_workspace` from this repository. The VideoHub skill documents the CLI fallback for all `hub_*` tools.
2. Run `node scripts/new-film.mjs "<films folder>" <film-slug> <youtube|reels|shorts> [basic|vice-city|vice-city-pro|3d-film|wojak|wojak-pro|glass-edit|glass-edit-workflow|pixel-explain|explainer-pro]` from this repository. In the new film folder, run `npm ci`. Basic and Skin Basic share the cartoon library. [3D Film](3D_FILM.md) uses skinned people and shares the home geometry, named pose definitions, and audio workflow. [Wojak Basic](WOJAK.md) provides its own Canvas2D cast and location library. Both library tours use the YouTube landscape profile. In Windows PowerShell, `npm.cmd` works when the `npm.ps1` shim is blocked.
3. Set `title`, `durationInFrames`, and `fps` in `film.json` before the first preview. Use VideoHub to rename an existing film. For an explicit custom size, set `size` to an object with `width` and `height` in even pixels. Design camera framing for this format. For a second aspect ratio with its own framing, use a separate film folder.
4. Build the animation in `src/scene.js` and its imported modules. VideoHub and Remotion call the same `drawFrame(frame)` function. Derive poses, camera and effects from the supplied frame so seeking in either direction works. Load any assets before setting `window.READY` in VideoHub. With asynchronous assets in Remotion, use `delayRender` and `continueRender` and surface load errors with `cancelRender`.
5. Put the final mix at `public/audio/mix.wav`, the shared audio source for VideoHub playback and Remotion export. Keep the user's voice recording, timed script, and `words.json` in `voice/`. Use only user-supplied voice-over. Add `shots.json` for VideoHub's scene lane when the shot plan is established. The bridge source is a visual reference; its portrait-only R3F composition needs adaptation to share its scene and framing with this synchronous preview.

Use [the narration mixer](../templates/audio/narration_mix.py) to level a quiet recording, optionally blend a Foley stem, and measure the master. Give the spoken words priority and start with music off.

## Work in Studio

Double-click OPEN-STUDIO.cmd to start the local server and open Studio. The Transcribe tab lets you choose a local recording, edit the script and word timing, and export trimmed or leveled audio. Use the Film library to open a live build or a saved version, pause on a frame, draw a marker, optionally attach a reference image, and send the note. Close a note draft with × or Esc and reopen it from Drafts. Hide notes collapses the side panel. Hide marks beside the picture zoom hides saved note pins, drawings, and labels. Show marks restores them. The Cast & poses tab combines the controls with a single pose grid. In 3D sets & sound, play the locations, audition effects, and add a new reusable sound to the shared sounds/studio folder.

When a story needs a new asset or an improvement to an existing one, update the shared style source or the shared sound library and use it in the film. Keep that source outside individual film folders so it survives cleanup and is available for later projects. For a new set, register its key in the style catalog and add it to the Studio library preview. Give assets descriptive names and record the source, license, and required attribution for external material. Keep shot timing and script-specific files inside the film.

In **Styles**, **Main Styles** shows the workspace’s house looks. Open Glass Edit for the Daymark and Draftline motion studies and style guide. **Alternative Styles** plays the original Lemo-Opuscar demos inside Studio. Open a card for its local **Style guide** and shared **Skill instructions**, or use **Copy style prompt** to copy that style’s full prompt. **Save for film** records the catalog, style, and source revision in `alternative-style.json`. Use it as the production reference when designing that film’s visuals and shot logic. Check the selected demo’s asset terms before reusing its code or media. [Lemo-Opuscar license](https://github.com/lemomo-ai/lemo-opuscar/blob/main/LICENSE)

In live review, **Sounds → Analyze soundtrack with librosa** finds beats in the music stem when available, or in the film’s mix. Use **Previous beat** and **Next beat** to jump to detected beats. The Clip inspector uses librosa to step through an added music clip or snap the audible attack of an added effect to the playhead. The local install command is `node scripts/install-studio-libraries.mjs "<workspace>"`.

## Review a frame and fix it

1. Run `npm run preview` in the film folder to build `live/` and save its VideoHub settings. Call `hub_live({project})` to open it. The user can pause, step frame by frame, draw on the image and press **Send to agent**. Use `hub_wait` for notes or `hub_notes` for a copied VideoHub message.
2. Read the note's frame, time, picture and version. Use the reported frame when it belongs to the same version and frame rate. For a time-only note, convert seconds at that version's FPS and check a neighboring frame if the timestamp was rounded. For a direct chat message, use the attached screenshot and timestamp the same way. If multiple versions could match, identify the version from the image or ask when the ambiguity affects the fix.
3. Make the change in the shared scene or shot timeline. Run the [visual acceptance gate](PRODUCTION_DETAIL.md#visual-acceptance-gate) on the revised range. Rerun `npm run preview` so VideoHub reloads the updated code. For a precise export-side still, use `npm run still -- 372`, which writes `qa/frame-372.png`. Review the same frame and any affected range. Mark the note fixed with a short reply once the fix is visible in the rebuilt preview.

## Export and clean up

For Remotion films with `voice/words.json`, toggle **CC** in live review to control captions in the preview and future exports. CC starts off for new films. The captions use short timed phrases inside the image. Existing exported files keep the caption setting used when they were rendered.

When the user asks for the MP4, use **Render → Full film** or queue `hub_render({project, mode:"full"})`. The starter's `render.js` calls Remotion from the VideoHub queue. VideoHub adds the current film mix and saves a versioned MP4 in the film folder and in its outputs library. Track the job with `hub_job`. Frame fixes can be reviewed live. Partial renders require a separate chunked project.

| Inside each film | Contents |
|---|---|
| `src/`, `film.json`, `public/`, `voice/` | Source, settings, assets and narration |
| `REFERENCE_ANALYSIS.md`, `alternative-style.json` | Reference measurements and the selected Alternative Style, when applicable |
| `.videohub/` | Notes, annotated pictures and versions |
| `film_vN.mp4` | Versioned exports registered by VideoHub |
| `live/` | Rebuildable preview from `npm run preview` |
| `qa/`, `tmp/remotion/`, `render/` | Stills, temporary Remotion bundles and other intermediate output |
| `node_modules/` | Dependencies restorable with `npm ci` |

Use **Files → Finish film** to review cleanup and preserve the source, review history and newest master. Keep archived exports if further revisions are likely. VideoHub may hard-link final renders into its separate `outputs/` folder. When removing a whole film, account for those output links and any archived copies as well.

**Mixed Main Styles.** For 3D Film, Wojak Pro, or Vice City Pro combined with Explainer Pro, the [hybrid rules](HYBRID_EXPLAINER_PRO.md) govern staging, in-world graphics, insert pacing, and review.

Use the [camera and edit direction](CAMERA_AND_EDIT_DIRECTION.md) when mapping shots and reviewing live transitions in any style.

## Vertical Fit

**Vertical Fit** is a 1080×1920 (9:16) delivery of an already authored 16:9 landscape film. Scale the whole finished landscape frame to the full width, center it vertically, and paint solid black above and below. Keep the original camera, source framing, graphics, timing, and audio. This is different from a native portrait reframe: never fill, crop, zoom, or stretch the landscape image.

Keep the original YouTube film. Use `node scripts/new-vertical-fit.mjs "<landscape-project>" "<new-sibling-project>"` to create a separate **Vertical Fit** film that plays from code. The new project uses the named `vertical-fit` profile, preserves the 16:9 source internally through the standard live/render scene, and uses the original audio. Review the bars, full scene edges, and final card in VideoHub before any requested export.



## Short-form pacing and spoken CTA gate

- In Reels and Shorts, never hold one explanatory setup, angle, diagram or product card unchanged for more than **5 seconds**. Treat adjacent shots with the same composition as one hold. Caption changes, recolors, looping particles and idle zooms do not reset it. Before the limit, reveal a new mechanism, meaningful physical state, consequence, or a materially different motivated angle or location. Use the spoken beat or prop contact to motivate the cut; do not wait five seconds as a default or rush the payoff.
- During feature narration, use relevant original action, a prop or an in-scene demonstration. For Arc LockIn, keep the official banner completely off-screen until the spoken **“Download the app at arclockin.com”** line begins. Remove it when that call to action ends, never hold it over the next topic, and never exceed five seconds. Suppress the redundant captions on the banner; the banner itself carries the download text.
- Before handing off any new or revised short, audit **effective** hold durations across the full timeline, not just the number of scene entries. Step the frames immediately before and after both CTA boundaries and watch all the corrected cuts with the voice playing.


Across all video styles, never put book-style chapter or section overlays on screen: no chapter titles, running headers or footers, scene numbers, decorative divider lines, or extra taglines that restate the narration. Let the visual action and timed captions carry the story. Keep functional UI and diagram labels, real prop text, and requested hooks or CTAs only when they serve the spoken beat. Internal scene names for editing may stay in VideoHub; never draw them into the film.

## Anyways Arc promo (opt-in)
If the owner asks for “Anyways Arc promo”, append the original 6.07s recorded outro exactly once after the existing film, using native Arc word-synced speech bubble until 3.36s, then the official banner until the end. Keep the existing scene and style; suppress duplicate visible CC only during this outro; retain transcript. Read the complete fixed-preset rule in `references/ARC_LOCKIN_ASSETS.md`. No generic script rewrite or new voice.


**Crew Skills owner CTA (2026-12-26):** Always use one top glass prompt-panel promotion, reading exactly **If you want to make videos like this, comment “CREW”**. Split into the smaller lead-in on top and prominent bold action below; never add the previous 100+ skills benefit, a second CTA, an end-card or an appended scene. Use the actual footage/story and original source sound; remove only explicitly unrelated sponsor advertisements (including their spoken pitch, ad-only visuals, captions, and destination link), preserve the story, required disclosures and creator attribution. Use the full retained clip in the right program view, with the synchronized sketch companion on the left (for landscape sources, a larger lower-right panel and smaller staggered upper-left sketch maintain the native aspect without cropping). Keep both visible throughout the source, including first and last frames.

## Earned aura sound cues (opt-in)
For earned character reveals, use deliberately timed sound and silence. Use only user-supplied, authorized audio or original sound, duck beneath dialogue and never automatically add a soundtrack. Keep local source audio private.

## Pop-up presenter in Explainer Pro and Diagram Motion
Use the opt-in [Pop-up explainer presenter](EXPLAINER_PRESENTER.md) composition for requested host/narrator cutouts. When specified as Arc 3D, use the original Classic hood-up blue camo with sport glasses, rendered over the existing scene, not instead of it.
