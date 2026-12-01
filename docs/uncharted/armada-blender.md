# Armada: Blender spacecraft pipeline (flagship + interceptor, pending owner approval)

Status: first two hero ships built and integrated locally. The remaining 18 ships are NOT rebuilt until the owner approves these two visually.

## Sources (editable, outside the shipped bundle)
- `work/blender/armada_flagship_hero.blend`, `work/blender/armada_interceptor_hero.blend` (native Blender 5.2 projects).
- `work/blender/scripts/` regenerates both ships procedurally: `armada_kit.py` (hard-surface kit), `armada_materials.py` (PBR), `flagship_ring.py`, `flagship_hull.py`, `flagship_hull2.py`, `interceptor.py`, `build_flagship.py`, `export_pipeline.py` (UV atlas, bake, Draco GLB), `render_job.py` (background Cycles renders).
- Pre-work checkpoint (read-only, complete incl. uncommitted files): `work/checkpoints/pre-blender-20261120-114036/`.

## Orientation (verified by exporting marker geometry)
Blender -Y exports to Three +Z; Blender +Z to +Y (up).
- Flagship: ring end = Blender -Y = Three +Z, engines Blender +Y = Three -Z. `armada.js` already aims the flagship's +Z at the camera with `lookAt(camera, ship)`, so the ring faces the viewer in the final formation with no extra rotation.
- Interceptor: nose Blender +Y = Three -Z, engines Three +Z, matching the existing small-hull convention.

## Detail levels
| Tier | Use | Loaded |
| --- | --- | --- |
| lod0 | fleet view (replaces procedural hull, same slots, same picking mesh) | lazily once the Armada approaches (progress > 0.04) |
| lod1 | inspector on low-power / coarse-pointer devices | on selection |
| lod2 | inspector, full detail | on selection |

All tiers are Draco-compressed GLBs with one shared atlas material (baseColor, packed occlusion/roughness/metalness, emissive) plus a glass material. Decoder files are in `public/draco/` (copied from the installed three package).

## What is geometry, texture, or lighting
- Geometry: ring tiers, spokes, hull plating with seams and stepped layers, booms, truss pylons, hangars, turrets, radiators, nozzles; interceptor fuselage, canopy frame, wing panels, spars, cannons, nacelles.
- Texture (baked from procedural PBR): plate colour variation, edge wear, roughness variation, ambient occlusion, emissive window and light maps. No flat image planes or billboards.
- Lighting: Blender previews use a warm key, cool rim and softbox strips; the web inspector uses a hemisphere light, three directional lights and a PMREM environment.

## Integration points (all additive; procedural hulls remain as fallback)
- `src/scene/hiddenJourney/armadaModels.js` (new): loader, cache, per-instance material clones.
- `shipInspector.js`: shows the procedural hull immediately, swaps in the GLB on load, relaxes minimum zoom for close inspection, adds a status line.
- `armada.js`: `upgrade()` attaches fleet-tier models to existing ship objects and hides the procedural hull with a non-rendering raycastable material.
