# Map Reference Analysis

Status: visual reference for the first playable map slice, implemented by backlog items TD-108–TD-115. This is **not** the canonical layout.

## Canon reminder

The project layout is defined in [`PROJECT.md`](PROJECT.md) and [`BACKLOG.md`](BACKLOG.md): **two roads** leave the dark forest, each crosses the river on its own bridge, and both converge at **one castle gate**. The reference fragment below shows **one lane's final approach** — a bridge, a winding road, and the gate. It is the tile to mirror for the second lane, not a replacement for the two-road layout.

## Primary reference — `docs/map-ref-1.jpg`

1672×941 px (16:9), hand-painted isometric-style meadow. The castle gate sits at the upper right, a stone arch bridge crosses the river at the lower right, and one road connects them through a broad S-curve. The fragment already shows the complete visual vocabulary we need: cliffs, river, waterfall, forest, five tower pads, four tower types, and settlement props.

### Camera

- Three-quarter top-down view, no visible sky; the horizon is outside the frame.
- Pitch roughly **55–60° above the horizontal**; roof tops and ground planes dominate.
- Mild perspective, close to orthographic; distant objects barely shrink.
- Azimuth roughly **20–30°**, so the road and gate read diagonally.
- Sun from the **upper left**, soft warm ambient light, long shadows to the lower right.
- Recommended gameplay camera for the 80×45 slice: orthographic frustum about **48 units tall**, target at the slice center, camera height ~65–80 units with a ~55° pitch. A perspective FOV of ~30–35° at ~90 units is an acceptable alternative.

### Land shape and scale

- One meadow terrace framed by forest, with a river gorge on the right and lower edge and a raised castle terrace at the top right.
- Cliff faces drop from the meadow to the river; the castle stands on a higher stone platform reached by stairs.
- Suggested world scale for the slice: **80×45 units**, road width **4**, pad diameter **5**, tower footprint **6–8**, bridge length **14**, river width **5–7**, tree height **5–9**, castle gate frontage **20**.
- Elevation: meadow at 0, castle terrace at +2, river surface at −3. Keep the play surface flat for the MVP; the terraces are visual.

### Road direction

- One continuous lane from the lower-right map edge, across the stone bridge, through the meadow, and up the stairs to the castle gate.
- Three broad bends: the bridge approach, the loop around the central pad, and the upper bend before the gate. Curvature is continuous; there are no sharp corners.
- Constant width with irregular light-stone edging; the bridge deck and gate stairs are the only surface changes.
- World-space sketch (x, z), spawn → goal:

```
(80, 40) edge
(70, 39)
(66, 38)  bridge east end
(59, 35)  bridge center
(53, 32)  bridge west end
(45, 32)
(35, 32)
(30, 30)
(31, 27)  loop around the central pad
(38, 25)
(45, 25)
(50, 23)
(52, 21)  upper bend
(52, 18)
(58, 17)
(66, 15)
(72, 12)  castle gate
```

- For the two-lane map: mirror this approach for the second lane, give each lane its own bridge, and route both final waypoints to the single gate. Do not duplicate the castle.

### Pads

Five circular pads in the reference: dirt disc with a raised ring of light stones, diameter slightly larger than the road width.

| Pad | World position (approx.) | Placement |
| --- | --- | --- |
| P1 | (24, 21) | Left meadow, outside the upper bend |
| P2 | (44, 15) | Top center, near the catapult and the upper road |
| P3 | (56, 20) | Inside the upper-right bend |
| P4 | (32, 29) | Center of the road loop |
| P5 | (18, 36) | Lower-left meadow |

- TD-101 requires **four** fixed pads. Recommended MVP choice: P1, P3, P4, P5; add P2 in the final pad layout (TD-403), or amend TD-101 to five pads if the reference composition is preferred.
- Keep pads 1–2 road widths from the road edge, on flat grass, with at least 1.5 pad diameters between them.

### Tower examples

The fragment shows all four planned tower types in place, which gives us visual keys without inventing new ones:

| Reference tower | Position | Planned type | Visual notes |
| --- | --- | --- | --- |
| Wooden watchtower, blue roof | (15, 19) | Archer (TD-302) | Timber legs, open platform, ladder, flag; good MVP placeholder |
| Catapult / trebuchet | (52, 9) | Catapult (TD-303) | Wooden frame, counterweight, stone projectile, stone base, banner |
| Ballista | (48, 27) | Ballista (TD-305) | Horizontal bow on a stone plinth, blue banner |
| Crystal tower | (34, 16) | Ice mage (TD-304) | Stone plinth with a blue crystal cluster and banners |

Only the archer is in the MVP. The other three are style references for later tower items.

### Main colors (approximate)

