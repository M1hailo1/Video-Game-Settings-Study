## What it is

In the real world, light doesn't stop when it hits a wall. The wall absorbs part of it and the rest bounces off, lighting the floor, the ceiling and everything nearby. That is why you can see a whole room even when the sun only reaches one corner.

Bounced light also carries the **color** of the surface it came from. Hold white paper next to a red wall and the paper turns reddish. In the demo, the bust by the wall does the same.

**Global illumination** (GI) is the common name for the techniques that calculate this bounced light.

## How it works

A game can easily calculate **direct light**: it checks whether anything stands between a point and the sun. **Bounced light** is much harder, because it reaches every point from all directions, and every surface it comes from is itself lit by something else.

### Without global illumination

Older games added the same gray light to shadows everywhere, called **ambient** light. Without it, everything out of the sun would be completely black. The picture then looks flat: the space under a table is as bright as the middle of the room. Choose "Off" and close the hole in the ceiling. The sun is gone, yet the shadows are as bright as before.

### Baked light

If the buildings and the sun don't move, bounced light can be calculated once, while the game is being made. The result is stored in a **light map**, a picture laid over the surfaces like a texture. Baking a large level can take hours, but afterwards the game only reads the finished picture.

The flaw is obvious: the picture doesn't change. Choose "Baked", then change the wall color or close the hole. The light that bounced earlier stays in the scene, even though its source is gone.

### Probes

**Light probes** are points spread through the space. Each one remembers how much light reaches it and from which side. A surface between them takes the average of the nearest few.

In the demo every probe sends 32 rays each frame, so it follows every change. The probes are almost two meters apart, so they miss small things: the soft shadow under the rocks and the sandbags disappears. Sometimes light also "leaks" through a thin wall, because the nearest probe is on its other side.

Games often use probes to light characters in a level with baked light too, because a light map can't be calculated in advance for something that moves.

### Ray tracing

Here the light is looked up for **every pixel**. A ray leaves the point you see in a random direction, and when it hits something, it reads how brightly that spot is lit. A single ray gives a very grainy picture, so the result is averaged with earlier frames and neighboring pixels.

That is why the light needs a moment to settle after you change something. The same small delay exists in real games.

### Number of bounces

Light can bounce more than once. The first bounce changes the picture the most. Each one after that adds less, because surfaces absorb part of the light every time. Switch from 1 to 4 and watch the ceiling and the far corners.

Like many games, the demo saves work by keeping the brightness of surfaces between frames. A ray that hits a wall reads the stored value instead of bouncing on.

## What games call it

- **Lumen** is the system in Unreal Engine 5. It combines rays with stored surface light and can also use ray tracing hardware.
- **RTXGI** is NVIDIA's system whose original method is a grid of probes updated with rays.
- **SSGI** uses only what is on the screen. It is fast, but light disappears when its source leaves the picture, much like SSR reflections.
- **Ray Traced Global Illumination** is the most common name in menus. _Metro Exodus_ had it back in 2019, and its _Enhanced Edition_ from 2021 runs only on cards that support ray tracing. That is why our demo is set in a metro.

Many games have no separate setting. GI is then part of the lighting, shadow or ray tracing quality.

## Performance cost

- **Baked light:** almost free for the graphics card. The light maps take up memory and disk space.
- **Probes:** medium. It depends on the number of probes and rays, not on the screen resolution.
- **Ray tracing:** high, and it grows with the resolution. It is often among the most expensive settings in a game.

Our station is small, so you may not notice a difference in speed here. In an open-world game it is large.

## When to use it

- **In single-player games** GI is worth more than most other settings, because it changes the whole picture and not just small details.
- **If you are short on frames,** lower GI by one level first. The difference between the highest and the middle level is often small, and the gain is big.
- **With ray tracing,** turn on upscaling too, because a lower resolution also means fewer rays.
- **In competitive games** choose the lowest level. Just check whether it makes shadows brighter or darker, because that can affect how well you see opponents.
- **If light lags or flickers** after sudden changes, that comes from the averaging and isn't a fault. A higher level usually reduces it.
