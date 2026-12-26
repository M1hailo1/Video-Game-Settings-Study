## What it is

Mouse sensitivity sets how far the camera turns when you move the mouse. A higher number means the same hand movement turns you more.

No value is best for everyone. Low sensitivity makes precise aiming easier, and high sensitivity makes turning around faster.

## How it works

### From the hand to the camera

A mouse doesn't send centimeters, it sends **counts**. **DPI** says how many counts it sends while moving one inch, or 2.54 cm. A mouse at 800 DPI sends 800 counts.

The game multiplies every count by the sensitivity and turns the camera by a small angle. In the demo, that angle is 0.022 degrees at sensitivity 1. Many shooters use the same number, but not all.

### Why only the product matters

800 DPI with sensitivity 1 turns you as much as 400 DPI with sensitivity 2. That is why players compare **eDPI**, which is DPI multiplied by sensitivity.

There is still a difference in smoothness. At a higher DPI, the camera turns in smaller steps. From about 800 DPI up, people rarely notice it in practice.

### Centimeters for a full turn

Sensitivity 2 in one game is not the same as 2 in another, because each game uses its own angle per count. The fairest comparison is **how many centimeters the mouse travels for a 360 degree turn** (cm/360).

On the pad in the corner of the demo, the orange line shows exactly that. If it is longer than the pad, a full turn means lifting the mouse and putting it down on the other side.

### Why there is a compromise

Your hand has two limits:

- **It is not perfectly steady.** An error of half a millimeter is almost invisible at 65 cm for a full turn, but at 13 cm it can miss a small target.
- **It is not infinitely fast.** If turning around takes 30 cm, that takes time, and you may run out of pad.

Until you take over, the demo aims by itself, with a hand that has exactly those two limits. Turn on the comparison: both sides get the same hand movement, but the camera turns differently.

### Sensitivity while zoomed

Zoom enlarges the picture, so the same turn moves a target much farther across the screen. If the sensitivity stays the same, everything feels too fast.

That is why games have a separate sensitivity for aiming. When you choose "Matched", the demo lowers it by exactly as much as the zoom enlarged the middle of the picture. Movement around the crosshair then looks equally fast with and without zoom.

## What games call it

- **Mouse Sensitivity**, **Look Sensitivity** or **Aim Sensitivity** is the basic sensitivity.
- **ADS Sensitivity**, **Scope Sensitivity** or **Zoom Sensitivity** applies while you aim.
- **Horizontal / Vertical Sensitivity** separates left-right from up-down. Most players keep them equal.
- **Raw Input** reads the mouse directly, without the Windows settings. If the game has it, turn it on.

## Performance cost

None. It only matters that the game runs smoothly: when frames drop, the camera lags behind your hand, and the sensitivity feels wrong.

## When to use it

- **Start in the middle.** Between 25 and 50 cm for a full turn suits most shooter players.
- **If you keep overshooting targets,** lower the sensitivity. If you can't turn around in time, raise it.
- **Change it little by little,** by about ten percent, and give it a few days. Your hand has to get used to it.
- **When you move to a new game,** bring the cm/360, not the number on the slider.
- **Turn off mouse acceleration,** because with it the same movement doesn't always give the same turn.
