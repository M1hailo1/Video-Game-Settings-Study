## What it is

Modern games often look a little soft. Anti-aliasing that mixes several frames (TAA) smears fine details, and upscaling draws the game in a lower resolution and stretches it. **Sharpening** tries to bring the crispness back: edges become clearer, and text, leaves and bricks stand out more.

It's important to know what it can't do. Sharpening doesn't restore details that were lost. It only makes the differences between neighboring pixels bigger, and your eye reads that as a sharper image. If the letters on a sign melted into a gray smudge, you'll get a more contrasty smudge.

In the menu it's called **Sharpening** or **Sharpness**, most often as a slider from 0 to 100. You can also meet it as **FidelityFX CAS**, as part of the DLSS and FSR options, or in the graphics card's driver, where it works in every game.

## How it works

It's a **post-processing effect** that compares each pixel with its neighbors. If the pixel is brighter than they are, it becomes even brighter, and if it's darker, it becomes even darker. Where all pixels are the same, nothing happens.

### Simple sharpening

The classic recipe has an odd name, **unsharp mask**, because it uses a blurred image to get a sharper one:

1. Calculate a slightly blurred version: for each pixel, an average of itself and the 8 pixels around it.
2. Subtract it from the original. What remains is exactly what the blur destroyed: edges and fine details.
3. Add that difference back on top of the original, multiplied by the **strength**.

The "Only the change" view in the demo shows that difference: gray is where nothing changes, and lighter and darker pixels are the ones that sharpening changes.

The problem is that it pushes strong edges just as hard as weak ones, although they don't need it. Bright and dark outlines appear around them, called **halos** (or **ringing**). Choose "Simple" and "High" and look at the letters under the magnifier.

### Adaptive sharpening

**CAS** (Contrast Adaptive Sharpening), which AMD released in 2019 for everyone to use, first checks how big the difference around a pixel already is. For each pixel it finds the darkest and the brightest neighbor and calculates how much room is left up to black and white:

- With weak contrast, like on bricks or cloth, there's plenty of room, so it sharpens a lot.
- On a strong edge, like black letters on white paper, there's almost no room, so it barely touches it.

That way faint details come forward and the edges stay without halos. It needs only 5 reads per pixel in the demo's version, which is less than simple sharpening. This or a similar method is in most games today.

## Performance cost

Very small. It's one pass over the screen with 5 to 9 reads per pixel and no significant extra memory. On any newer graphics card that's a small fraction of a millisecond.

This is why sharpening is so popular together with **upscaling**: drawing at 67% of the resolution in each direction means fewer than half the pixels, and sharpening gives back part of the impression of sharpness almost for free. In the demo, set the source image to 67% and compare it with 100%.

It also has side effects. It sharpens everything, including noise, film grain and jagged edges, so a bad image can become even more restless, especially in motion.

## When to use it

- **With upscaling or TAA** turn it on at a low or medium value. That's what it's made for.
- **At native resolution without TAA** you mostly don't need it, the image is already sharp.
- **Watch for halos.** If you see light outlines around dark objects, or leaves and grass flicker while you walk, lower it.
- **Don't sharpen twice.** If the game, the upscaler and the graphics driver all sharpen the image, the result looks harsh. Leave one of them on.
- **In competitive games** many players raise it, because distant enemies stand out better from the background.
- **Together with film grain** it's better to pick one, since sharpening makes the noise stronger if it's applied after the grain.
