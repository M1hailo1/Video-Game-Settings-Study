## What it is

An analog stick should rest exactly in the middle when you let go of it. In practice it never does. Springs aren't perfect, and after months of playing the stick comes to rest a little to one side. The game can't tell that from a light push of your thumb, so the camera starts turning by itself or the character walks without you. That's called **stick drift**.

The **dead zone** is a small area around the middle of the stick where the game ignores all movement. If the stick rests inside it, nothing happens. Only when you push it past the edge does the game start to react.

The setting is usually a slider, often separate for the left stick (movement) and the right stick (camera). A small zone gives you more precision, but the drift may show. A large one hides even a badly worn stick, but you have to push further before anything happens.

## How it works

The controller reports the position of each stick as two numbers, left–right and up–down, from -100% to 100%. The game passes them through the dead zone before it uses them.

**Shape.** There are two common ways to decide what counts as "near the middle":

- **Radial (round).** The game measures how far the stick is from the middle, in any direction. Every direction behaves the same. This is the better choice for aiming.
- **Axial (per axis).** Each direction is checked on its own: if the stick is only slightly up or down, that part is dropped. The zone looks like a cross. An almost horizontal push becomes perfectly horizontal, so slightly slanted movements **stick to the axes**. That's useful when you want to walk straight, but it gets in the way when you follow a target diagonally. Watch the teal trail in the demo while the stick goes round in a circle.

**What happens at the edge.** With a 25% zone, the first tilt the game notices is 25%. If it simply used that number, the camera would jump from standing still straight to a quarter of its speed, and slow, fine aiming would be impossible. Good games therefore **rescale** what is left: the edge of the zone becomes 0% and full tilt stays 100%. The graph in the demo shows the difference: a line that starts from zero, or one with a step in it.

**Outer dead zone.** Some games have a second zone at the far edge. A worn stick may never reach a full 100%, so everything above about 95% counts as full tilt. Otherwise you could never turn or run at full speed. The demo leaves this one out.

**Why sticks drift.** Most controllers read the stick with small sensors in which a contact slides over a resistive track (**potentiometers**). The track wears out and dust gets in, so the reading moves away from the middle. Newer **Hall effect** and **TMR** sticks measure a magnet's field without any contact, so there is nothing to wear down in the same way. They still need a small dead zone, because the spring isn't perfect either.

**The demo** uses three made-up sticks that rest 3%, 12% and 22% away from the middle. The simulated thumb lets go, nudges the stick, pushes it almost sideways and then goes round in a circle. If you connect a real controller and move its right stick, the demo reads it directly, so you can see where your own stick rests.

## Performance cost

None. It's a few calculations per frame on two numbers.

It can affect how fast the game **feels**, though. With a large dead zone, your thumb needs a moment longer to leave it, so every movement starts slightly later.

## When to use it

- **Find the smallest value without drift.** Let go of the stick and lower the dead zone until the camera starts to move by itself, then raise it by 2 or 3%. That is the best value for your controller.
- **New controller:** 5 to 10% is usually enough.
- **Older controller:** 10 to 20%. If you need more than about 25%, it's time to clean, repair or replace the stick.
- **Shooters:** keep the right stick's zone as small as you can. Aiming is made of tiny movements, and those are exactly what a dead zone removes.
- **Left stick:** it can be larger, because walking needs less precision than aiming.
- **Check it again every few months.** Sticks wear slowly, so a value that was right last year may not be enough today.
