## What it is

Without acceleration, only **how far** you move the mouse matters. With it, **how fast** you move it matters too: a fast movement turns the camera more than a slow one, even though your hand covered the same distance.

The idea is to get both ends at once. A slow movement is precise, and a fast one turns you around without lifting the mouse.

## How it works

### A sensitivity that keeps changing

The mouse constantly reports how far it moved. From the distance and the time, the game works out the speed of your hand and picks the sensitivity from it. The graph in the corner of the demo shows exactly that: a slow hand is on the left, a fast one on the right, and the height of the line says how much the camera turns per centimeter.

Without acceleration the line is flat. With it the line rises, usually up to some limit.

### Why it gets in the way of muscle memory

When you repeat the same turn enough times, your hand remembers it as a movement of a certain length. With acceleration the length is no longer enough, you have to match the tempo too.

In the demo, the hand has learned a 10 cm movement that turns exactly 60 degrees at a medium tempo:

| Tempo           | Without acceleration | With acceleration |
| --------------- | -------------------- | ----------------- |
| Slow (1 s)      | 60°                  | 44°               |
| Medium (0.41 s) | 60°                  | 60°               |
| Fast (0.15 s)   | 60°                  | 106°              |

In a tense moment your hand moves faster than it did in practice, so the camera flies past the target.

There is one more consequence. If you move right quickly and come back slowly to the same spot on the pad, the camera doesn't return to where it started.

### Why the test turns off the light

While you can see the target, your eyes correct your hand and hide the error. In the dark, only what your hand remembers is left. Take the test with acceleration and without it, then compare the "Slow" and "Fast" columns. Some error stays even without acceleration, because hands aren't perfect either.

## Windows has its own acceleration

The mouse settings in Windows have an option called **Enhance pointer precision**. It is really mouse acceleration, and it is usually on from the start. On the desktop it can be useful.

Many games bypass it by reading the mouse directly, which is called **Raw Input**. If a game doesn't have that, the acceleration from Windows applies in the game too.

The demo also asks the browser for movement without that addition. If the browser doesn't support it, the acceleration from Windows can affect your test results.

## What games call it

- **Mouse Acceleration** is the most common name.
- **Raw Input** or **Raw Mouse Input** removes the influence of Windows. It doesn't have to turn off acceleration that the game adds itself.
- **Mouse Smoothing** is something else: it averages your movements, so the camera lags a little behind your hand. It is best turned off too.
- On controllers, a similar option is called **Look Acceleration** or **Turn Acceleration**, but there the camera speeds up while you hold the stick.

## Performance cost

None. It is one multiplication per mouse movement.

## When to use it

- **Turn it off for shooters.** Learning is easier when the same movement always gives the same turn.
- **Turn on Raw Input** if the game has it.
- **If you play on a small pad,** acceleration can help you turn around. Try a higher sensitivity first.
- **If you have used it for years and you hit your targets,** you don't have to change anything. Some excellent players use acceleration, but with a curve they set up themselves and leave alone.
- **After turning it off, give yourself a few days.** At first everything will feel too slow or too fast.
