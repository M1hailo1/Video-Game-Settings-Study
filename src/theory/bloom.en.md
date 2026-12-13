## What it is

When you look at a very bright light, like a street lamp at night or the sun reflecting off a car, it doesn't look like a sharp dot. It seems to glow, with a soft halo spreading into the dark around it. This happens because the lenses in cameras and in your eyes aren't perfect: they scatter a little of the light that hits them, and with a very bright source that little bit is enough to see.

A screen can't make a light really blinding. Its brightest white is the same for a lamp, a sheet of paper and a white wall. **Bloom** imitates that glow to tell your eyes "this is much brighter than anything else here". It's what makes neon signs, magic spells, explosions and sunsets look like they shine.

The setting is usually called **Bloom**, either just On/Off or with levels like Low and High. Some games also have a **Bloom Intensity** slider, or hide it in a general **Post-processing** setting.

## How it works

Bloom is a **post-processing effect**: it runs on the finished image, after the 3D scene has already been drawn. That makes it simple and the same for every object in the scene.

To know what is "too bright", the game first draws the scene in **HDR** (high dynamic range). The image is stored in a texture with extra precision that can hold values above 1, the brightest white a screen can show. A lit wall might come out at 0.5, a lamp bulb at 8 and the sun at 50. Only at the very end is the image squeezed into what the screen can show (this is called **tone mapping**), but bloom uses the real values before that.

1. **Bright pass.** Every pixel whose brightness is below the **threshold** turns black. Only the light sources and the brightest reflections stay. The "Glow only" view in the demo shows what is left after the next steps.
2. **Blur.** The bright parts get blurred. A real lens spreads light very wide, so one blur is not enough. The image is shrunk several times, each copy half the size of the one before, and each copy is blurred. Blurring a small copy is cheap and covers a wide area once it's stretched back.
3. **Combine.** The blurred copies are added together. The **radius** decides how much weight the big, very blurry copies get compared to the small, tight ones, so it sets how far the glow spreads.
4. **Add back.** The glow is added on top of the original image, multiplied by the **intensity**.

The **threshold** matters most. At 1 or above, only things that really are brighter than white glow. Below 1, normal lit surfaces start glowing too, and the whole image gets a hazy, dreamy look, which some games use on purpose (and others by accident). The demo's 0.3 option shows this.

## Performance cost

Bloom is cheap compared to most graphics settings. The bright pass and the blur steps are simple full-screen passes, and since the blur works on copies of half the resolution and smaller, most of them have very few pixels. In the demo, all bloom steps together are 13 extra passes per frame, but only the first one is even half the size of the screen.

Its video memory cost is also small: a few megabytes for the blurred copies (the demo shows the exact number for your window). The HDR image it needs is something modern games use anyway for their lighting, so turning bloom off doesn't save that memory.

Bloom only gets more expensive at very high resolutions or with fancier versions. Some games simulate a real lens much more accurately (with a large **convolution bloom** using the actual shape of a camera's aperture), which can cost a lot more. In a typical game, though, the difference between bloom on and off is a few percent of the frame rate at most.

## When to use it

- **Keep it on** at the level the game was designed with. Artists light the scenes with bloom in mind, and without it bright lights can look flat and dull.
- **Turn it off or down** if the glow bothers you or makes the image look washed out or blurry. This is mostly taste, not performance.
- **In competitive games** many players turn it off, because a strong glow from muzzle flashes, explosions or the sun can hide enemies standing in front of it.
- **Don't turn it off to gain frames**: the gain is small. Lower shadows, resolution or effects like volumetric fog first.
