## What it is

**Frame generation** adds made-up frames between the ones the game has really drawn. The game draws 60 frames per second, the graphics card adds one between every two, and the screen shows 120. Motion looks smoother, but the game itself doesn't run any faster.

In the menu you'll find it as **DLSS Frame Generation** (NVIDIA), **FSR Frame Generation** (AMD) or **XeSS Frame Generation** (Intel). Next to it there's sometimes a multiplier:

| Multiplier | Generated frames between two real ones | From 60 real FPS | Share of made-up pictures |
| ---------- | -------------------------------------- | ---------------- | ------------------------- |
| 2x         | 1                                      | 120              | 50%                       |
| 3x         | 2                                      | 180              | 67%                       |
| 4x         | 3                                      | 240              | 75%                       |

## How it works

### Two frames and the path between them

If the card only blended two pictures, you'd see everything twice, half transparent. That's why it has to know **where each thing was going**:

1. **The game draws two real frames.** With each of them it also delivers **motion vectors**: how far every pixel has moved since the previous frame. Upscaling uses the same data.
2. **The vectors are moved to the middle.** If a post has moved by 20 pixels, in the frame halfway between it should be at the tenth pixel.
3. **Colors are taken from both frames.** Each pixel follows its vector backwards into the older frame and forwards into the newer one, and the two colors are mixed.
4. **Gaps are filled in.** When the car moves away, it uncovers a part of the road that can be seen in only one of the two frames. At the edges of the screen some things aren't in both frames either. There the card has to guess.

### Where it goes wrong

Pause the demo and go through the pictures one by one. The errors are always in the same places:

- **Wheels.** A vector is a straight line, and a wheel turns in a circle. If it makes half a turn between two frames, the straight path goes right through its middle, and the wheel falls apart.
- **Shadows.** The vector says how the **road** moves, not the shadow on it. So the car's shadow is dragged back along with the asphalt and appears twice.
- **Edges of moving things**, where the background is uncovered.
- **The game's interface.** If the speedometer is already in the picture, the card thinks that it's painted on the grass behind it and drags it along. That's why good games add the interface **after** generation.

The more real frames there are, the less everything moves between them, and the smaller the errors. Compare 15 and 60 FPS in the demo.

### Where AI comes in

DLSS doesn't rely only on the game's vectors. It also compares the two pictures and looks for movement in them (_optical flow_), so it can follow shadows and reflections too. A **neural network** then decides which data to trust. FSR 3 also uses optical flow, but with hand-written rules, while newer versions of FSR and XeSS use a network as well.

### Why the response isn't faster

A frame in between can be made only when **both** real ones exist. So the card finishes a new frame, but doesn't show it right away: first come the generated ones, and only then the new one. Look at the slanted lines in the demo: with generation on they're longer.

| 30 real FPS | Shown   | Lag in the demo |
| ----------- | ------- | --------------- |
| Off         | 30 FPS  | 33 ms           |
| 2x          | 60 FPS  | 50 ms           |
| 4x          | 120 FPS | 58 ms           |
| Real 60 FPS | 60 FPS  | 17 ms           |

The generated frames also know nothing about your last move. If you press the brake, they still show the old path. That's why 60 generated FPS looks like 60, but feels like 30 or a bit worse.

To make up for some of the lag, games turn on **NVIDIA Reflex**, **AMD Anti-Lag 2** or **Intel XeLL** together with frame generation. They prevent frames from waiting in a queue, and they also work without frame generation.

### In the game or in the driver

There's also a version that works in every game, from the driver or a separate program: **AFMF** (AMD), **Smooth Motion** (NVIDIA) and **Lossless Scaling**. They don't get motion vectors or a separate interface from the game. They have only the finished picture, so they make more mistakes. If the game has its own option, use that one.

### About this demo

The frames in the demo really are generated on your graphics card, from two drawn frames and their motion vectors. It's **our simplified version**, without optical flow and without AI, so the shadow and the wheels look worse than in DLSS or FSR. The _Errors_ view additionally draws the real frame for that moment and compares them, which a game can't do.

The lag is calculated, not measured. The demo also ignores the time that the generation itself takes.

## Performance cost

A generated frame is much cheaper than a real one, but it isn't free. The card spends a few milliseconds or less on each, and that time is taken away from the game. So 60 FPS often becomes about 100 to 110 instead of 120, because the number of **real** frames drops a little, to 50 or 55. The lag grows because of that too.

- **If the processor is the bottleneck**, frame generation helps the most: the card has spare time, and the processor doesn't take part in the generated frames.
- **If the graphics card is already at 100%**, the gain is smaller. Turn on upscaling first.
- It takes a few hundred megabytes of **video memory**. If the memory is already full, the game may start to stutter.

## When to use it

- **First get at least 60 real FPS**, with upscaling or lower settings. Below that the errors are bigger and the lag is unpleasant. Frame generation makes a good game smoother, but it doesn't rescue a slow one.
- **You need a fast screen.** On a 60 Hz screen there's nowhere to show the extra frames. 2x makes sense from 120 Hz, and 4x from 240 Hz.
- **In slower single-player games** it's an excellent option, especially with ray tracing.
- **In competitive games** leave it off. There the response matters more than smoothness.
- **With a controller** the lag is less noticeable than with a mouse.
- **Turn on Reflex or Anti-Lag** if the game doesn't do it by itself.
- **When comparing FPS numbers**, check whether generated frames are counted. 120 FPS with generation isn't the same as 120 real FPS.
