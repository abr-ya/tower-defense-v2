# **Technical specification: small tree**

[3D model Tree set VR / AR / low-poly | CGTrader](https://images.openai.com/static-rsc-4/mtGWLmLVj45wCrjexU65UL6eKJ981gxqHEcDnSX_lSSTSpkF7Zj8UwKoJp8n-Cx6bFj_vFBwj9V9rPt-0XKaPuZf-39ctc3e0Sp4tYFU_qyjbPq-e9X_1KoByzKuovLrxE5AQZoc00XdQDCgJCxd6Jpx73XeM0NRwlqZ0H_HeH0?purpose=inline)

**Object:** a small deciduous tree

**Purpose:** a decorative forest element in the Tower Defence game.

**Style:** Low Poly, stylized fantasy.

**Size:** approximately 2.5 meters tall.

**Complexity:** low.

**Main goal:** produce an attractive model with the minimum number of polygons and fast rendering.

## **1. Geometry**

The tree must consist of two main parts.

**Trunk:**

- Height — approximately 1.3 m.
- Thickness at the base — 0.25 m.
- Tapers slightly toward the top.
- Not perfectly straight: a slight lean may be added.
- Color — dark brown.
- Shape — a simple faceted cylinder with 6–8 sides.

**Crown:**

- Total height — approximately 1.2 m.
- Consists of 5–7 separate geometric elements.
- Each element is a slightly irregular sphere or polyhedron.
- The elements partially overlap each other, forming a single lush crown.
- The sizes and positions of the elements differ slightly.
- Colors — several shades of green.

[Geometric Forest Guardian 3D Model – Low-Poly Tree](https://images.openai.com/static-rsc-4/CghzJI3CWcdRgYd2lmF_CsZecFIoZmyLExxercR6i9DuGhJtoiUWB4RLHE25yoKnq0Hqp0LKXACQzxUv3xe9gtcTzYH1qs6V4niHBGX6MGTs7NtlkSYBWtXSeEW8OvEgg1l4ZTN069D_lGza9qWt0dM0kKAVX0O86FaI4oVvODI?purpose=inline)

[Ghibli 3D Models for Free Download - Meshy](https://images.openai.com/static-rsc-4/E2o0SmEYa995H4Pn8PfnXLbH1yPf1k4AJJ8ZWOGxRpFdqrzzTPVBFfs9gNnSSFO5uCALon5CoFg6A5P9hyTwy70_3VLYj6nuYpFb_-ndxz4T_qJaLvPlKokWgiGqfYATJe70H8XB81MHuYkMcY27vOskhHYZsTdbp2A6adizRXA?purpose=inline)

[Geometric Forest Friend 3D Model](https://images.openai.com/static-rsc-4/u_K_mFT7wc6TqHKw45Vz2VBzTsRQkmmN_ZHwcDANdQw0qPVro8W6sLrilSqZK48-R-TgDt3EntukeDOfpUzPaNpVKH0QJbQ1HjQVrdC1JcCxw4_ldEEqoBsltoq-U2zY2JS4SiR1NRVDKeksb7CtY_vv69c414E6MTLgHODWV2o?purpose=inline)

14

## **2. Materials and colors**

Use only simple Blender Principled BSDF materials.

| Element          | Color                  |
| ---------------- | ---------------------- |
| Trunk            | Brown `#765033`        |
| Main crown       | Green `#478B42`        |
| Light areas      | `#6BAF50`              |
| Dark areas       | `#326B38`              |

Textures, UV unwrapping, and images are not needed.

Important: do not make the crown monochrome. Several shades will give the model volume even without complex lighting.

## **3. Complexity limits**

This matters especially because we want to use Blender MCP and avoid spending time on long renders.

- Do not use a Particle System.
- Do not use Geometry Nodes.
- Do not use complex modifiers.
- Do not use Subdivision Surface.
- Do not use high-resolution textures.
- Do not use complex procedural materials.
- Do not create grass, stones, or other additional objects.

**Geometry target:** up to 1,500 triangles for the whole tree. It can be significantly less.

## **4. Scene and render settings**

Fast render

| Parameter         | Value                    |
| ----------------- | ------------------------ |
| Render Engine     | Eevee                    |
| Resolution        | 512 × 512                |
| Render Samples    | 16                       |
| Ambient Occlusion | Enable if available      |
| Ray Tracing       | Disable                  |
| Motion Blur       | Disable                  |
| Depth of Field    | Disable                  |
| Shadows           | Enable                   |

**Lighting:**

- One large Area Light from the upper left.
- Soft shadows.
- A light gray or neutral background.
- The camera looks at the tree from approximately 35–45 degrees above.

For a first review, one render is enough. There is no need to produce multiple lighting variants and angles.

## **5. Object organization in Blender**

Create the following structure:

```
Tree_Root
├── Trunk
├── Foliage_01
├── Foliage_02
├── Foliage_03
├── Foliage_04
├── Foliage_05
├── Foliage_06
└── Foliage_07
```

Requirements:

- All elements are inside `Tree_Root`.
- The origin is at the center of the trunk base.
- The Z axis points up.
- The object scale matches real-world dimensions.
- Apply Rotation and Scale.
- Object names must be clear.

## **6. Export**

Prepare the model for further use in Three.js:

- Format: GLB.
- Export only the tree, without the camera and light sources.
- Preserve the materials.
- Preserve the object hierarchy.
- Do not include extraneous scene objects.
- Verify that the tree has the correct orientation and size after export.

Name the file:

`tree_small_lowpoly.glb`

## **7. What the AI agent should do**

I would give the agent the following sequence of work:

1. **Create the scene**

   Delete the default cube and create a clean Blender scene.
2. **Create the trunk**

   Generate low-poly trunk geometry with the specified dimensions.
3. **Create the crown**

   Add 5–7 polyhedral elements and distribute them around the upper part of the trunk.
4. **Assign materials**

   Create a brown material for the trunk and several shades of green for the crown.
5. **Prepare the scene for review**

   Add a camera, lighting, and a neutral background.
6. **Make a test render**

   Use Eevee, 512 × 512, 16 samples.
7. **Check the result**

   If the model looks unsuccessful, fix the geometry or colors and repeat the render.
8. **Export the GLB**

   Save the finished model and verify the export.

## **8. Definition of done**

The tree is considered finished if:

- It visually resembles a stylized game tree.
- It looks good from different sides.
- It has no noticeable holes or geometry intersections.
- It has an expressive crown made of several shades.
- It does not exceed the established polygon budget.
- It renders quickly.
- It exports to GLB without losing materials.
- It displays correctly in Three.js.

## **My recommendation for the first experiment**

I would not ask the agent to create the perfect model right away. It is better to test the whole process in small iterations:

1. Create a tree from primitives.
2. Look at the first render.
3. Ask the agent to improve the crown shape.
4. Look at the second render.
5. Export the GLB and open it in a test Three.js scene.

That way we test not only the quality of the model but also how well the AI agent can control Blender through MCP.

**And one more important point:** for our game, we can later make 3–4 variants of this tree with different crown shapes and shades. All of them will share the same scale and purpose — they can be randomly distributed across the forest. This will create the feeling of a varied environment without having to create dozens of unique models.
