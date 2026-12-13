## What it is

Shadows tell your eyes where things are. Without them, a character seems to float above the ground and it's hard to judge how far away a box or a ledge is. They also set the mood of a scene: a low evening sun with long shadows looks completely different from midday.

Real light simply doesn't reach the places behind an object. A game can't trace every ray of light in real time, so it uses a trick to work out which points the sun can "see". **Shadow quality** decides how detailed that trick is. Low settings give blocky, jagged edges that crawl when the sun or the camera moves. High settings give clean, sharp or softly blurred edges.

The setting is usually called **Shadow Quality**, with options from Low to Ultra. Some games split it into separate settings, like **Shadow Resolution**, **Soft Shadows** and **Shadow Distance**.

## How it works

Almost every game uses **shadow mapping**, which draws the scene twice.

1. **From the light.** The game puts a camera where the sun is and renders the scene from there. It doesn't store colors, only how far away the nearest surface is in every pixel. This picture of distances is the **shadow map**, a texture of for example 2048×2048 pixels. Its pixels are called **texels**, like the pixels of any texture.
2. **From your camera.** While drawing the normal image, the game works out where each point on screen would land in the shadow map. If the shadow map holds a closer surface at that spot, something sits between the point and the sun, so the point is in shadow.

The **map size** is the most important number. The shadow map is stretched over the whole area that needs shadows, so every texel covers a patch of ground. In the demo, a 512 map over a 50 m area gives texels about 10 cm wide, and a shadow can't have details smaller than that. The edges turn into stairs, and thin objects like the pergola's slats break up or disappear. Each step up (512, 1024, 2048, 4096) halves the texel size, and the panel shows how many centimetres one texel covers.

**Shadow distance** works against the map size. The same number of texels spread over a bigger area means bigger texels and blurrier shadows. Beyond that distance, objects have no shadows at all, which is why shadows sometimes "pop in" as you walk towards them. Games solve this with **cascaded shadow maps**: several shadow maps, one sharp map for the area right around the camera and bigger, rougher ones further away. Lower presets usually use fewer cascades and a shorter distance.

**Filtering** decides what the shadow's edge looks like:

- **Hard**: one lookup per pixel, so a point is either fully lit or fully in shadow. Every texel's square edge shows.
- **PCF (percentage-closer filtering)**: several lookups around the point, averaged. A point that's half in shadow gets half the light, which smooths the stairs into a short fade.
- **Soft**: the same idea with lookups spread over a bigger area. The blur hides a low resolution well and looks more like a real sun, whose shadows get softer the further they are from the object. Some games go further with **PCSS** or **contact-hardening shadows**, which are sharp where an object touches the ground and soft further away, just like in real life.

Shadow maps have one more typical fault, **shadow acne**: a surface wrongly shading itself with a pattern of stripes, because its own depth in the low resolution map is slightly off. Games push the comparison a tiny bit away from the surface (a _bias_) to hide it. Too much bias makes shadows detach from the objects, so they look like they float (_peter-panning_).

## Performance cost

Shadows are one of the most expensive settings, for two reasons.

**Every light that casts shadows draws the scene again.** The sun with 4 cascades means 4 extra renders of all the geometry, every frame. A lamp that shines in all directions needs 6 (one for each side of a cube). This costs GPU time, but also processor time, because every object has to be sent to the GPU again. That's why a shorter shadow distance helps even when the processor is the bottleneck, for example in big open worlds full of objects.

**The shadow map needs video memory.** In the demo, every texel takes 4 bytes:

| Preset | Map size  | Memory | One texel at 25 m distance | Filtering |
| ------ | --------- | ------ | -------------------------- | --------- |
| Low    | 512×512   | 1 MB   | 9.8 cm                     | hard      |
| Medium | 1024×1024 | 4 MB   | 4.9 cm                     | PCF       |
| High   | 2048×2048 | 16 MB  | 2.4 cm                     | PCF       |
| Ultra  | 4096×4096 | 64 MB  | 1.2 cm                     | soft      |

Every step doubles the sharpness but costs 4 times more memory, and a game has a map like this for every cascade and for many lights. Soft filtering adds more lookups per pixel on top of that. Real games balance these numbers differently, but the pattern is the same: going from Ultra to High often gives back a noticeable number of frames, while the difference is hard to spot.

## When to use it

- **High is usually the sweet spot.** Ultra mostly adds sharpness you only see when standing still and looking for it.
- **Lower shadows early** when you need more frames, before resolution or texture quality. Medium still looks good in most games, especially with soft filtering.
- **Lower the shadow distance** (if the game has it) when the processor is the bottleneck in open-world games.
- **Don't turn shadows off** in competitive games just for frames. A shadow around a corner can give away an enemy before you see them. Some games remove shadows of grass and small objects on Low, which can help you spot players lying in the grass, so it's worth testing both.
- **Soft or sharp** is partly taste. Soft shadows look more natural and hide a low resolution, sharp ones show more detail.
