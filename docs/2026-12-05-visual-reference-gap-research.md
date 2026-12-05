# Visual Reference Gap Research — 2026-12-05

Status: research note. This is not an OpenSpec artifact and does not change the backlog. It records the gap between the current prototype screen and `docs/map-ref-1.jpg`, lists candidate improvements, and recommends when to schedule them.

## Why this note

TD-113 added the river, waterfall, and stone bridge, but the gameplay screen still reads much flatter and emptier than the reference. The question was how to bring the rendered view closer to the reference, which of those improvements are missing from the backlog, and whether they should be started now.

No new backlog items have been added. The only backlog edits currently in the working tree are the TD-113 completion updates (status, focus, milestone count).

## Current baseline

- TD-108 built the island terrain shell: flat meadow top, two-band cliff skirt, ground patches, low terraces, and instanced perimeter rocks.
- TD-113 added a recessed river channel, bank walls, foam, an animated waterfall, and a stone bridge at the route crossing.
- The road, four pads, spawn, and goal are readable.
- Visual style is deliberately placeholder-level: flat colors, simple geometry, no textures, no character props.

Observed gaps at the gameplay camera:

- The island sits in a dark empty background; the reference fills the frame with terrain and forest.
- Lighting is nearly flat: no contact shadows or ambient occlusion, so geometry lacks depth.
- The palette is narrow: one dominant green and one road tone; the reference uses many greens, stone, sand, wood, and blue accents.
- The meadow is mostly empty grass; the reference is dense with trees, rocks, grass, and settlement props.
- Terrain relief is shallow; the reference has terraces, a deeper gorge, and a raised castle platform.
- The road is a smooth ribbon; the reference has irregular light-stone edging, wear, and stones.
- The bridge is a simple deck; the reference has a stone arch with visible blocks and shadow.
- The waterfall is small and reads as a thin strip; the reference uses a broad, foamy fall.
- There is no castle gate, camp, forest wall, banners, torches, or ruins.

## Reference targets

From `docs/MAP-REFERENCE.md` and the reference image:

- Three-quarter top-down framing, horizon outside the frame, no visible sky.
- Sunlit yellow-green meadow, warm sand road, turquoise river, gray stone, deep pine forest, royal-blue banners with gold accents.
- Meadow terraces, cliff faces, river gorge, waterfall, castle terrace at +2.
- Dense forest and camp dressing around the play area.
- Castle gate with stairs, banners, and torches at the route destination.
- Continuous road with irregular light-stone edging.
- Bridge deck and gate stairs as the only road surface changes.
- Hand-painted, stylized fantasy look rather than flat low-poly primitives.

## Gap matrix

| Area | Current | Reference | Visual impact | Effort | Covered by |
| --- | --- | --- | --- | --- | --- |
| Framing and backdrop | Island on dark void, empty margins | Terrain and forest fill the frame | High | Low–medium | Not covered |
| Lighting and depth | Flat ambient/directional light | Soft sun, shadows, AO, warm/cool contrast | High | Medium | Partly TD-505/TD-606 |
| Palette and surface variation | Few flat colors | Many greens, stone, sand, wood, accents | High | Low–medium | Partly TD-111/TD-606 |
| Forest and vegetation | None | Dense pine forest, bushes, grass | High | Medium | TD-115, TD-404 |
| Castle gate | None | Gate, stairs, banners, torches | High | Medium | TD-114 |
| Camp and props | None | Tents, fences, cart, lamps, ruins | High | Medium | TD-115, TD-404 |
| Terrain relief | Flat top, shallow channel | Terraces, deeper gorge, raised castle | Medium–high | High | TD-402, TD-404, TD-606 |
| Road and pads | Smooth ribbon, plain discs | Irregular edges, wear, stone/wood bases | Medium | Low–medium | Not covered |
| Water and bridge detail | Simple channel, box deck | Foam, flow, mist, stone arch, moss | Medium | Low–medium | Partly TD-113/TD-402 |
| Post-processing | None | Painterly depth and atmosphere | Medium | Medium | Not covered |
| Asset quality | Procedural placeholders | Hand-painted models and textures | High | High | TD-606, TD-608 |

