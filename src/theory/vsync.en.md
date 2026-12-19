## What it is

A monitor doesn't change its picture all at once. It draws it line by line, from top to bottom, a fixed number of times per second: 60 times on a 60 Hz monitor, 144 times on a 144 Hz one. The graphics card works at its own pace and finishes frames whenever it can.

If a new frame arrives while the monitor is halfway down, the top half of the screen shows the old frame and the bottom half the new one. When the camera moves quickly, the two halves don't line up and the picture looks cut. That's called **screen tearing**.

**V-Sync** (vertical synchronization) makes the graphics card wait: a new frame may only be shown when the monitor starts a new picture from the top. The tearing disappears, but waiting costs some responsiveness, and sometimes a lot of FPS.

## How it works

The graphics card keeps at least two pictures in memory. The monitor reads the **front buffer**, while the next frame is drawn into the **back buffer**. When the frame is done, the two swap. V-Sync decides when that swap may happen.

- **Off.** The buffers swap as soon as the frame is done, wherever the monitor happens to be. Every frame is shown as early as possible, but almost every swap leaves a tear.
- **On.** The swap waits for the short break between two refreshes (the **vertical blank**). Every refresh shows one whole frame.
- **Adaptive.** It behaves like On while the game keeps up with the monitor. When a frame is late, it is shown immediately, with a tear, instead of waiting for the next refresh.

**Why the FPS can drop by half.** With two buffers, the graphics card has nowhere to draw while a finished frame is waiting. Say the monitor refreshes every 16.7 ms and a frame takes 18 ms. It misses its refresh by a hair, waits for the next one, and is shown after 33.3 ms. A game that could run at 55 FPS now runs at 30. Set the demo to 60 Hz and 55 FPS and switch between On and Adaptive to see it.

**Triple buffering** adds a third picture, so the card can start on the next frame while the finished one waits. The FPS no longer falls straight to half, but some frames stay on screen longer than others, so motion can look uneven. It also uses a bit more memory. The demo uses two buffers.

**Variable refresh rate** (G-Sync, FreeSync, VRR) turns the idea around: the monitor waits for the graphics card. It starts a new refresh when a frame is ready, so there is no tearing and almost no waiting. It works only within the monitor's range, for example from 48 to 144 Hz.

**The demo** draws the tearing itself, on a simulated monitor. Your real browser is always synchronized with your real monitor, so real tearing can't be shown on a web page. In slow motion, the white line is the place the monitor is drawing right now, the strip on the left shows which frame each part of the picture comes from, and the red arrows on the right mark the tears.

## Performance cost

V-Sync needs almost no extra work, but it changes how many frames you see:

| Game could run at | V-Sync off | V-Sync on, 60 Hz | Adaptive, 60 Hz |
| ----------------- | ---------- | ---------------- | --------------- |
| 120 FPS           | 120        | 60               | 60              |
| 60 FPS            | 60         | 60               | 60              |
| 55 FPS            | 55         | 30               | 55              |
| 35 FPS            | 35         | 30               | 35              |

It also adds **input lag**: the game reads your mouse at the start of a frame, and the finished frame then waits to be shown. At 60 Hz that is usually up to one refresh (16.7 ms), and more in games that queue several frames in advance. The faster the monitor, the shorter the wait. On the other hand, the card rests while it waits, so it uses less power and runs cooler and quieter.

## When to use it

- **Monitor with G-Sync, FreeSync or VRR:** turn that on first. Many players then keep V-Sync on in the driver and limit the FPS a few frames below the refresh rate, so the game never leaves the monitor's range.
- **Slower, story-driven games:** turn it on if your FPS stays above the refresh rate. The picture is calm and the lag is hard to notice.
- **Competitive shooters:** turn it off. A small tear is less of a problem than a late reaction.
- **FPS that hovers around the refresh rate:** use Adaptive, or lower the graphics settings until the FPS stays above it.
- **FPS far below the refresh rate:** turn it off, or limit the game to a number that divides evenly, such as 30 FPS at 60 Hz.
- **144 Hz and faster:** tears are still there, but each one lasts a shorter time, so many players no longer notice them.
