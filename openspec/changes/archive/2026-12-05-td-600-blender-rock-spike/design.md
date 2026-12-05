# Design

## Context

The lab currently renders every registered visual key on a 24-unit grid using the procedural registry. `prop.rock` is an icosahedron with a flat stone material, a 1.2 footprint ring, and height around 1.5. TD-600 adds one Blender-authored boulder to that grid so the pipeline and the visual result can be compared before TD-608.

## Goals / Non-Goals

**Goals:**

- One low-poly boulder authored in Blender through MCP and exported as GLB.
- A dev-only lab comparison next to the procedural `prop.rock`, at the same grid scale and footprint ring.
- Visible metrics: triangle counts, object sizes, and GLB load time.
- A dated research report and a living asset guide with exact steps, timings, observations, and a TD-608 recommendation.
- Full disposal of the loaded GLB.

**Non-Goals:**

- Game registry or game-scene integration; fallback logic is TD-608.
- New dependencies, textures, rigging, animation, or a second visual key.
- Shipping the GLB or the lab in `dist`.
- Changing map data, gameplay, or the visual kit contracts.
- A production asset pipeline decision; this item only informs it.

## Decisions

### Boulder model and export

Create a single icosphere-based boulder in Blender. Scale it to radius 1.1 in X/Y and 1.35 in Z, rotate it slightly around Z for an irregular read, apply the transforms, and move the mesh so its base sits at `z = 0` with the origin at the base center. Use flat shading and one Principled material with Stone `#8A7A66`, roughness 1, metallic 0. No textures or UV work.

Export only the selected rock to `src/render/visuals/research/rock_lowpoly.glb` with GLB format, Y-up conversion, and transforms applied. Record the exporter settings and the final vertex/triangle count and file size.

### Variant assets and source retention

Treat the base rock as immutable. Create variant A from a duplicate of the base, apply subdivision, a clouds displacement, and decimation, then normalize its bounds back to the base size. Export it as a separate `rock_organic.glb`; never overwrite the base GLB.

Save the Blender scene as `rock_variants_source.blend` with both base and A objects. This is the intermediate source for a later C-stage moss/weathering pass: duplicate A, add vertex colors or a second material, and export a third GLB without touching the earlier variants.

### Lab comparison

`lab.ts` keeps the existing registry layout and stores the `prop.rock` grid position. After the registry renders, it imports the GLB URLs with Vite's `?url` handling and loads them with `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js` — already part of the installed `three` package.

The base GLB is placed one grid row in front of the procedural rock (same X, Z + spacing) with a cyan ring. Variant A is placed six units left in the same row with a magenta ring. The procedural rock keeps its gold ring. A heading and a small table are added to `#lab-info`:

- Source: Three.js procedural / Blender base / Blender A organic.
- Triangles.
- Size (X × Y × Z).
- Load: synchronous / milliseconds.

Each row starts with a loading state and is updated when its GLB resolves. A failure shows in that row and keeps the lab usable.

### Lab-only asset boundary

The GLBs are imported only by `lab.ts`. `lab.html` is not a production build input, so neither the lab module nor the imported GLBs are emitted in `dist`. The game composition (`src/main.ts`) and the starter registry stay untouched.

### Disposal and teardown

Each loaded GLB scene is traversed on teardown to dispose geometries, materials, and any material textures. The ring geometry/material and DOM table are released with the existing lab disposal path. The asynchronous callbacks check whether the lab is still alive before adding objects.

### Measurements

The Blender script prints its own in-Blender elapsed time around modeling and export. The lab measures GLB load time from `performance.now()`. The report records both, plus triangle counts, vertex counts, GLB byte size, export settings, and visual differences against the procedural rock.

### Asset rationale

Using the same icosahedron base as the procedural rock keeps the comparison about the pipeline rather than modeling style. The note records where Blender would add value on a more complex asset, which is what TD-608 must prove.

## Risks / Trade-offs

- **GLTFLoader import or type resolution** → it ships with the installed `three` package and `@types/three`; run typecheck before the lab check.
- **The GLB is accidentally emitted in the production build** → the lab is not a build entry and the asset is imported only there; verify `dist` after the build.
- **Blender addon protocol is 17 while the server expects 18** → code execution and GLB export still work; note the warning in the research document and do not update the addon during this spike.
- **The loaded GLB scale or pivot differs** → normalize the base with `Box3` and compare inside the 1.2 footprint ring; record any mismatch.
- **Async load happens after HMR disposal** → guard the callback with a disposed flag.
- **A missing GLB breaks the lab** → show an error row and keep the registry visuals usable.

## Migration Plan

No data migration. Remove the lab comparison block, the research asset, and the note to roll back.

## Open Questions

None.
