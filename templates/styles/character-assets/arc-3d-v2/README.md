# Arc mascot 3D V2 — native articulated clothing

This is an **optional, private** asset family. Unlike the retired reference-projected experiment, it uses genuine skinned geometry with one native hand per wrist and independent local apparel markings. The supplied Arc 2D mascot, existing styles, and projected V1 source remain untouched.

## Runtime

- `suit.glb`: use the Quaternius source rig adapter (65 original named joints).
- `tracksuit.glb`: same rig and head identity.
- Both use original skinned Quaternius hands and fingers, with the original human head/body geometry removed. The new mascot head is a modeled 3D beveled hexagon with physical oval eye/sclera/pupil and mouth geometry. Its white/lavender color and ink outline are authored onto the actual surfaces; not a screenshot plane.
- The Studio Arc-only pose adapter supplies relaxed stance, present and wave. Exact neutral reset remains available; use the genuine native joint names for bespoke animation. `Porcelain white` and `Ink` use non-tone-mapped materials in the Studio so the white mascot face stays bright.

## Clothing and source

- Black suit: authentic MIT Rocketbox **Business_Male_03** tailored garment topology, base fabric/crease/lapel/buttons/shirt/shoe atlas, physically retargeted onto Quaternius's original rest-joints via joint correspondence and weighted bind-space fitting; donor human head and hands removed. Recolored donor tie crimson, real cuffs/watch, localized source logo decal on tie and back (only actual bounded logo images, no full-body projection).
- Tracksuit: genuinely modeled separate fitted jacket, puffed sleeves, white sewn panels/bands, actual cuffs, zip, drawcords, trousers and stripe surfaces; navy irregular fabric swatch texture, separate sneaker soles/upper/trim/laces. Logos use bounded original artwork crops only; no human body or clothing figure image texture. The garment has native physically skinned geometry and smooth topology; it is not simulated cloth sewn from an industrial pattern.
- Quaternius Universal Base Characters Standard is CC0, source attribution and license in `../quaternius/`. Rocketbox garment is MIT, Microsoft copyright (c) 2020; exact existing upstream credits and license are in `../../3d-film-pro/assets/CREDITS.md` and `LICENSE-ROCKETBOX.md`. These notices must accompany any redistribution, but derived assets also contain **private owner-supplied proprietary Arc branding** and must not be published without express approval.

Model source reference files are kept in the user's private local reference directory, not distributed here. `extract-donor.cjs` extracts existing licensed source geometry, texture and skinning into that reference directory. Then `build.py` generates native self-contained GLBs referencing the exact Quaternius skeleton and source-authored private logo croppings:

```
node extract-donor.cjs "<private Arc reference folder>"
python build.py ../quaternius/male.glb "<private Arc reference folder>" .
```

The reference directory must contain the user's exact suit.jpg, tracksuit.jpg, logo.jpg; the extractor produces the donor geometry and material in its `v2-qa` subdirectory. Python requires NumPy, Pillow, SciPy. This process does not require Blender on the user's PC. Actual original source SHA, per-file outputs, parts/vertices/triangles/hashes are recorded in `metadata.json` and GLB extras.

## Final verification

Actual WebGL front, three-quarter, left side, back, one-arm wave and one-arm presentation rendered for each model. Browser QA confirmed exactly two skinned native hand meshes and 65 original bones per actor; all vertex positions finite; maximal skin-weight normalization error 4.47e-8. Neutral soles are within 0.4 mm of target ground using the actual Studio stance adapter. Suit: 21 component meshes, 22,716 vertices/41,500 triangles. Tracksuit: 74 component meshes, 71,463 vertices/134,466 triangles. Visual QA shows no second hand textured into the garment or profile; actual physical sleeve deformation follows original limb weights. The final private contact sheet and separate preview frames are in the reference folder's `v2-qa` directory.

This is a reusable **stylized 3D interpretation**, not identical commercial sewing patterns or perfect reconstruction of unseen reference surfaces. Suit folds and textures are genuine licensed donor material; tracksuit topology and camo/trim geometry are newly modeled, with original reference print. Check any new extreme motion and contacts before production. No whole image projection or fabricated source attribution.

