## What it is

Look at a photo taken with a cheap lens and zoom into a corner. A white window frame against a dark wall has a thin red edge on one side and a blue one on the other. That is **chromatic aberration**, also called **color fringing**. For photographers it's a defect, and they pay a lot for lenses that avoid it.

Games do the opposite: a rendered image has no lens, so it has no fringes, and the game adds them on purpose. The idea is that we have seen so many films and photos that small lens flaws make an image feel "filmed" instead of generated. Horror games and games with a gritty or science fiction look use it the most.

In the menu it's usually called **Chromatic Aberration**, with just On and Off. Some games have a strength slider, and some hide it inside **Lens Effects** or **Post-processing** together with effects like vignette and film grain.

## How it works

Glass bends light, and it bends blue light slightly more than red. That is also how a prism makes a rainbow. A simple lens therefore can't focus all colors in the same place: the red image ends up a tiny bit larger or smaller than the blue one. In the center the images still line up. The further from the center, the more they drift apart, which is why the fringes grow toward the corners.

The game copies only that result. Chromatic aberration is a **post-processing effect**, one shader that runs on the finished image:

1. For each pixel, it calculates the direction and distance from the center of the screen.
2. It reads the **red** part of the color from a point slightly further out, the **green** part from the pixel itself, and the **blue** part from a point slightly closer to the center.
3. It puts the three parts together into one color. Where the surrounding area is all one color, nothing changes. At an edge, red and blue come from different sides of it, and a colored fringe appears.

In the demo the shift grows with the **square** of the distance, so most of the screen stays clean: halfway to the corner it's only a quarter of the full shift. The numbers under the options show it for the corners, the center and the spot under the magnifier.

### Three colors or a rainbow

With one read per color, a strong effect falls apart into three visible copies of every edge. Real light isn't made of three colors but of a continuous spectrum, so better versions take more reads along the same line (16 in the demo) and give each one a color from red over green to blue. The result is a smooth rainbow smear. With a subtle effect you can hardly tell the two apart.

### The whole screen at once

The "Whole screen" option moves the colors by the same amount everywhere. No normal lens does this, but it's a common trick for special moments: taking a hit, being drunk or poisoned, or watching a broken monitor or a hologram. It makes everything harder to read, including the exact middle of the screen, which is why games use it for a moment and not all the time.

## Performance cost

Almost nothing. The effect is one pass over the screen with 3 reads per pixel, and even 16 reads are a small job for any graphics card from the last ten years. It needs no extra video memory worth mentioning, and many engines put it in the same pass as vignette, film grain and tone mapping. Turning it off won't give you more frames that you could notice.

The real price is **sharpness**. The colors of one pixel come from different places, so fine details near the edges of the screen get smeared, and text and thin lines suffer the most. You can see it in the magnifier: without the effect the edge is a clean step, with it the step is spread over several pixels. That also works against settings you pay for with performance, like a high resolution and good anti-aliasing.

## When to use it

- **Turn it off** if you want the sharpest image. It's one of the first settings many players turn off, and it costs you nothing but the film look.
- **In competitive games** keep it off. Enemies often appear near the edge of the screen first, exactly where the effect blurs the most.
- **In slow, atmospheric games** give it a chance. When it's subtle, it adds to the mood, and the artists planned the image with it.
- **Turn it off if the image looks blurry** and you don't know why, or if you get headaches or eye strain. Together with motion blur, film grain and depth of field, it's a usual suspect.
- **If there's a slider**, a small value is enough. When you notice the fringes while playing, it's too strong.