| Element | Sunlit | Shadow / accent |
| --- | --- | --- |
| Grass | `#8FAE3F`, `#A7C05A` | `#4F6B33`, `#3D5528` |
| Road | `#E0A858`, `#D9A45C` | `#B9833F`, edge stones `#C9B79A` |
| Pad dirt | `#DFA55D` | stone rim `#B9B3A0`, `#8A8375` |
| Water | `#4FB6D8`, `#66D6E8` | deep `#2A6FA8`, foam `#E4FAFF` |
| Rock / cliffs | `#8A7A66`, `#6C6152` | `#4D463B`, moss `#55622F` |
| Pines | `#356338`, `#4C7A40` | `#244B2F`, `#1F4227` |
| Castle stone | `#B8A88F`, `#8C806D` | `#6B6154` |
| Castle roofs / banners | `#2F56B0`, `#4A72D0` | gold trim `#E0B23F` |
| Wood / bridge | `#C77B30`, `#8A5A2A` | `#5A3620` |
| Crystal | `#AAE3F3`, `#4AA8D8` | glow `#DFF8FF` |
| Tents / fabric | `#E8DCC5`, `#3F6FB5` | red-brown `#8A4A3A` |

Overall palette: sunlit yellow-green meadow, warm sand road, turquoise river, gray stone, deep pine forest, and royal-blue banners with gold accents.

### Trees and decorations

- Dense conifer forest frames the left and top edges; stylized pines in clusters with dark trunks and bright rim light.
- Boulders, rock outcrops, and cliff faces separate the meadow from the river gorge and the castle terrace.
- Waterfall and stream at the upper left; the river runs through the lower-right gorge under the bridge.
- Props: ruined stone arch, canvas tents, wooden fences, a handcart, lamp posts, banners, torches, and the castle gate with stairs.
- The road, pads, and tower silhouettes stay readable against the grass; decorations frame the play area and never cover it.

### Reproducible with geometry

| Element | Geometry approach |
| --- | --- |
| Meadow and terraces | Flat slab / extruded polygon with beveled edges; cliff skirt from extruded sides |
| Cliffs and boulders | Instanced low-poly icosahedra/dodecahedra, flat-shaded |
| Road | Ribbon from a Catmull-Rom curve, slightly above the ground; instanced edge stones |
| Pads | Cylinder disc + torus/ring for the stone rim |
| River and waterfall | Animated plane in a carved channel; waterfall plane with scrolling foam |
| Bridge | Box deck, side rails, stone arch from boxes/cylinders; wood plank material |
| Castle gate | Box walls, cylinder towers, cone roofs, gate arch; stairs from boxes |
| Pines | Cylinder trunk + 2–3 stacked cones, instanced |
| Watchtower | Box platform, cylinder legs, cone roof, flag plane |
| Catapult / ballista / crystal tower | Boxes, cylinders, torus, cones, icosahedra; color-blocked prototypes |
| Tents, fences, cart, lamps | Cones, planes, instanced posts, cylinders |
| Torches and banners | Cylinder + emissive glow sprite; double-sided plane |

Not practical to reproduce: painterly brushwork, individual leaves, realistic masonry, and dense foam. Use flat/vertex colors, simple noise, and sprites.

## Prototype slice plan

Use this fragment directly as the first playable slice:

- 80×45 world units; one lane; spawn at the lower-right edge; goal at the castle gate.
- Four MVP pads (P1, P3, P4, P5); P2 is deferred to TD-403.
- TD-101 establishes the road, pads, spawn, and goal. TD-108–TD-115 add the static dressing in slices.
- Placeholder archer tower on one pad in TD-103; other towers stay visual references until their backlog items.
- Bridge, river, gate, and cliffs are simple visual placeholders in TD-108–TD-115. They add no gameplay rules; TD-402 extends them into real terrain.
- Data lives in `MapDefinition`: waypoints, pads, goal, and decoration anchors. No Three.js types in map data.

Scaling to the full map:

1. Author the slice as a reusable section with matched entry/exit waypoints at its edges.
2. Mirror the section for the second lane; each lane gets its own bridge.
3. Assemble start, mid, and approach sections and route both lanes to the single gate.
4. Replace bridge, river, castle, and decoration placeholders in TD-402/TD-404 without changing route or pad contracts.

## Scope notes

- TD-101 delivers the map contract: road, spawn, goal, and four pads. The visual foundation (TD-110–TD-112) and the reference slices (TD-108–TD-115) add the static dressing, including visual-only bridge, river, gate, cliffs, and camp props.
- The reference includes five pads; the MVP uses four. P2 is deferred to the final pad layout in TD-403.
- The reference shows one lane, not the canonical two. Mirroring the approach preserves the two-road requirement.
- The reference shows all four tower types. Only the archer belongs to the MVP; the other models are visual targets for TD-303–TD-305.
- Real river crossings and castle systems remain in TD-402; the TD-113/TD-114 placeholders are expected to be extended there, not protected as final terrain.

## Decisions

1. `map-ref-1.jpg` is the visual target for the MVP slice. **Resolved:** yes, via TD-108–TD-115.
2. Four pads in the MVP. **Resolved:** four; P2 waits for TD-403.
3. Placeholder bridge and gate geometry. **Resolved:** visual-only placeholders in TD-113/TD-114.
4. Orthographic or mild-perspective gameplay camera. **Open:** recommendation is orthographic.
5. Flat-shaded low-poly materials first, textures later. **Open:** recommendation is flat-shaded first.
