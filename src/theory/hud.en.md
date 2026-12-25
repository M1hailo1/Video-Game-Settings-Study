## What it is

The **HUD** (heads-up display) is everything drawn over the game: health, ammo, the map, the crosshair, objectives. The name comes from fighter jets, where the important data is projected onto glass in front of the pilot, so they don't have to look down at the instruments.

It's the same in games. A HUD exists so that you know what is going on without opening a menu. But each thing you add covers a bit of the picture and takes a bit of your attention.

## How it works

### Drawn last

The game first draws the world, then puts the HUD over it like a sticker. That is why it stays sharp even when the world is drawn at a lower resolution, and why effects such as motion blur don't touch it.

### Where the information can live

| Type          | Example                                             | Good for                         |
| ------------- | --------------------------------------------------- | -------------------------------- |
| On the screen | A health bar in the corner                          | Quick, exact reading             |
| In the space  | A marker above the objective, a name above a player | Showing where something is       |
| In the world  | A number on the weapon, the time on a watch         | Not breaking the atmosphere      |
| As an effect  | Red edges of the screen when you are hurt           | A feeling, without exact numbers |

The third type is called **diegetic**: the character could see it too. The best known example is _Dead Space_ from 2008. Health is a glowing tube on the spine of the suit, ammo is a hologram above the weapon, and a line on the floor shows the way. In _Ghost of Tsushima_ the wind blows towards your objective instead of an arrow.

A HUD like that needs a game built around it. The camera in Dead Space is behind the character's back exactly where the health is. In a first-person game you wouldn't see it at all.

### Dynamic HUD

A **dynamic** HUD shows an element only when it's useful: health after a hit, ammo while you are shooting, the objective when it changes. In quiet parts the screen is empty.

The price is uncertainty. If you want to check your health in a calm moment, there is nothing to look at. That is why good games show everything when you press a button, and never hide a value that is dangerously low.

### Attention

The eye sees sharply only in a small area in the middle, about as big as your thumbnail at arm's length. To read a number in the corner, you have to look away from the enemy for a moment. That's why the position matters as much as the size: the crosshair is in the middle, and what you rarely check is in the corners.

Try the **attention test** in the demo. You see each picture for one second, and the enemies draw your eyes too. Six rounds are too few for a scientific conclusion, but enough to notice which level you find easiest to read.

## Performance cost

Almost none. A HUD is a few pictures and some text. Rare exceptions are games where the map draws the world once again from above.

There is another cost, on **OLED** screens. If the same bright bar stays in the same place for hundreds of hours, it can leave a permanent trace (**burn-in**). A dynamic HUD or lower opacity reduces the risk.

## When to use it

- **Story games:** try the dynamic HUD, or turn off the map. You will look at the world more, and at the corner less.
- **Competitive games:** keep the health, ammo and minimap. Turn off only what you never look at, such as tips and button hints.
- **First hours in a new game:** leave everything on until you learn what the symbols mean, then remove things one by one.
- **Screenshots and videos:** turn it off, or use photo mode.
- **On a very wide monitor** look for the option that moves the HUD closer to the middle, so that you don't have to turn your head.
- **On an OLED screen** choose the dynamic HUD or lower the opacity if you play the same game a lot.
