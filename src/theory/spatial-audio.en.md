## What it is

With your eyes closed you can still tell where a sound comes from: a door on your left, steps behind you, a bird above you. You only have two ears, so your brain works this out from small differences between what each ear hears and from how your head and ears change the sound on its way in.

Ordinary **stereo** can only make a sound louder in one ear than in the other. That's enough for left and right, but a sound in front of you and the same sound behind you end up exactly the same, and a sound above you just sits in the middle. **Spatial audio** copies what your head and ears do to a sound, so that on ordinary headphones it seems to come from a real place around you, including behind, above and below.

The setting goes by many names: **Spatial Audio**, **3D Audio**, **HRTF**, **Binaural** or **Headphone Mode**. Windows, consoles and headsets have their own versions too, such as **Windows Sonic**, **Dolby Atmos for Headphones** and **DTS Headphone:X**.

## How your ears find a sound

Your brain uses three main clues:

1. **Time difference.** A sound on your left reaches the left ear a little earlier than the right one, at most about 0.7 milliseconds. The brain notices that, mostly for low sounds.
2. **Level difference.** Your head blocks part of the sound, so the far ear hears it more quietly. This "head shadow" works mostly for high sounds, because low ones bend around the head.
3. **Ear shape.** The folds of your outer ear reflect the sound into the ear canal a little differently for every direction, which quietens some high frequencies and boosts others. The first two clues are the same for every point on a cone around the line between your ears (the **cone of confusion**), and this one is what tells front from back and up from down.

That's also why the sound matters: footsteps and clicks have a wide range of frequencies and are easy to place, while a smooth low hum is hard. Try the different sounds in the demo.

## How it works

All these clues together are called a **head-related transfer function** (**HRTF**): a description of how a sound from one direction changes on its way into each ear. It's measured in a quiet room with tiny microphones in the ears of a person or of a **dummy head**, like the one in the demo, while a speaker plays a test sound from hundreds of directions around it.

The game then knows where every sound is relative to your head. For each sound it picks the measured filters for that direction (or blends the nearest ones) and runs the sound through them, one filter per ear. This is called **convolution**. The result is a stereo signal that carries all three clues, so your brain hears the sound "out there" instead of inside your head. Distance is added on top: the further the sound is, the quieter it gets, and many games also add the echo of the room.

The demo uses the HRTF built into your browser. **Mono** sends the same sound to both ears, **Stereo panning** only changes the level in each ear (what games do with spatial audio off), and **Spatial (HRTF)** filters it the way described above. Watch the ear meters: on the "Over the head" path, stereo panning barely moves while the drone passes over you.

Spatial audio has two limits worth knowing:

- **Everyone's ears are different.** An HRTF measured on someone else's ears works well for most people, but not for all. Some people hear sounds in front as behind, or everything slightly too high. Some games let you pick from several HRTF profiles: try them and keep the one that sounds the most natural.
- **It needs headphones.** On speakers, each ear hears both speakers, which mixes up the carefully filtered left and right signals. For speakers, use the game's speaker or surround setting instead.

## Performance cost

Filtering a sound for one direction is cheap for a modern processor, but a game can have dozens or hundreds of sounds playing at once, and every one of them needs its own filters, updated whenever the sound or your head moves. That's why games usually give spatial audio only to the most important sounds, such as steps, shots and voices, and mix quiet background sounds the ordinary way.

In practice, the cost is a few percent of one processor core and has no visible effect on the frame rate. Spatial audio is never a setting to turn off for more performance.

## When to use it

- **Turn it on when you use headphones**, especially in competitive shooters, where hearing whether steps are above, below or behind you can decide a fight.
- **Use only one kind at a time.** If the game has its own HRTF option, turn off Windows Sonic or Dolby Atmos for Headphones, and the other way around. Filtering the sound twice makes it sound strange and harder to place.
- **Turn it off on speakers** and pick the game's speaker setup instead.
- **If sounds seem to come from the wrong place**, try the other HRTF profiles if the game has them. If nothing feels right, plain stereo is still better than a spatial mix that confuses you.
