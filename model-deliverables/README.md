# Separate spacecraft reconstructions

Two separately modeled approximations of the user-provided spacecraft pictures.
The first is an olive twin-hull capital ship; the second is a gray twin-engine
fighter. These are modeled from visual inspection, not recovered source/game
assets or exact photogrammetric reproductions. Hidden sides and undersides are
inferred. Surface finishes use PBR material colors; the photographs' weathering,
logos, labels and texture artwork have not been reproduced.

Each folder includes:

- `.glb`: standalone glTF 2.0 binary, with geometry and materials, no external files.
- `.blend`: editable Blender 4.3 source with preview camera and lights.
- `preview.png`, `rear-preview.png`: rendered front and rear views.
- `browser-preview.png`: the actual exported GLB loaded with Three.js.
- `validation.json`: Khronos glTF Validator output (zero errors and warnings).

| Model | GLB size | Triangles | Materials |
|---|---:|---:|---:|
| 01-twin-hull-capital-ship | 3.17 MB | 47,636 | 10 |
| 02-twin-engine-fighter | 0.97 MB | 14,688 | 8 |

Both GLBs were loaded successfully with Three.js GLTFLoader in Chromium without
console errors. Validator informational messages concern unused texture coordinates;
these models use material colors rather than texture maps.

The exported models use Y-up, with the nose facing +Z. Scale is arbitrary, not
physical spacecraft dimensions. Recenter/normalize using a bounding box at import.
A scene that expects a -Z-facing ship should rotate the model 180 degrees about Y.
Geometry is consolidated into one mesh with material groups to limit draw calls.
It contains separate armor surfaces; these are visual assets, not watertight
manufacturing meshes. There is no rig or built-in flight animation.

To regenerate with Blender 4.3:

```sh
blender -b -t 6 --python build.py
```

By default, this writes to `generated/` beside the script. Set `SPACECRAFT_OUTPUT`
to choose another output directory. Use the source script to edit individual parts,
or edit mesh islands/material groups in the supplied Blender files.

These files are delivered on a separate branch for review. The portfolio's
spacecraft, background and flight paths have not been changed by this delivery.
