## What it is

Games love to talk in colors: your team is green, the enemy is red, a green circle heals you and a red one hurts you. For a player who is **color blind**, some of those colors look almost the same, and the message is lost.

A **colorblind mode** changes the picture so that the important colors are easy to tell apart again. Depending on the game, it's a filter over the whole screen, a different set of colors for teams and items, or extra shapes and icons.

This isn't a rare problem. About **1 in 12 men and 1 in 200 women** of Northern European descent have some form of color blindness; the share is lower in most other populations. In a match with ten players, there's a good chance that at least one of them sees colors differently. Very few see only in black and white. Most see plenty of colors, just fewer than others do.

## How it works

The eye sees color with three kinds of cells called **cones**. Each kind is most sensitive to a different part of the light, roughly red, green and blue, and the brain compares their signals. If one kind is missing, part of that comparison is gone, and colors that differ only in that part look the same.

| Type         | Cones affected | What gets mixed up                          | How common      |
| ------------ | -------------- | ------------------------------------------- | --------------- |
| Protanopia   | Red            | Red, green and brown; red also looks darker | About 1% of men |
| Deuteranopia | Green          | Red, green and orange; blue and purple      | About 1% of men |
| Tritanopia   | Blue           | Blue and green; yellow and pink             | Very rare       |

Names that end in **-anopia** mean the cones are missing. Names that end in **-anomaly** mean they work, but their sensitivity is shifted. That weaker form is much more common: deuteranomaly alone affects about 5% of men. The strength slider in the demo covers everything in between.

Games help in three ways, and you can try each one in the demo:

- **Filter over the whole picture.** The game works out which part of each color the player can't see and moves it into colors they can. Red that would be lost gets a bit of blue, for example. A developer can add this to a finished game quickly, but it also changes the sky, the grass and people's skin. And because there are only so many colors to go around, fixing one pair can spoil another.
- **New colors for what matters.** The game changes only the colors that carry meaning. Blue and orange are the usual choice, because they stay different in both types of red-green color blindness. The best games let you choose each color yourself.
- **Shapes, icons and text.** A cross above an enemy, a plus in the healing zone, stars for rare items. The meaning no longer depends on color at all, so it works for every kind of vision, and also on a bad screen or in bright sunlight.

This is how different a teammate and an enemy look in the demo. Below 10, the two colors are almost the same:

| Eyes         | No help | Filter | New colors |
| ------------ | ------- | ------ | ---------- |
| Protanopia   | 20      | 20     | 32         |
| Deuteranopia | 6       | 13     | 40         |
| Tritanopia   | 34      | 27     | 38         |

The filter helps with deuteranopia, but new colors help much more. With tritanopia red and green were never the problem, so there the filter even makes them slightly more alike. Its job is another pair: green and blue loot, which goes from 13 to 19.

**Brightness matters too.** Two colors that differ in brightness can be told apart even when their hue looks the same. That's why the new colors in the demo combine light and dark tones. It's also a good test for any design: if it still makes sense in black and white, it will work for everyone.

**The demo is an approximation.** It uses a well-known model of color blindness (Machado, Oliveira and Fernandes, 2009). Real eyes differ from person to person, and so do screens. It shows what the problem is like, but it isn't a medical test.

## Performance cost

None that you would notice. A filter is one short calculation per pixel at the very end of the frame. New colors and icons cost nothing, because the game draws the same things, only in a different color or shape.

## When to use it

- **If you're color blind,** start with the mode for your type. If you don't know your type, try all of them in a spot where you can see both teams, and keep the one where they differ the most.
- **If the game lets you choose colors,** use that instead of a filter. Pick one light and one dark color that you can tell apart at a glance.
- **Turn on shapes, icons and enemy outlines** whenever they exist. They help regardless of your type.
- **If the filter has a strength slider,** start low. Too much makes the whole picture look strange without helping any further.
- **If your game has no such mode,** Windows has its own color filters under Settings → Accessibility → Color filters. They change everything on the screen, but some games in exclusive full screen may ignore them.
- **Even with normal vision,** a different enemy color can help. Many players switch it to yellow or purple simply because it stands out more against the map.
