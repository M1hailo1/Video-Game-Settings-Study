## What it is

Old films and photos are never perfectly smooth. Look closely at a gray sky and you'll see fine specks that dance from frame to frame. That is **film grain**: film is covered with tiny crystals that react to light, and after developing, those crystals form the picture. The more sensitive the film, the coarser the grain, which is why night scenes have the most of it.

A game image has no film, so it comes out perfectly clean. The **Film Grain** setting adds moving noise on top to make it look like something recorded with a camera. Horror games, war games and games that imitate old films use it the most.

In the menu it's either On/Off or a slider for the strength. It may also be called **Grain** or **Noise**.

## How it works

It's a **post-processing effect**, one of the simplest there are:

1. For every pixel, the game takes a random number between -1 and 1. Some games calculate it, others read it from a small ready-made noise texture that repeats across the screen.
2. It multiplies that number by the **strength** and adds it to the pixel's color. Some pixels get a little brighter, others a little darker, and on average the brightness stays the same.
3. A moment later it does the same with new numbers, so the noise moves.

It runs at the very end, after **tone mapping**, when the image already has its final colors. Otherwise other effects, like bloom or sharpening, would pick up the noise as if it were part of the scene.

A few details decide whether it looks like film or like a bad TV signal:

- **Brightness.** On real film, grain shows the most in dark and middle tones and almost disappears in pure white. The demo does the same: compare the window and the door under the magnifier.
- **Size.** Grain of one pixel is very fine, and on a 4K screen almost invisible. Larger grain is easier to see, but looks rougher and hides more detail. That's why better versions tie the grain size to the size of the screen, not to pixels.
- **Motion.** Films are shown at 24 frames per second, so their grain changes 24 times per second. If a game changes it on every frame at 144 FPS, your eye averages several patterns into one and the same grain looks weaker. And if it doesn't move at all, the image looks like you're watching it through a dirty window.
- **Color.** Noise that is the same for red, green and blue only changes brightness and looks like black and white film. Separate noise for each color gives colored specks, like a phone photo taken in the dark.

### It can also hide a flaw

Screens usually show 256 levels of each color. In a dark sky or fog that isn't enough for a smooth transition, so you see wide stripes, called **banding**. A little noise breaks up the edges of the stripes and the transition looks smooth again. This trick is called **dithering**. Many games always use a very weak version of it, even when film grain is off.

## Performance cost

Practically none. It's one random number and one addition per pixel, with no extra images and with a tiny noise texture at most. You won't see a difference in the frame rate.

There is a cost elsewhere, though. If you **stream or record** your game, grain is hard work for video compression: every frame is full of new random detail that can't be predicted from the previous one. At the same bitrate the video looks worse, with more visible blocks. Upscaling methods like DLSS and FSR don't like noise either, which is why grain should be added after them.

## When to use it

- **It's a matter of taste.** It changes neither performance nor what happens in the game, so try both and keep the one you like better.
- **Leave it on** in slow, dark, atmospheric games if you enjoy the film look. Artists often plan for it, and it makes very clean surfaces look less artificial.
- **Turn it off** if you want a clean, sharp image, or if the flicker tires your eyes.
- **In competitive games** turn it off. Moving noise in the dark is exactly what you don't want where an enemy might be standing.
- **Turn it off when you stream** or record, because the video will look better at the same bitrate.
- **If you see stripes in a dark sky**, a low level of grain can help.
