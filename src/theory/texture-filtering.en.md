## What it is

Almost every surface in a game is a flat 3D shape with an image wrapped onto it, called a **texture**. A texture is a grid of tiny colored squares, the same way a screen is a grid of pixels. To tell them apart, the squares of a texture are called **texels**.

Texels and screen pixels almost never line up. Up close, one texel can cover dozens of pixels. Far away, one pixel can cover hundreds of texels. **Texture filtering** decides what color a pixel gets in both cases. The hardest case is a surface seen at a **steep angle**, like a road, a floor or a wall running away from you. There the texture is squashed far more in one direction than in the other.

Bad filtering shows up as blocky textures up close, shimmering noise in the distance, or a road that turns into a blurry smear a few meters in front of you. The setting is usually called **Texture Filtering** or **Anisotropic Filtering (AF)**, with options like Bilinear, Trilinear, 2x, 4x, 8x and 16x.

## How it works

**Point (nearest) filtering** is the simplest method: each pixel takes the color of the one texel closest to its center. Up close this makes big, hard-edged blocks. In the distance, where one pixel covers many texels, it picks one of them almost at random. As you move, a different texel wins every frame, so fine patterns flicker and crawl. This is texture aliasing, the same problem anti-aliasing fixes for edges.

**Mipmaps** solve the distance problem. Before the game starts, every texture gets a chain of smaller copies, each half the width and height of the one before (1024, 512, 256 and so on down to 1×1 texel). Each copy is an average of the bigger one. For each pixel, the GPU picks the copy whose texels are about the size of the pixel, so one sample already contains the average of everything the pixel covers. The whole chain costs only a third more memory than the texture alone.

**Bilinear filtering** blends the 4 texels closest to the pixel's center, weighted by distance, so close-up textures look smooth instead of blocky. It reads from **one** mipmap at a time, though. Where the GPU switches to the next, smaller copy, there is a visible line on the ground where the texture suddenly gets blurrier. Turn on "Mipmap colours" in the demo to see these bands.

**Trilinear filtering** does a bilinear blend in the two nearest mipmaps and then blends those two results. The hard lines turn into a smooth fade. That costs 8 texel reads instead of 4, which is almost free on modern GPUs.

Both of them share a weakness. A mipmap shrinks the texture equally in both directions, but a road at a steep angle is squashed mostly along its length. Seen from far away, one pixel might cover 1 texel across and 16 texels along the road. To avoid flickering, the GPU has to pick the mipmap for the **longer** side, so the texture also gets blurred across the road, where it didn't need to be. That is why the far road turns into a smear.

**Anisotropic filtering** (AF) fixes this. "Anisotropic" means "not the same in every direction". Instead of one blurry sample, the GPU takes several sharper samples spread along the direction the surface stretches away from you. **2x, 4x, 8x and 16x** is the maximum number of samples per pixel, in other words how strongly squashed a surface can be and still look sharp. The GPU only takes as many samples as each pixel needs: a wall facing you gets just one, a far stretch of road gets all 16. In the demo's colour view, AF keeps the sharpest (red) mipmap level far longer.

## Performance cost

| Filter    | Texel reads per pixel | Look                                               |
| --------- | --------------------- | -------------------------------------------------- |
| Point     | 1                     | blocky up close, flickering noise in the distance  |
| Bilinear  | 4                     | smooth, but visible bands where the mipmaps change |
| Trilinear | 8                     | smooth, no bands, the far ground is blurry         |
| AF 2x-16x | up to 8 × 16 = 128    | sharp even at steep angles                         |

Those numbers look scary, but texture units are among the fastest parts of a GPU, and most pixels on screen need far fewer than the maximum number of samples. On any graphics card from the last ten or more years, the difference between trilinear and 16x AF is usually 1-2% of the frame rate, or nothing at all. Check the frame time in the demo while switching between filters. Unlike texture **quality**, filtering also needs no extra video memory.

The main exception is integrated graphics and handheld PCs that share slow memory with the processor. There, AF can cost a few frames. Even then, 4x gets most of the benefit.

## When to use it

- **Set it to 16x** and forget about it. It is the cheapest big improvement in almost every game, especially racing games, open worlds and anything with long roads, floors or terrain.
- **On weak or handheld hardware**, use **4x or 8x** before lowering anything else. Only drop to trilinear if every frame really counts.
- **Never use point filtering** unless the game is pixel art made to look blocky on purpose.
- **If a game's own setting looks bad** (some games still ship with low AF), you can force 16x in the NVIDIA, AMD or Intel graphics control panel. It works in most DirectX 11 and older games, but it's often ignored by DirectX 12 and Vulkan games.
