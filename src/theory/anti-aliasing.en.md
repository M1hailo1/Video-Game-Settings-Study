## What it is

A screen is a grid of square pixels, and each pixel can only show one color. When the edge of an object runs diagonally across that grid, every pixel along it has to choose: is it the object or the background? The result is a staircase of hard steps instead of a clean line. These steps are called **jaggies**, and the effect is called **aliasing**.

Aliasing gets worse in motion. As an object or the camera moves, the steps jump from pixel to pixel, so edges seem to crawl and thin objects (wires, fences, grass, distant railings) flicker or break into dashes. In many games this shimmering is more distracting than the jaggies themselves.

**Anti-aliasing** (AA) is the name for all the techniques that hide these steps. Games usually offer several of them, under short names like FXAA, SMAA, MSAA or TAA.

## How it works

The root of the problem is that a pixel is tested only at **one point**, its center. Whatever covers that point decides the color of the whole pixel. All anti-aliasing methods either test more points per pixel, or guess what more points would have shown.

**Supersampling (SSAA)** is the simplest and best one: draw the whole image at a higher resolution (for example 4 times the pixels) and average it down. Every pixel gets several samples, so edges become smooth gradients. It's also the most expensive, which is why it mostly survives as a render scale above 100% (see the Resolution page).

**MSAA (Multisample AA)** is a clever shortcut that GPUs do in hardware. It checks 2, 4 or 8 points per pixel to find out _how much_ of the pixel a triangle covers, but still calculates the lighting only once per pixel. So it only does extra work on the edges of objects. Its weak spots: it can't smooth edges that come from inside a texture (like the chain-link fence in the demo, which is a flat image with holes cut out), and it doesn't help with shiny, flickering highlights. It also works poorly with _deferred rendering_, a technique most modern games use, so it's disappearing from new games.

**FXAA (Fast Approximate AA)** works on the finished image instead. It looks for places where the brightness changes sharply and blurs along them. It is extremely cheap, works on everything, including the fence, but it can't tell a jagged edge from a fine detail, so it softens text and textures too.

**SMAA (Subpixel Morphological AA)** also works on the finished image, but it is smarter: it recognises the shapes of the steps (L, Z and U shapes) and blends only where a real edge is. It gives cleaner results than FXAA with less blur, for a slightly higher cost.

**TAA (Temporal AA)** spreads the extra samples over **time**. Every frame, the camera shifts by a tiny fraction of a pixel (this is called _jitter_), so each frame tests a different point inside every pixel. The new frame is blended with the previous result, and after a few frames every pixel has averaged many samples, almost like supersampling, at almost no cost. The difficulty is motion: when something moves, the old frames show it somewhere else. Games use _motion vectors_ (how far every pixel moved) to follow objects, and they throw away old colors that no longer fit. When that fails you get **ghosting** (faint trails behind moving objects) and a softer image overall. The demo's TAA has no motion vectors, so it smears the spinning windmill more than a game would.

TAA is the base of modern **upscalers** (DLSS, FSR, XeSS): they use the same jittered history to rebuild a sharp image from a smaller one. In many new games the upscaler _is_ the anti-aliasing setting. They get their own page.

## Performance cost

| Method      | Cost                | Quality                                     |
| ----------- | ------------------- | ------------------------------------------- |
| Off         | none                | jagged, shimmering edges                    |
| FXAA        | very low            | smooth edges, but the whole image gets soft |
| SMAA        | low                 | clean edges, little blur, no help in motion |
| TAA         | low                 | very smooth, also in motion; soft, ghosting |
| MSAA 2x-8x  | medium to high      | sharp, clean object edges; misses textures  |
| SSAA / 200% | very high (4× work) | the best, smooths everything                |

MSAA's cost grows with the sample count and with the screen resolution, because the GPU has to store every sample: 8x means eight times the memory for the image. FXAA, SMAA and TAA cost about the same at any setting, a fraction of a millisecond on a modern GPU. Check the frame time in the demo while switching methods (with Pixel zoom off, to see the real cost).

## When to use it

- **Use TAA** (or the game's upscaler: DLSS, FSR or XeSS) in most modern games. They are often built around it: hair, foliage and some lighting effects are designed to be smoothed by TAA and look broken without it. If the image is too soft, look for a **Sharpening** slider.
- **Use MSAA 4x** in older or simpler games (and many racing and VR games) that offer it, if your GPU can handle it. It's the sharpest option.
- **Use SMAA** if you dislike TAA's blur and ghosting, for example in fast competitive shooters. **FXAA** is the last resort for weak hardware.
- **Turn it off** only on very high-resolution screens (4K on a small monitor), where the pixels are so small that the steps are hard to see, or when you need every last frame.
- **Don't stack methods** without a reason: FXAA on top of TAA just adds more blur.
