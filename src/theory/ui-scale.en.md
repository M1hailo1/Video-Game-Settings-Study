## What it is

This setting changes the size of everything the game draws over the image: menus, text, the map, icons and the health bar. In games it's called **UI Scale**, **HUD Scale** or **Text Size**. Some games have one slider for everything, and better ones separate the text from the rest of the interface.

It's one of the most requested accessibility options. It helps people with poor eyesight, but also everyone who plays on a TV or on a small screen.

## How it works

### Why the same text is sometimes too small

Developers make a game while sitting close to a big monitor. When the same image ends up on a TV across the room, the text takes up the same part of the screen, but the whole screen looks smaller from your seat.

So what matters isn't how many pixels a letter has, but **how big it looks to the eye**. That's measured as an angle, in **arcminutes** (1/60 of a degree). A person with normal eyesight can barely make out a letter of 5 arcminutes, and for comfortable reading it should have about 20. In the demo you can see that number for the smallest text in the game.

The size, the distance and the screen work together:

- From twice as far, the text looks twice as small.
- A screen twice as big makes it twice as large.
- That's why at 100% the text is fine on a monitor, but too small on a TV three meters away and on a phone.

### How the interface gets bigger

The game multiplies the size of every element by the same number and then arranges them again. Elements are **anchored** to the edges: the map stays in its corner and grows toward the middle.

Letters aren't stretched like a picture, because they would be blurry. The game draws them again in the new size, so they stay sharp.

### What you lose

There isn't more space on the screen. A bigger interface covers more of the game, and fewer items fit into a menu, so you have to scroll more. Long texts can also stick out of their boxes if the developers didn't test them. That's a common problem in translated games, because a sentence in another language can be much longer.

### Interface and resolution

If a game draws its interface in a fixed number of pixels, on a 4K screen it will be half the size it is on 1080p. Newer games adjust it to the resolution by themselves, but in some older ones this slider is the only solution. If you lower the render scale, the interface usually stays sharp, because it's drawn separately in full resolution.

## Performance cost

None that you could notice. The same elements are drawn, only bigger.

## When to use it

- **On a TV** start from 150% and increase it until you can read everything while leaning back.
- **On a handheld console or a phone** choose a larger size as well, because the screen is small even though it's close.
- **On a monitor** 100% is usually enough. If you catch yourself leaning toward the screen, increase it.
- **In competitive games** many players choose a smaller interface to see more of the field, but the map and the health still have to be readable at a glance.
- **If the game doesn't have this option**, a lower resolution sometimes makes the interface bigger, but it makes the image blurry too.
