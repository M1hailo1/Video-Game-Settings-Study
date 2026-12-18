## What it is

Everything you hear in a game falls into a few groups: **music**, **sound effects** (steps, shots, doors, weather, a hammer on an anvil) and **dialogue** (the characters' voices). Many games add more, such as **ambience**, **interface sounds** or **voice chat**. The **Volume Mix** settings give each group its own slider, plus a **Master** slider that turns everything up or down together.

The sound designers mix the game so that everything fits, but they can't know where you'll play. On TV speakers the music can drown out the voices, in a shooter you may want to hear steps more than the soundtrack, and some players simply prefer a quiet score. The sliders let you fix the balance for your situation. Some games offer presets for this too, such as **Balanced**, **Music** or **Dialogue first**.

## How it works

Inside the game, every sound is sent to a **bus**: a channel that gathers all sounds of one kind, like the faders on a mixing desk. Each slider controls the volume of one bus, and the buses then meet on the master bus, whose slider controls the end result.

1. **Each sound plays at its own level.** A whisper and an explosion are already mixed against each other inside the effects bus.
2. **The bus slider scales the whole group.** Turning Music to 50% makes every piece of music quieter by the same amount, without touching the dialogue or the effects.
3. **The master slider scales everything.** It comes after the others, so it changes how loud the game is overall without changing the balance.

**Sliders follow loudness, not signal strength.** Our ears hear loudness on a logarithmic scale, measured in **decibels** (dB). If a slider at 50% simply halved the signal, that would be only 6 dB quieter, and most of the slider's travel would hardly do anything. So games map the slider to a curve. In the demo, 50% is about 12 dB quieter, which sounds roughly half as loud, and 0% is complete silence (−∞ dB). The number next to each slider shows the value in dB.

Many games also **duck** the music and effects: they make them a little quieter whenever a character speaks, and bring them back afterwards. This keeps dialogue clear without you touching anything.

In the demo, each channel has a meter, and the ring above its source grows with its level. Try the Music preset: the lute fills the square and the villager becomes hard to understand. Switch to Dialogue, and every word is clear again.

## Performance cost

None. Changing the volume of a bus is one multiplication per sample of sound, the cheapest thing a computer can do with audio. The game mixes all its buses anyway, whatever the sliders say. Even turning a channel off completely doesn't save anything noticeable, because most games keep playing the sounds silently, so they're in the right place if you turn them back up.

## When to use it

- **Start with dialogue at 100%**, effects around 70 to 80% and music around 50 to 60%. That's close to how films are mixed: the voices on top, the world just below them and the music underneath.
- **Turn the music down in competitive games**, or off. Footsteps and reloads are in the effects bus, and they tell you much more than the soundtrack.
- **Turn the dialogue up or the music down** if you often switch subtitles on because you can't understand the characters.
- **Use Master to balance the game against other apps**, such as voice chat or music in the background. For the overall loudness, your system or headphone volume works just as well.
- **Don't set everything to 100%** to make the game louder. Many games are mixed to sound right with some of the sliders lower, and turning everything up can make the loud moments distort.
