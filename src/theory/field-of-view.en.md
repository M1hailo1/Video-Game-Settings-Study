## What it is

**Field of view** (FOV) is the angle of the game world that fits on your screen. At 60° you see a narrow slice straight ahead, like looking through a window. At 110° you also see a lot of what's beside you.

The screen itself doesn't get any bigger, so a wider view has a price: everything has to shrink to make room. A wide view shows more of the world, but each thing in it is smaller.

It's mostly a setting in first-person games, usually a slider between about 60 and 120 degrees. Many games have a second slider for the **weapon field of view** (viewmodel FOV). Third-person games often offer **camera distance** instead, which also shows more of the surroundings, but by moving the camera back.

## How it works

Every frame, the game projects the 3D world onto a flat screen. The field of view decides how wide the pyramid of space is that gets squeezed onto it. Everything inside is drawn, everything outside is skipped. The small map in the demo shows that pyramid from above: full dots are targets you can see, empty ones are nearby but outside the picture.

Changing the angle does four things at once:

- **You see more to the sides.** In a hallway, a target that has already left the screen at 60° is still visible at 110°.
- **Things ahead get smaller.** Compared with 90°, a distant target is about 1.7 times bigger at 60° and a little over half the size at 120°. This is exactly how zoom works: a sniper scope is just a very narrow field of view.
- **Speed feels different.** The running speed in the demo never changes, but at a wide angle the walls rush past the edges of the screen and it feels much faster. Racing games use this on purpose and widen the view a little as you speed up. Many shooters do the same when you sprint.
- **The edges stretch.** A flat screen can't show a wide angle without distortion. A ball in the middle looks round, but at the edge it turns into an egg: about 1.15 times wider than tall at 60°, 1.4 times at 90° and 2 times at 120°. Stand still in the demo and turn until a round lamp is at the edge.

The stretching isn't a bug. The picture would look right if your eye were so close to the monitor that the screen filled the same angle as the game's field of view. Nobody sits that close, so the edges look stretched.

**Horizontal or vertical?** The same number can mean different things. Some games measure the angle across the width of the screen, others from top to bottom, and some older ones use the width of an old 4:3 screen. On a normal 16:9 screen:

| Horizontal (16:9) | Vertical | Horizontal (4:3) |
| ----------------- | -------- | ---------------- |
| 60°               | 36°      | 47°              |
| 70°               | 43°      | 55°              |
| 90°               | 59°      | 74°              |
| 106°              | 74°      | 90°              |
| 120°              | 89°      | 105°             |

So "90" in one game can look like "106" in another. If you want the same view everywhere, first find out which angle the game measures. On an **ultrawide** monitor most games keep the vertical angle and add more picture at the sides.

**Weapon field of view.** If the weapon is drawn with the same wide angle as the world, it becomes small and oddly stretched. That's why many shooters draw it with its own, narrower field of view. Only the look of the weapon changes, not where the shots go.

**Motion sickness.** A narrow view on a screen close to your face is a common cause of nausea in first-person games. The game shows a small slice of the world, but stretches it over a large part of your vision, so every turn looks exaggerated. Widening the view often helps. It isn't the same for everyone though: for some people the fast motion at the edges of a very wide view is what makes them sick.

## Performance cost

Small to medium, and it depends on the game. The number of pixels stays the same, but a wider view has more objects in it, so the processor and the graphics card have more to prepare and draw. In a closed hallway you'll hardly notice it. In an open world or a big multiplayer match, going from 70° to 110° can cost a noticeable part of the frame rate.

This is also one of the reasons why console games used a narrow view for years: fewer objects on screen made it easier to keep a stable frame rate. The other reason is the distance from the TV.

## When to use it

- **On a monitor at a desk:** start around 90 to 100° horizontally. You sit close and the screen fills a large part of your vision, so a wider angle feels natural.
- **On a TV across the room:** 70 to 80° is usually enough. The screen looks small from the couch, and at a wide angle enemies would be tiny.
- **In fast multiplayer shooters:** 100 to 110° helps you notice enemies at the sides. Above that, distant enemies get hard to see and hit.
- **If you feel sick,** widen the view first, in steps of 5 to 10°. Turning off motion blur and camera shake helps too.
- **If you want a cinematic look** in a slow story game, a narrower view keeps characters and faces large and free of distortion.
- **Give yourself time.** Every change feels strange for the first half hour. Pick a value and keep it for a while, because your aim gets used to it as well.
