## What it is

In the real world, light leaves a lamp, bounces around the room and finally reaches your eye. **Ray tracing** does the same thing in a game, only backwards: it follows rays from the camera into the scene, checks what they hit, and works out how much light arrives there.

Following only the rays that end up in your eye saves an enormous amount of work, because most light in a room never reaches you.

Games usually don't trace everything. They draw the picture the classic way and use rays only for the parts where the classic way struggles:

- **Shadows** that are sharp near an object and softer further away.
- **Reflections** that show the real surroundings, including things that are outside the picture.
- **Bounced light** (global illumination), where a red wall tints the floor next to it.

When rays do all of the lighting, it's called **path tracing**.

## How it works

Without ray tracing, games use **rasterization**: every object is made of triangles, and the graphics card quickly works out which pixels each triangle covers. It's extremely fast, but while a triangle is being drawn, it knows nothing about the rest of the scene. Shadows, reflections and bounced light all depend on the rest of the scene, so they have to be faked:

| Effect        | Classic trick                              | What gives it away                                       |
| ------------- | ------------------------------------------ | -------------------------------------------------------- |
| Shadows       | A shadow map: the scene seen from the lamp | Edges are equally sharp everywhere                       |
| Reflections   | A picture of the room taken in advance     | Moving things are missing and everything is out of place |
| Bounced light | The same faint light added everywhere      | Corners and the undersides of objects look flat          |

Turn ray tracing off in the demo and look at the mirror on the wall. It shows a piece of that picture taken in advance, not what is really in front of it. The yellow ball never appears in it.

With ray tracing, each of these gets its own rays:

- **Shadow ray:** from the surface to a random point on the lamp. If something is in the way, that point gives no light. A large lamp can be partly covered, and that's where soft edges come from. Switch the lamp size in the demo to see it.
- **Reflection ray:** bounces off a shiny surface and shows whatever it hits. On a rough surface the rays scatter a little, so the reflection is blurry. Compare the silver and the gold ball.
- **Bounce ray:** leaves a matte surface in a random direction and collects light from wherever it lands. In the demo it bounces up to three times.

**Noise.** A real surface receives light from countless directions, but a game can only afford a few rays per pixel. Each pixel gets a slightly different random answer, so the picture is grainy. Doubling the rays doesn't halve the grain: for half the noise you need **four times** as many rays.

**The denoiser** solves this much more cheaply. It blends each frame with the previous ones, and then averages neighbouring pixels that belong to the same surface. Turn it off in the demo to see what the rays really deliver. It has a price, though: it needs a moment to catch up. Shadows of moving things can trail behind, and fine detail in reflections gets softer. DLSS Ray Reconstruction is a denoiser of this kind that uses a neural network.

**Special hardware.** A game scene has millions of triangles, and testing a ray against each of them would take forever. Triangles are therefore packed into boxes inside bigger boxes (a **BVH**). If a ray misses the big box, everything in it can be skipped. Graphics cards with ray tracing support have special units for exactly this. The demo doesn't use them, because browsers don't offer access to them. It gets by because the room consists of only 14 simple shapes.

**The demo** uses three levels, and each adds to the one before:

| Level        | Uses rays for                    | Rays per pixel (average) |
| ------------ | -------------------------------- | ------------------------ |
| Low          | Shadows                          | About 1.4                |
| High         | Shadows and reflections          | About 1.7                |
| Path tracing | Shadows, reflections and bounces | About 5                  |

With 8 samples per pixel, path tracing needs over 30. In games the names of the levels mean different things, so "High" in one game can include something that another keeps for "Ultra".

## Performance cost

Very high. This is usually the most expensive option in the menu.

- **Reflections or shadows only:** often 20 to 40% fewer FPS.
- **Several effects together:** the FPS can drop by half.
- **Path tracing:** often only a quarter of the original FPS or less, so it's practically always used with upscaling and frame generation.

These are rough figures, because the difference between games and cards is huge. The cost grows with the number of pixels, so ray tracing is much easier at 1080p than at 4K. It also uses extra video memory for the boxes around the triangles, often around 1 GB or more, and gives the processor more work too.

The demo is a small room, so a strong graphics card won't even notice the difference between the levels. The ray counter in the panel is a better measure there than the FPS.

## When to use it

- **Slow, good-looking single-player games** gain the most: you have time to look around, and the FPS isn't critical.
- **Competitive games:** leave it off. More FPS and lower input lag help more than better reflections.
- **Turn on upscaling first** (DLSS, FSR or XeSS). With fewer pixels to trace, ray tracing becomes far more affordable.
- **If you can't afford everything,** pick by scene. Reflections stand out in wet cities and glass interiors, bounced light in rooms and forests. Ray traced shadows are usually the hardest to notice.
- **Without a card that supports it,** don't force it. Some games then do the same work in ordinary shaders, which is very slow.
- **Compare before you decide.** In some games the difference is obvious, in others the classic tricks are so good that you lose half the FPS for something you won't notice while playing.
