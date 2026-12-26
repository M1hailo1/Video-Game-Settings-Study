## What it is

In clean air you only see light once it hits something. When there is fog, smoke or dust in the air, some of the light bounces off the tiny particles on its way and reaches your eye. Then you see the **beam** itself: headlights in fog, or the sun through the window of a dusty room.

**Volumetric lighting** calculates that light in the air. The name comes from lighting not just surfaces, but also the volume between them.

## How it works

### Plain fog

The oldest way only looks at distance: the farther something is, the more fog color it gets. It is almost free and great for hiding the distance. But such fog doesn't know where the lights are, so it has no beams. Compare "Plain fog" with "High" and watch the lamp.

### Step by step

For volumetric fog, the game sends a ray through every pixel and walks along it from the camera to the first surface. This is called **ray marching**. At every point on the way it asks:

1. How thick is the fog here?
2. Which lights reach this point, and which are blocked?
3. How much of that light goes toward the camera?

All the points added together are the light caught by the fog. At the same time the fog **hides** what is behind it, so distant things fade.

### Shadows in the air

The second question is why the beams look real. The answer is read from the **shadow map**, the same one that makes shadows on the ground. That is why the posts and the nightling leave dark streaks through the lit fog. The moonlight in the demo looks like a beam only because it passes between the houses and through the scaffolding.

### Forward scattering

Fog droplets don't scatter light equally in all directions. Most of it continues almost the same way. That is why headlights in fog blind you when they point at you, while the beam of your own lamp is much weaker. Raise "Forward scattering", then turn the camera toward the headlights and away from them.

### Stripes, noise and blur

With few steps, all pixels check the same distances and you see **stripes** in the fog. Choose 8 steps and "Nothing" for hiding the stripes.

The trick is to start every pixel from a slightly different spot. The stripes then turn into **noise**, and noise is easy to remove by averaging neighboring pixels. Only pixels at a similar distance are averaged, so the fog doesn't spill over edges. Many games use earlier frames as well, which is why fog sometimes leaves a trail behind a fast light.

### Lower resolution

Fog has no sharp details, so it is usually calculated at half or a quarter of the resolution and then enlarged. Half the width and half the height means four times fewer pixels, and four times less work. The price shows on thin objects in front of a beam.

## What games call it

- **Volumetric Lighting**, **Volumetric Fog** or just **Volumetrics** are the most common names.
- **God Rays** and **Light Shafts** are usually beams of sunlight. In older games they are often only an effect on the picture: bright pixels are smeared from the sun toward the edges. As soon as the sun leaves the picture, the beams disappear.
- **Froxel fog** is the way many modern engines do it. The space in front of the camera is divided into a 3D grid, light is calculated once for each cell, and the pixels then just read the grid.

## Performance cost

Medium to high on the graphics card. It depends on:

- **the number of steps:** twice the steps is twice the work
- **the fog resolution,** which is why it is the main difference between quality levels
- **the number of lights with shadows:** each one is checked at every point

In the demo, "Low" checks sixteen times fewer points than "High". The number of points per frame is at the bottom of the panel.

## When to use it

- **In horror games and games with a lot of atmosphere** leave it on. Fog and light are part of the story there.
- **If you are short on frames,** set it to low or medium before turning it off. The beams stay, and you save most of the cost.
- **In competitive games** choose the lowest level: beams and smoke can hide an opponent. Some games don't let you turn fog off completely for this reason, so nobody gets an advantage.
- **If you see grain or flicker in the fog,** it comes from too few steps. A higher level reduces it.
