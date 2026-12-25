## What it is

Look at the corner of a room, or the gap under a wardrobe. It's a bit darker there, even when no lamp is casting a shadow on it. Light comes from everywhere, bouncing off the walls, the floor and the ceiling, but less of it gets into tight places.

**Ambient occlusion** (AO) adds that darkening to games: in corners, in creases and where one object touches another. Without it, furniture looks like it's floating a little above the floor.

It's not the same as **shadows**. A shadow has a clear cause, like the sun or a lamp, and a shape. Ambient occlusion is soft, has no direction, and is there even on a cloudy day.

## How it works

Calculating how light really bounces around a room is very slow. That's why games usually take one number for all that light and spread it evenly over everything. This is called **ambient light**, and it's the reason corners look flat. AO then estimates how closed in each point is, and takes away some of that light.

Most games do it in **screen space**: they only use the image that is already drawn. For each pixel, the graphics card knows the **depth**, how far it is from the camera. From the depth of the neighboring pixels it can work out whether something rises around that point and blocks the light.

### The methods

- **SSAO** (screen space ambient occlusion) became known with _Crysis_ in 2007. It takes random points around each pixel and counts how many of them are behind something. It's simple, but it easily leaves dark halos around objects, even on a wall that is far behind them.
- **HBAO** (horizon-based) goes from each pixel in several directions and looks for the **horizon**: how steeply the surroundings rise. The higher the horizon, the less light gets in. NVIDIA's **HBAO+** is a faster and improved version.
- **GTAO** (ground truth) finds the horizon on both sides and then calculates exactly how much light fits in between. It got its name because it tries to match the correct result, calculated slowly with rays. Many newer games use it.

There is also **ray-traced** AO (RTAO), which sends real rays through the scene. It also sees objects that aren't in the image, but it costs a lot more.

### Noise and blur

For a perfect result, each pixel would need hundreds of depth reads. Games use somewhere between 8 and 32, in a slightly different direction for each pixel. That's why the raw image is full of grain. It's then **blurred**, but only between pixels on the same surface, so the edges stay sharp. Turn the blur off in the demo with "Only occlusion" on and you'll see what's underneath.

### Radius and strength

The **radius** decides how far obstacles count. A small one only darkens thin creases, and a large one darkens half the room. If the **strength** is also too high, everything looks dirty, as if drawn over with charcoal. Older games often overdid it.

### What it can't see

A screen-space method knows only what's in the image. When an object leaves the edge of the screen, its darkening disappears with it. The same goes for whatever is hidden behind something else. Move the camera so that a box is half out of the picture and watch the floor next to it.

In better games, and in our demo, AO only reduces the ambient light. Look at the patch of sunlight on the floor: it stays just as bright. Some games simply darken the whole finished image, so even sunlit places get dirty edges.

## Performance cost

Low to medium. The cost depends on the number of pixels and depth reads, not on how complex the scene is, so it grows with the resolution. At 4K there are four times more pixels than at 1080p.

That's why many games calculate it at **half resolution**, which means four times fewer pixels, and then stretch it. The difference is mostly visible on thin objects. It uses little video memory, just a few images the size of the screen. Ray-traced AO is much more expensive.

## When to use it

- **Leave it on.** For what it costs, it adds a lot to how real the scene looks.
- **If you can choose the method**, GTAO or HBAO+ are usually better than plain SSAO.
- **If you need more frames**, lower its quality first. Turn it off only at the end, after shadows, reflections and volumetric fog.
- **In competitive games** many people turn it off, for a few extra frames and to see better into dark corners.
- **If you see dark halos** around characters or grass, try another method. If the game doesn't offer one, a lower level can sometimes look cleaner.
- **With ray-traced global illumination** it often does nothing or can't be selected, because that already calculates the darkness in the corners.
