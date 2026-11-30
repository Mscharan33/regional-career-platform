# AI Animation (3D models, characters, motion)
Tools in catalog: Meshy (AI 3D models/textures from text or images), Blender (free 3D software for modelling and animation). For AI video-style animation, see `video.md`.

## Pick the path (put in `guidance.recommendedApproach`)
| User wants | Path |
|---|---|
| A 3D object or character model | Meshy (text-to-3D) → optionally refine and animate in Blender |
| A short animated clip, no 3D skills | AI video tool with "3D cartoon style" (see video.md) |
| Full control, willing to learn | Blender (steeper learning curve; mention free tutorials) |

## 3D model prompt template (Meshy-style, flowing)
`A [style: stylized cartoon / realistic / low-poly] 3D model of [object/character with 3–4 concrete details: shape, colors, materials, clothing], [pose: T-pose for characters to be animated / neutral standing], [single object, plain background].`

## Rules
- One object/character per prompt.
- Describe **materials and colors** (matte plastic, wooden, metallic blue).
- For characters to animate later, ask for a **T-pose or A-pose**.
- Keep the same character description across all prompts for consistency.
- Be honest about effort: animation in Blender takes practice. Suggest the no-3D path for quick results.

## Example
> A stylized cartoon 3D model of a small friendly robot: round white body, glossy blue visor eyes, short orange antenna, rounded arms, matte plastic material. Standing in T-pose, single character, plain background.
