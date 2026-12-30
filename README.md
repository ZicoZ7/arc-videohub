# arc VideoHub

arc VideoHub is a local-first studio for building, previewing and reviewing videos made with code.

## Download the app

Open **Releases** and download the arc VideoHub installer listed under **Assets**. The automatic GitHub **Source code (zip)** is for developers, not the Windows installer. Close Studio before upgrading. Follow the checksums and platform status in the release notes.

- **Windows x64:** [Download the stable release](https://github.com/ZicoZ7/arc-videohub/releases/latest).
- **Ubuntu 24.04 x64:** [Download the `.deb` preview or read the install steps](https://github.com/ZicoZ7/arc-videohub/releases/latest). Other Linux distributions aren’t verified.
- **macOS:** [Download the Apple silicon or Intel preview](https://github.com/ZicoZ7/arc-videohub/releases/latest). It is not notarized and macOS may block it. [Source setup](#set-up-from-source-with-an-ai-coding-agent) is a separate fallback.

## Set up from source with an AI coding agent

If you’d rather run VideoHub from source, paste this into Codex, Claude Code, or another coding agent that can run commands on your computer. The GitHub **Source code (zip)** is a source archive, not a desktop installer.

```text
Set up arc VideoHub from https://github.com/ZicoZ7/arc-videohub on this computer. Use an empty folder for a clone, or use the copy I already downloaded. Detect my OS and architecture. Read README.md, CONTRIBUTING.md, and Videohub-main/docs/PLATFORMS.md before running commands.

Follow the documented source setup. Check Node.js, FFmpeg/FFprobe, and a supported native browser. Ask me before installing system packages, using admin access, or changing global settings. Keep security protections enabled and leave my existing projects and agent settings alone.

Start VideoHub locally and verify that the address it prints opens. Check whether transcription, live preview, and export are ready, and tell me what’s missing rather than calling an untested feature ready.

For video work, read SKILL.md and STYLE-DOCS.json, then follow the shared production guides and all the guides for the style I choose. Use the full guides for camera, motion, lighting, and editing. Review the live preview with me before rendering.
```

## Screenshots

**Films.** Browse your local project library, live previews, and final videos.

![arc VideoHub Films library](docs/screenshots/films.png)

**Production.** Visual batch management with playable references and optional Codex notes.

![arc VideoHub Production board](docs/screenshots/production.png)

**Animation Studio.** Transcribe recordings and edit word-by-word timing.

![arc VideoHub Animation Studio](docs/screenshots/animation-studio.png)

**2D & 3D Assets.** Explore the illustrated and rigged character library. Roblox 3D Pro · Aura adds two independently sculpted characters, expressions and motion studies. See the [Aura VFX guide](references/ROBLOX_AURA_VFX.md).

![arc VideoHub character assets](docs/screenshots/character-assets.png)

**Film editor.** Review live previews, annotations, waveforms and the multitrack timeline.

![arc VideoHub film editor](docs/screenshots/film-review.png)

**Main Styles.** Browse built-in animation styles, including Oyasu Club and Gym Explainer.

![arc VideoHub Main Styles](docs/screenshots/main-styles.png)

**3D sets & sound.** Preview locations and lighting, and browse sound effects.

![arc VideoHub 3D sets and sound](docs/screenshots/3d-sets-and-sound.png)

**Skills.** Browse local AI agent guides and supporting files.

![arc VideoHub Skills library](docs/screenshots/skills.png)

**Renders.** Manage the render queue, speed settings and history.

![arc VideoHub Renders](docs/screenshots/renders.png)

## Production

Organize reference videos into visual local batches, add optional style notes, speak directly to your coding agent, and collect rendered films automatically in the matching item. Use the reviewed Production Trash to restore or remove entries safely. See [Production workflow](Videohub-main/docs/PRODUCTION.md).

## Styles

**Main Styles.** Includes 20 built-in style lanes, including Roblox-inspired Basic and Pro, Oyasu Club, Skin Basic, Explainer Pro, 3D Film Pro, PS2, Paper Systems, Gym Explainer (3D Basic and Pro), and the optional arc LockIn Assets library. Anatomical models, reusable 2D and 3D characters, fitted wardrobes, optional animated presenters, Crew Skills and synthetic health/fitness/UI previews are supplied locally with credits. Cleanup offers an explicit verified archive review; it never automatically deletes source files.


<details>
<summary>See the optional Alternative Styles catalog</summary>

The optional catalog is installed separately. Its guides and preview imagery remain subject to the original publishers' terms; the catalog is not bundled with this repository.

See the catalog in Animation Studio when it has been installed.

</details>

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests, and pull requests. The hub listens on your own computer and does not publish footage or projects.

## Licenses

The VideoHub application code retains its [MIT license](LICENSE). Do not assume that every bundled asset is MIT; see [notices](THIRD-PARTY-NOTICES.md). Official promotional graphics are distributed separately.
