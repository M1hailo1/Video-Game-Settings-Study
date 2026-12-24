## What it is

Difficulty decides how much the game forgives your mistakes. Behind a single word like _Normal_ or _Hard_ there are usually dozens of numbers and rules that all change together, and games rarely tell you which ones.

The demo is a knife fight in the desert, one against four, with five of those rules out in the open.

## How it works

### The numbers

The simplest way to make a game harder is to give enemies more **health** and make their hits do more **damage**. It's cheap to make: the same enemies, just with different numbers.

It's also the way players complain about most. When an enemy only has more health, you do the same thing for longer. Players call such enemies **bullet sponges**.

### The behavior

The other way is to change what the enemies do:

- **How many attack at once.** In many action games enemies don't all rush at you, they wait for their turn. The game hands out a limited number of permissions to attack, often called **tokens**. In the demo, an enemy with a red circle has one, and an enemy with a yellow circle is waiting for it.
- **How long the warning lasts.** Before a strike, the enemy raises the knife. That's called **telegraphing**, and it gives you time to react. A person needs about a quarter of a second just to react to something they see, and then they still have to decide what to do.
- **How long they rest.** The break between attacks is your chance to strike.

Turn off the hidden rules in the demo and you'll see the fight the way a game normally shows it.

### What matters most

It depends on who's playing. These are the shares of fights won in our simulation, with 1000 fights for each number (the demo plays 200, so its numbers differ a little):

| Player   | Easy | Normal | Hard |
| -------- | ---- | ------ | ---- |
| Beginner | 100% | 26%    | 0%   |
| Average  | 100% | 92%    | 7%   |
| Expert   | 100% | 100%   | 54%  |

The same _Normal_ is almost a sure win for one player and mostly a loss for another. That's why no single level can suit everyone.

We also changed one rule at a time, from its Normal value to its Hard one. For the average player, the biggest differences came from the **shorter warning** and the **higher health**: they went from winning about 95% of fights to about 70%. Letting a third enemy attack changed almost nothing by itself, because every parried knife also opens up an enemy.

These players are simulated and simplified, so the numbers are only valid for this demo. Real studios do something similar, but they also test with real people.

### Adaptive difficulty

Some games change the difficulty while you play. _Resident Evil 4_ quietly makes enemies weaker when you struggle and tougher when you do well. _Left 4 Dead_ has a "Director" that decides when to send more zombies and when to let you rest.

In the demo, every hit you take lowers the level and every enemy you beat raises it. The beginner then wins about 90% of fights, and the expert, who never loses on Normal, sometimes does.

It has a downside too. Once players notice it, they can play badly on purpose to make the game easier, or feel that a win wasn't really theirs. That's why some games let you turn it off, and others never mention it.

## Performance cost

Practically none. The rules are just a few numbers. In some games a higher level also brings more enemies, and then the processor and the graphics card have a bit more work.

## When to use it

- **Start on Normal** if you're not sure. That's usually the level the game was designed around.
- **Pick Easy or Story** if you mostly care about the story, if you're new to this kind of game, or if you don't have much time.
- **Pick Hard** if you already know the genre and want to be forced to use everything the game offers.
- **Change it during the game** if it allows that. If you lose the same fight ten times and it's no longer fun, lower it.
- **Check what it affects.** Some games lock achievements or endings behind a level, or don't let you raise it again later.
- **Look for separate options.** More and more games let you change damage, parry timing or enemy health one by one. That helps players with disabilities the most, because they can make only the part that stops them easier.
