## What it is

This setting decides how the game shares the screen with everything else on your computer. Almost every PC game offers the same three options:

- **Windowed.** The game is an ordinary window with a title bar. You can move it, and the desktop stays visible around it.
- **Borderless** (also **Borderless Windowed** or **Windowed Fullscreen**). It's still a window, but without a frame and exactly as large as the screen. It looks like full screen.
- **Fullscreen** (also **Exclusive Fullscreen**). The game takes over the whole monitor, and Windows steps aside.

The last two look the same in a screenshot. You only notice the difference when you press **Alt + Tab**, when a message arrives, or when you play something where every millisecond counts. Consoles don't have this setting, because there the game always has the whole screen.

## How it works

### Who sends the image to the monitor

Windows usually doesn't let programs draw straight to the screen. Every window draws its own picture, and a part of Windows called the **compositor** (Desktop Window Manager, DWM) puts them all together into one image, with the taskbar, shadows and notifications, and sends it to the monitor.

- **Windowed:** the game goes through the compositor like any other window. The finished frame waits for the next time Windows puts the image together, which can add up to about one refresh of delay. On a 60 Hz monitor that's up to 16.7 ms, and on 144 Hz up to 7 ms.
- **Exclusive fullscreen:** the compositor is left out. The game's frame goes straight to the monitor, so this is the shortest path.
- **Borderless:** it used to go through the compositor too. Since Windows 10, when nothing is on top of the game, Windows can let its frames through directly (this is called **independent flip**). As soon as something covers the game, like a message or another window, it goes back to the ordinary path.

### Why Alt + Tab is slow in full screen

In exclusive mode the game can also change the monitor's **resolution** and refresh rate. When you leave the game, all of that has to be returned to the desktop's values, and the monitor needs a moment to adjust. That's the black screen you see in the demo. Many games also pause, and older ones could even crash at that moment.

With the other two modes nothing is handed over. Another window simply comes to the front, and the game keeps running behind it.

### What happens with the resolution

- **Windowed:** the resolution is the same as the size of the window. A lower resolution means a smaller window, not a blurrier image.
- **Fullscreen:** the monitor or the graphics card stretches the lower resolution over the whole screen.
- **Borderless:** the window is always as large as the screen. Some games draw at a lower resolution and stretch the image themselves, while others lock the resolution to the desktop's and offer render scale or upscaling instead.

### Today the line is blurry

Games that use **DirectX 12** don't have the old exclusive mode at all: their "Fullscreen" is in fact a borderless window with the direct path. Windows also does something similar with many older games through **fullscreen optimizations**. That's why "Fullscreen" in a new game often switches with Alt + Tab right away, without a black screen.

The button at the bottom of the panel that shows this demo over your entire screen works in the same way. Browsers can't take over the monitor, so they open a borderless window.

## Performance cost

The frame rate is almost the same in all three modes. Borderless and windowed use a bit more video memory and power because the desktop is still being drawn, but on an ordinary computer that's a difference of around one percent or less.

The real difference is **input lag**, and it's the largest in windowed mode: up to about one refresh. Windows 11 has an option called **Optimizations for windowed games** that gives windowed games the direct path too, and then the difference mostly disappears.

There's one more thing to watch for: if you have two monitors with different refresh rates, a video on the second one can sometimes make the game stutter when it isn't in fullscreen. This was common in older versions of Windows and is rare today.

## When to use it

- **Borderless** is the best choice for most people: it looks like full screen, Alt + Tab is instant, and on newer versions of Windows it's about equally fast.
- **Fullscreen** for competitive games, for older games (DirectX 9 and 11), and when you want to lower the resolution and keep the image over the whole screen.
- **Windowed** when you want to see something else at the same time, like a guide or a chat, or when a game has a problem starting in full screen.
- **If the game stutters or feels slow to respond** in borderless mode, try fullscreen first. It costs nothing, and you can go back right away.
- **If G-Sync or FreeSync doesn't work**, check whether it's turned on for windowed games too, or use fullscreen.
- **Alt + Enter** switches between windowed and fullscreen in many games, even when you can't get to the menu.
