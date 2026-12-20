## What it is

On the first launch many games show a black screen with a logo and say: "Move the slider until the logo is barely visible." They ask because every screen is different, and so is the light in every room. A scene that's mysteriously dark for the artist in the studio can be just a black rectangle on your monitor.

The slider is usually called **Brightness** or **Gamma**, and the names are often mixed up: what's called Brightness in a game is almost always gamma. The difference matters, because they don't do the same thing to the image. Some games also offer **Contrast**.

## How it works

Every pixel has a tone between 0 (black) and 1 (white). These settings change that number right before the image goes to the monitor. The graph in the demo shows it: the tone that the game drew is at the bottom, and what it turns into is on the left side. The dashed line means "no change".

### Gamma

Gamma raises the tone to a power. Black (0) and white (1) stay where they are, and everything **in between** moves. With a higher gamma the line bends upward and dark tones get brighter the most: you can see into the shadows, and the sky doesn't burn out.

The name comes from the old tube monitors. If you sent them half the signal, they didn't give off half the light but only about a fifth, because the light followed the signal to the power of about **2.2**. Images have been stored with that in mind ever since. It turned out to be useful too, because our eyes tell dark tones apart much better than bright ones, so more of the 256 levels go to the dark ones.

In the demo 1 means "no change" and a higher number is brighter. Some games show the monitor's value instead, usually 2.2, and there a higher number can mean a **darker** image. It's best to trust your eyes.

### Brightness

Real brightness adds the same amount to every tone, so the whole line moves up or down. Black is no longer black but gray, and the brightest tones hit the ceiling: everything that would go above 1 becomes the same white, and the clouds in the doorway disappear. That's called **clipping**. In the opposite direction the same thing happens to dark tones, which turn into solid black.

### Contrast

Contrast moves tones away from the middle: dark ones get darker and bright ones brighter. A little of it makes the image livelier, and a lot of it cuts off both ends. Less than 100% makes everything gray and flat.

The numbers under the options show how many pixels were lost at each end. A detail that ended up in pure black or pure white can't be brought back by anything later, not even by the monitor.

### Why the room matters

A screen can't show anything darker than the light that bounces off it. In a dark room black really is black. If the sun shines on the screen, the reflection covers the darkest tones, and with them everything hidden in the shadows. Choose "Sunny" in the demo and try to find all three guards. That's why a setting that's perfect at night is too dark during the day.

### How calibration works

The logo is drawn in a tone just above black. If you can't see it, your screen and room swallow the dark tones, so gamma has to go up. If you see it clearly, the shadows are too bright and the game loses its mood. "Barely visible" is the point where nothing is lost and black is still black.

## Performance cost

None. It's a tiny calculation for each pixel, which the game does anyway when it prepares the image for the screen. No setting here changes the frame rate.

The only cost is quality, and only if you go too far. An ordinary screen has 256 levels per color, so strongly brightened dark parts can show stripes (**banding**), because a few levels were stretched over a wide range.

## When to use it

- **Set up the monitor first**, then the game. If the monitor itself is badly adjusted, every game will look wrong.
- **Do the calibration at the time and in the light in which you usually play**, and repeat it if the room changes.
- **If it's too dark, raise the gamma**, not the brightness. You'll see into the shadows without turning black into gray.
- **In competitive games** many players raise gamma more than the artist wanted, so that nobody can hide in the dark. It looks worse, but it helps.
- **In horror games** resist the temptation. The darkness is part of the game, and with high gamma a scary cellar becomes a gray hallway.
- **If you turned HDR on**, these settings often don't apply, and the game has separate ones for HDR.
