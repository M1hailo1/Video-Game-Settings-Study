## What it is

**Dynamic range** is the difference between the quietest and the loudest sounds in a mix. Loudness is measured in **decibels** (dB), a scale where every 10 dB more sounds about twice as loud. In a film or a game mixed for a cinema, an explosion can be 30 dB or more above a whisper, so it sounds roughly eight times as loud. That contrast is what makes explosions feel huge.

It only works in the right room. On good speakers in a quiet room, both ends can be heard clearly. On TV speakers, a laptop, or late at night when you have to keep the volume low, it causes the classic problem: you turn the volume up to understand the dialogue, and the next explosion is far too loud. Then you turn it down and miss the next line.

The **Dynamic Range** setting chooses how much of that contrast the game keeps. It is often a list of presets, such as **Wide / Medium / Narrow**, **Home Theater / TV / Headphones** or a **Night Mode** switch. TVs, AV receivers and Windows (**Loudness Equalization**) have similar settings of their own.

## How it works

A game doesn't keep several mixes. It plays all its sounds into one mix and runs it through a **compressor** at the end, which automatically turns the volume down when the sound gets loud.

1. **Threshold.** Below this level the compressor does nothing. The quiet sounds pass through untouched.
2. **Ratio.** Above the threshold, the sound only rises by part of the amount. At 4:1, a sound that goes 8 dB over the threshold comes out only 2 dB over it. A compressor with a very high ratio, such as 20:1, is called a **limiter**: almost nothing gets past the threshold.
3. **Attack and release.** How quickly the compressor reacts when a loud sound starts (a few milliseconds), and how quickly it lets go when it ends (a few hundred milliseconds). If it lets go too slowly, everything right after an explosion stays too quiet. If it lets go too fast, the volume audibly "pumps".
4. **Makeup gain.** Now that the loudest parts are lower, the whole mix is turned back up. This is what makes the whispers louder. The loud parts stay about where they were, while the quiet ones come closer to them.

In the demo, the graph shows the level before the compressor in grey and what you hear in colour. On **Wide** the two lines are the same and the gap between the explosions and the whispers is about 30 dB. **Medium** lifts the whispers and shrinks the gap to about 15 dB, and **Night** compresses so hard that only about 8 dB are left. Watch "Compressor turning down by" jump at every explosion.

Compression has a price. The sound gets flatter: explosions lose their punch, and in a game it gets harder to judge how far away something is, because a distant sound and a close one end up nearly the same loudness. Quiet noise, such as wind or the hum of the background, gets louder too.

## Performance cost

None worth mentioning. A compressor does a few calculations for each sample of sound, and the game runs only one of them over the whole mix. Even a weak processor handles it without any measurable effect on the frame rate. The setting is purely about how you want the game to sound.

## When to use it

- **Wide** with good speakers or headphones, in a quiet room, at a normal volume. This is the mix the sound designers intended.
- **Medium** (often "TV") on TV or laptop speakers, or in a room with some background noise.
- **Night** when you play late, need to keep the volume low, or are in a noisy place such as a train. It's also a good choice if you find dialogue hard to understand.
- **Look after your ears.** If you turn the volume up on Wide just to hear the dialogue, the loud parts can reach levels that damage your hearing over time, especially on headphones. Use a narrower range instead.
- **In competitive games** some players use a narrower range, so quiet footsteps are louder, while others prefer Wide, because it is easier to judge how far a sound is. Try both.
