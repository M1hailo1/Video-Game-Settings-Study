## What it is

This setting changes how much the camera moves on its own, without your mouse. There are two different effects behind it:

- **Camera shake**: a short jolt after an explosion, a hit or a gunshot.
- **Head bob**: constant swaying in the rhythm of your steps, mostly in first-person games.

Both exist for impact. An explosion that doesn't move the picture feels weak, and walking without bob feels like gliding.

## How it works

### An impact that fades

The game remembers one number: the strength of the impact. An explosion raises it, and then it slowly returns to zero. A closer explosion adds more than a distant one.

The demo squares that number before moving the camera. Small hits stay small, and a big jolt ends softly. On the graph, the dashed line shows the limit and the solid line shows where the camera really is.

### Movement or rotation

The camera can **move** or it can **turn**, and the difference is large:

- Moving by 9 cm shifts a target 20 meters away by the same 9 cm. You barely see it.
- Turning by only 2.6 degrees shifts the same target by about 90 cm.

That is why rotation feels much stronger and hurts your aim much more. Turn on "Crosshair", pick one kind and then the other, and compare the "Miss at 20 m" row.

### Why some shake looks cheap

The easiest way is to make the camera jump to a random spot each time. The picture then flickers, and your eyes can't follow it.

A better way is **smooth noise** (Perlin noise, for example). It is just as unpredictable, but neighboring values are similar, so the camera glides instead of jumping.

### Bobbing in step

Two steps make one cycle. During it, the head goes down and up twice, but left and right only once. So the game uses two waves, one twice as fast as the other.

The rhythm depends on the distance covered, not on time. That is why the bob speeds up by itself when you run and settles when you stop.

### Why it makes some people sick

Your eyes see your head swaying, while your inner ear reports that you are sitting still. The brain gets two opposite messages, and some people feel nausea. What lasts bothers people the most, and that is exactly what head bob does.

When you really walk, you hardly notice the bob, because your eyes correct for the movement of your head. Birds do it with the whole head: look at the canary in the cage. The cage and the body swing, but the head stays in place.

A **dot in the middle of the screen** helps some people, because it gives the eyes something that stays still.

## What games call it

- **Camera Shake** or **Screen Shake** is the shake.
- **Head Bob**, **Camera Bob** or **Camera Sway** is the bob.
- **Camera Movement** or **Reduce Motion** sometimes changes both at once.
- **Weapon Bob** is the swaying of the weapon in your hands. It often stays even when camera bob is off, like the cage in the demo.
- **Persistent Dot** or **Center Dot** is the dot in the middle, usually among the accessibility options.

## Performance cost

None. The camera is placed every frame anyway, and this only adds a few calculations. Change it for comfort, not for frames.

## When to use it

- **If games make you feel sick,** turn off the bob first, then the shake. A wider field of view also helps, and so does turning off motion blur.
- **In competitive games,** turn off everything you can. A target is easier to follow when the picture is still.
- **In story games and horror,** keep at least a low amount, because the impact is part of the game.
- **If the game has only one slider,** 30 to 40 percent is a good start: you feel the hits, and the picture stays readable.
