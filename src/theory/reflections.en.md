## What it is

Shiny surfaces show the world around them: puddles, glass, polished floors, cars. In a game this doesn't happen by itself. The graphics card draws each object separately, and while it is drawing a puddle it doesn't know what is above it. Every reflection you see is a separate calculation, or a trick.

The **reflections** setting chooses which trick is used and how much work goes into it.

## How it works

Light bounces off a mirror at the same angle at which it arrived. The game knows where the camera and the puddle are, so it easily works out the direction the reflection comes from. The hard part is the next question: **what is in that direction?** The methods differ in where they look for the answer.

### Cubemap

A **cubemap** is a picture of the surroundings in all six directions, usually taken while the game was being made. The puddle just reads the color from the right direction. It costs almost nothing.

It has two flaws. Things that move aren't in the picture, so in the demo the hero is missing. And the picture was taken from a single spot, so from anywhere else the reflection is a little out of place. Look at the traffic light in the puddle, then switch to ray tracing.

### SSR

**SSR** (screen space reflections) uses the picture that has just been drawn. From the puddle it moves along the reflected ray in small **steps** and compares its position with the depth of the picture. When the ray ends up behind something, it has probably hit it, and SSR copies the color from there.

Everything that moves is included, and it lines up perfectly. But SSR only knows what is **on the screen**:

- **Outside the picture.** Look down into the puddle and the hero goes off the top of the screen. He is still hanging there, but SSR has nowhere to copy him from.
- **Hidden.** The camera doesn't see the back of the taxi or what is behind it, so SSR doesn't either.

Turn on "Show what SSR can't see" and the missing parts are colored. Games fill them with a cubemap and soften the transition. That is why reflections in many games fade near the edge of the screen when you move the camera.

### Ray tracing

Here the ray doesn't travel through the picture but through **the scene itself**. The program looks for the first triangle it hits, then calculates the light there, including the shadow. It makes no difference whether that spot is on the screen.

So that it doesn't have to check every triangle, the scene is sorted into boxes inside boxes (a **BVH**). If the ray misses a big box, it skips everything in it. RTX and RX cards from the 6000 series on have special hardware for this. The demo does the same job in an ordinary shader, so it runs on other cards too.

### Planar reflections

Older games often drew the whole scene again, flipped upside down under the floor. The result is perfect, but it works for only one flat surface and almost doubles the work. It is still used for mirrors in bathrooms.

### Roughness

Still water is smooth, so every ray bounces the same way and the picture is sharp. On rough asphalt the rays scatter, so the reflection is blurry. The further an object is from the surface, the blurrier it gets. Raise the roughness and compare the hero's head with the thread above him.

## Puddlegate

In 2018, just before _Marvel's Spider-Man_ came out, players noticed that a scene had smaller puddles than in the trailer from a year earlier. They accused the studio of making the graphics worse, and the argument was named "puddlegate". Insomniac replied that only the size of the puddles had changed, not the quality. A month after release they added puddle **stickers** to photo mode, so that anyone could put in as many as they liked.

## Performance cost

- **Cubemap:** almost free.
- **SSR:** medium. It depends on the resolution, the number of steps and how much of the screen is shiny. Many games calculate it at half resolution.
- **Ray tracing:** high. It also uses more video memory, because the boxes have to be stored and updated for everything that moves.

Our street is small, so all the methods can run fast. In a real game with millions of triangles, the gap is much bigger.

## When to use it

- **For most players,** SSR on medium or high is the best balance.
- **In wet cities and glass interiors** reflections are noticeable, so ray tracing makes sense there if you have frames to spare.
- **In forests and deserts** there is almost nothing shiny. Lower the setting and you will hardly see a difference.
- **In competitive games** set it to low. A reflection rarely helps, and it costs frames.
- **If reflections flicker or disappear while you turn the camera,** that is SSR's normal flaw, not a fault in your card.