## Candidate improvements not in the backlog

These are proposals only. Suggested IDs follow the current milestone numbering; they are not scheduled or added yet.

### TD-116 — Frame, backdrop, and composition pass

- **Priority:** P1 · **Depends on:** TD-108, TD-113
- **Scope:** Fill the gameplay frame with terrain and forest instead of the dark void; add a distant tree/terrain backdrop or fog; tighten camera framing; add foreground rocks or trees at the screen edges.
- **Done when:** the gameplay camera no longer shows an isolated island on a flat background; the frame reads as a continuous landscape; road, pads, spawn, and goal stay readable; no performance regression.

### TD-117 — Lighting, shadow, and palette pass

- **Priority:** P1 · **Depends on:** TD-108, TD-113, TD-115
- **Scope:** Add soft directional shadows, ambient occlusion or contact shadows, warm key light with cool fill, wider grass/stone/sand variation, and vertex-color or material variation. Keep the shared palette as the source of colors.
- **Done when:** objects sit on the ground with visible contact shadows; the scene has warm/cool depth; the palette matches the reference vocabulary; no frame-rate regression.

### TD-118 — Road, pad, and surface detailing

- **Priority:** P2 · **Depends on:** TD-101, TD-114, TD-115
- **Scope:** Give the road irregular light-stone edges, stones, wear, and subtle color bands. Turn plain pad discs into stone or wood platform bases. Keep the route and pad contracts unchanged.
- **Done when:** the road reads as a worn built path rather than a smooth ribbon; pads read as prepared tower sites; gameplay readability is preserved.

### TD-119 — Water and bridge detail pass

- **Priority:** P2 · **Depends on:** TD-113
- **Scope:** Add visible flow and foam, rocks in the river, mist at the waterfall, a deeper gorge, and a stone arch with blocks and moss. Keep water visual-only.
- **Done when:** the river reads as moving water in a gorge; the bridge reads as a stone structure; the waterfall is clearly visible at the gameplay camera.

### TD-616 — Post-processing and art-direction decision

- **Priority:** P2 · **Depends on:** TD-606, TD-608
- **Scope:** Decide the final look: stylized low-poly versus hand-painted textures. If approved, add one post-processing layer (SSAO, bloom, vignette, color grading) and a performance budget. Any new dependency needs separate approval.
- **Done when:** the art direction is documented; the chosen post-processing improves depth without hiding gameplay; the target frame rate is preserved.

## Already covered, no new item needed

- Forest ring and pine variants: TD-115 and TD-404.
- Castle gate, stairs, banners, torches: TD-114.
- Camp props, fences, cart, ruins: TD-115 and TD-404.
- Terrain terraces, deeper gorge, castle terrace: TD-402 and TD-404; final polish in TD-606.
- Night lighting and local lights: TD-505 and TD-503.
- Combat effects and animation: TD-602 and TD-603.
- GLB assets and hand-painted models: TD-608 and TD-606.

## Scheduling recommendation

Do not start the new polish items before the current visual sequence is finished.

1. **Now:** finish TD-114 (castle gate) and TD-115 (forest/camp props). These are already the largest missing pieces of the reference and are the next items in the backlog.
2. **Use the reference rules inside TD-114 and TD-115:** fill the frame with forest, vary the palette, add contact shadows where cheap, and frame the gate as the visual destination. This avoids a separate rework.
3. **Then finish the P0 core MVP:** TD-102 through TD-107. Gameplay is still unproven, and visual polish is cheaper once the final camera, map scale, and entity sizes exist.
4. **After the MVP:** take TD-116 and TD-117 as one focused visual-target pass. They multiply the value of TD-114/TD-115 and are the cheapest way to look closer to the reference.
5. **Later:** fold TD-118 and TD-119 into TD-402/TD-404/TD-606 where possible. Take TD-616 only after the asset pipeline decision, because post-processing and textures depend on the final art direction.

Short answer: not now. Finish TD-114 and TD-115, then the P0 MVP, then the composition/lighting pass. Add the remaining polish as a deliberate post-MVP visual milestone rather than interrupting gameplay work.
