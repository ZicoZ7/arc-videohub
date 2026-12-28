# Arc 3D — reference-built branded wardrobe

Private reusable asset family. Existing 2D Arc mascot and original animation styles are not changed.

## Use

```js
import { createArcAssetActor, arc3dCast, arc3dClips } from './arc-3d/actor.mjs';
const arc = await createArcAssetActor(THREE, 'suit'); // or 'tracksuit'
scene.add(arc.root);
arc.pose({clip:'@arc-wave', seconds:1.1});
arc.pose({}); // returns to the exact reference/rest position
```

The source image is NOT a plane/billboard. Each actor is a genuinely volumetric Three.js skinned mesh, with 12 contoured and closed components and a 17-bone hierarchy (hips, spine, chest, neck/head, bilateral shoulder/elbow/wrist and hip/knee/foot). Height is 1.80 m and rest soles are ~1.12 mm above the chosen origin. A tiny skinned backface hull supplies the drawn ink contour. The existing Arc face is the supplied reference's original expression, not a substitute facial identity. Gesture clips and arbitrary named joint rotations are available; the precise drawn face is kept fixed in this first asset pass (no new invented expressions).

Both outfits have separate reference-baked 2048×2048 texture atlases embedded in data.mjs. The source print of the red tie, back logo on suit, and front/back camo tracksuit panels and white bands is preserved directly from the supplied turnaround artwork. Neutral side blending eliminates red background, double-printed branding and side-view duplicate eyes. The logo artwork additionally supplied was used as the visual brand reference; the authentic garment print already in the supplied front/back art was not re-typeset.

Original front/side/back source SHA-256:
- suit: 17c20065c302a49faf9d3ab39d03e829b98a7d72f5bcf36aa97dcc219d7cd9d2
- tracksuit: db7dc233e63e4243d02c7d594cf9de782e8b6bcca837aea092b2030c051f4f22

The source turnarounds remain outside this repo. Proprietary reference and derived art are owner-private; do not ship in a public build without separate explicit authorization. The baker accepts the owner's supplied three source images in a folder with suit.jpg / tracksuit.jpg / logo.jpg and a destination folder. Python supports NumPy, Pillow, SciPy; Blender is not needed on the owner's PC.

## Verification

Both actors rendered at front, three-quarter, side, rear and a fully framed raised-hand wave in a real headless Chromium/WebGL frame. Actual world-space depth ~0.353 m suit / .358 m tracksuit. Suit mesh 56,379 vertices, tracksuit 54,594; every skinned coordinate finite, max sum-of-weights error 2.98e-8, no browser errors. Actual preview QA contact sheet is stored separately in the user's private local asset directory.

## Limits

This is a reference-driven illustrated 3D mascot model, not an exact industrial clothing CAD reconstruction. Unseen intermediate views and depth are modeled from visible silhouettes; seams, buttons, shoe and garment fold art are baked from the original illustration, rather than individual cloth simulation, fully modeled finger joints or reconstructed fabric sewing patterns. This does not claim full photograph/garment fidelity in extreme poses. Pose-specific contact/cloth checks remain necessary when authoring active workout motion. Arc's head style and apparel markings are held fixed; only the optional 3D family is added.

