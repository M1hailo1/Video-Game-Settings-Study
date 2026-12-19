## What it is

Without a limit, the graphics card makes as many frames as it can. As soon as one is done, it starts the next, even if your monitor will never show most of them. The card then works at full power all the time, gets hot, and its fans get loud.

A **frame rate limit** (FPS cap) sets the most frames per second the game may make. If a frame is ready early, the card rests until it's time for the next one.

It sounds strange to ask for fewer frames, but a limit often makes a game feel **better**. A steady 60 FPS can feel smoother than a number that keeps jumping between 60 and 110.

## How it works

The game divides one second by the limit to find out how long a frame should take:

| Limit   | Time per frame |
| ------- | -------------- |
| 30 FPS  | 33.3 ms        |
| 60 FPS  | 16.7 ms        |
| 120 FPS | 8.3 ms         |
| 144 FPS | 6.9 ms         |
| 240 FPS | 4.2 ms         |

If the limit is 60 and a frame is done after 10 ms, the game waits the remaining 6.7 ms. If the frame needs 20 ms, there is nothing to wait for. A limit can only slow the game down, never speed it up, so one that is higher than what your card can reach does nothing.

**Frame pacing.** Smoothness is not just how many frames there are, but how evenly they arrive. The graph in the demo shows how long each frame took. Without a limit the line jumps, because every view is a bit easier or harder to draw. With a limit the card can always keep, the line is flat.

**1% low.** The average hides short slowdowns. That's why tests also show the FPS during the slowest 1% of frames. The closer it is to the average FPS, the steadier the game. A good limit brings the two numbers together.

**Where the limit can be set:**

- **In the game.** Usually the best choice, because the game can wait before it reads your mouse and keyboard, so the lag stays low.
- **In the graphics driver** or a separate program. It works for almost every game, but often adds a little more lag.

**A limit is not V-Sync.** V-Sync lines frames up with the monitor's refreshes. A limit only counts time, so on its own it doesn't remove tearing.

**The demo** simulates the graphics card. Its power and temperature are made-up but realistic numbers, not readings from your computer, and the FPS counter in the corner belongs to the web page, not to the game on the monitor. The drive takes 8 seconds: an open field, then a forest that takes almost twice as much work. Your real monitor can't show more than its own refresh rate, so on a 60 Hz monitor you won't see a difference between 60 and 144.

## Performance cost

The limit itself costs nothing and frees the card from work you wouldn't see. Less work means less power, less heat and quieter fans. On a laptop, the battery also lasts longer.

A lower limit has its price, though. At 30 FPS every picture stays on the screen for 33 ms, so fast motion looks choppy and the game reacts later to your input.

When the card is **100% busy**, finished work can pile up in front of it, and the lag grows. A limit slightly below what the card can reach leaves it some room, so the game can react faster even though the FPS is lower.

## When to use it

- **Start from your monitor.** There is little point in going far above its refresh rate, except in competitive games.
- **Monitor with G-Sync, FreeSync or VRR:** set the limit about 3 to 5 FPS below the refresh rate, for example 140 on a 144 Hz monitor. That keeps the game from running past the highest rate the monitor can follow.
- **FPS that jumps a lot:** look at the lowest FPS in demanding parts and set the limit close to it.
- **Without VRR, choose a number that divides the refresh rate evenly:** 30 or 60 at 60 Hz, 48 or 72 at 144 Hz. Otherwise some frames stay on the screen longer than others.
- **Laptop on battery:** a limit of 30 to 60 FPS makes a big difference in heat and battery life.
- **Competitive shooters:** a high limit or none. More frames mean less lag, even above the monitor's refresh rate.
- **Menus:** if the fans get loud in the main menu, the game may be drawing a simple picture hundreds of times per second. A limit fixes that.
