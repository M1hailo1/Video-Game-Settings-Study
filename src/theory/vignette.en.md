## What it is

A **vignette** is an image that gets darker toward the corners. Old photos have it because less light reaches the edge of the picture than the center: the light comes in at an angle, and parts of the lens stand in its way. Like color fringing, it's a flaw that good modern lenses mostly get rid of.

It survived because it's useful. Your eye goes to the brightest part of an image, so darker corners quietly push your attention to the middle. Photographers and film makers add it on purpose, and games took it from them. It's also a handy signal: many games darken the edges when you crouch in the shadows, or turn them red when you're almost dead.

In the menu it's called **Vignette**, usually just On and Off, sometimes as a slider. In some games it's hidden inside **Post-processing** or **Lens Effects**, or there's no setting for it at all.

## How it works

It's a **post-processing effect**, and probably the simplest one in this whole list:

1. For every pixel, the game calculates the distance from the center of the screen, so that it's 0 in the center and 1 in the corners.
2. It turns the distance into an amount of darkening. Up to a certain distance it's zero, and from there it rises smoothly to the full **strength** in the corner.
3. It multiplies the color of the pixel by what is left. At 75% strength, only a quarter of the light remains in the corner.

Nothing is blurred or moved: every pixel stays in its place and only gets darker. That's the difference from chromatic aberration, which also grows toward the corners but costs you sharpness.

What you can change in the demo:

- **Edge.** A soft vignette starts near the center and you hardly notice it, you only feel it. A hard one starts close to the edge and looks like you're looking through a pipe or binoculars.
- **Shape.** The oval follows the shape of the screen and darkens all four sides equally. The circle is what a real lens gives: on a wide screen the left and right sides are much further from the center than the top and bottom, so they get darker. On an ultrawide monitor the difference is even bigger.
- **Color.** Black takes light away. With red, the pixels don't go toward black but toward red, and that's the well-known low health warning.

Good implementations do this **before tone mapping**, on the real amounts of light. Then a very bright lamp near the edge stays bright, just like in a camera. When it's done at the end, on the finished colors, the lamp turns into a dull gray spot.

## Performance cost

None that you could measure. It's a few calculations per pixel with no extra images and no extra reads. Engines almost always do it in the same pass as tone mapping and color correction.

The cost is **visibility**. The corners hold less light, and in a dark game whatever stands in them can disappear. That's easy to see in the demo: the poster on the left and the closed shutter on the right are much harder to see with a strong vignette. Dark gradients can also show stripes (**banding**), because a screen has only a few levels for very dark colors.

## When to use it

- **In slow, story-driven games** leave it on if you like it. A subtle vignette gives the image depth and you'll soon stop noticing it.
- **In competitive games** turn it off. Enemies come from the sides, and there you want as much light as possible.
- **If the game is too dark**, turn the vignette off before you raise the brightness. Higher brightness makes the whole image pale, and the problem may only be in the corners.
- **On an ultrawide monitor** check the sides of the screen. If they're too dark, the game uses a circle that doesn't suit such a wide image.
- **Don't expect more frames** from turning it off.
- **The red edges for low health** are often a separate thing that this setting doesn't turn off, because they tell you something important.
