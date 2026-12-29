## What it is

Your screen is a grid of tiny dots called **pixels**. A 1920×1080 (Full HD) monitor has about 2 million of them, and a 3840×2160 (4K) one has over 8 million. Every frame, the game has to work out a color for each one.

**Resolution** is the size of the image the game outputs. **Render scale** (also called _resolution scale_ or _3D resolution_) lets the game draw the 3D world at a different size than that, usually as a percentage:

- **100%**: the world is drawn at your screen's own (_native_) resolution. One drawn pixel for every screen pixel.
- **Below 100%**: the world is drawn smaller, then stretched to fill the screen. At 50% on a 1080p screen, the game only draws 960×540.
- **Above 100%**: the world is drawn bigger than your screen, then shrunk down. This is called **supersampling**.

Most games keep the menus and HUD at native resolution, so text stays readable even when the 3D world is blurry.

## How it works

Drawing a frame has two big parts: processing the shapes of the objects (geometry), and coloring every pixel they cover (shading). Shading usually costs the most, because lighting, shadows and textures are calculated **per pixel**.

When the render scale drops, the GPU has fewer pixels to shade. The finished small image is then **upscaled** to the screen size. The simplest way to do that is to blend neighbouring pixels (_bilinear filtering_, the "Smooth" option in the demo), which looks soft. The other basic option is to just make every pixel bigger ("Sharp"), which keeps hard edges but looks blocky. Small details can disappear completely: in the demo, the bottom rows of the eye chart and the thin cables under the ceiling are the first things to go.

Supersampling does the opposite. The GPU draws, for example, 4 pixels for every screen pixel and averages them. Edges and thin lines come out very smooth, which makes it one of the oldest and best-looking forms of anti-aliasing.

Modern upscalers such as **DLSS**, **FSR** and **XeSS** are a much smarter version of upscaling. They use information from previous frames (and, in some cases, AI) to rebuild detail, so a 67% render scale can look close to native. They get their own page later.

## Performance cost

The number of pixels grows with the **square** of the scale, because both the width and the height change:

| Render scale | Pixels to draw |
| ------------ | -------------- |
| 50%          | 25%            |
| 75%          | about 56%      |
| 100%         | 100%           |
| 150%         | 225%           |
| 200%         | 400%           |

So 50% render scale means only a quarter of the work, and 200% means four times as much. In practice the FPS does not change by exactly that much, because some work (geometry, game logic, the CPU side) does not depend on the pixel count. Still, render scale is usually **the single setting with the biggest effect on FPS**.

If lowering the render scale barely changes your FPS, the GPU is not the bottleneck: the processor (CPU) is holding the game back, and other settings will not help much either.

## When to use it

- **Lower it** when a game runs too slowly and nothing else helps. Try 75-85% first: on a high-resolution screen the blur is often hard to notice.
- **Prefer an upscaler** (DLSS / FSR / XeSS) over a plain low render scale if the game has one. It gives a similar speed-up with much better image quality.
- **Raise it above 100%** if your GPU has power to spare, for example in older games. It removes jagged edges and shimmering better than most anti-aliasing modes.
- **Keep the output resolution native.** Setting the game itself to a lower resolution than your monitor makes the monitor stretch the image, which often looks worse than lowering the render scale, because the menus and text get blurry too.
