## What it is

A game doesn't send out "the sound" as one signal. It sends a set of **channels**, one for each speaker it expects you to have. The **Speaker Setup** setting tells the game what that set should be:

- **Headphones**: two channels, one per ear, filtered so that sounds seem to come from all around you (see Spatial Audio).
- **Stereo**: two channels, **left** and **right**, for two speakers or a TV.
- **5.1**: five full speakers around you (front left, **center**, front right and two **surrounds** a little behind you) plus one **subwoofer** for the deep bass. The ".1" is the subwoofer: it only carries the lowest notes, so it counts as a tenth of a channel.
- **7.1**: like 5.1, but the surrounds move to your sides and two more speakers stand behind you.

The setting should match what you actually have. If it doesn't, the game and your gear disagree about where each sound should go, and something gets lost on the way.

## How it works

**The game places every sound between speakers.** For each sound it knows the direction relative to you. It then sends the sound to the two speakers on either side of that direction, more to the closer one. A helicopter straight ahead of you plays from the center speaker. When it moves to the right, it fades from the center into the front right speaker, then into the right surround, and so on around you. This is called **panning**. The total power stays the same, so the sound keeps its loudness while it moves.

**Stereo can only pan between left and right.** A sound behind you lands in the same place as one in front of you, in the middle. That's why stereo can't tell front from back.

**Dialogue usually has its own channel.** In 5.1 and 7.1 the voices go to the **center** speaker, so they stay clear and in front of you whatever happens around you. In stereo they're split evenly between left and right, which makes them sound like they come from the middle.

**The subwoofer only gets the deep end.** Explosions, engines and the thump of a helicopter's rotor are sent to it through a filter that keeps only the bass, usually below about 120 Hz. We can barely hear which direction such low sounds come from, so a single subwoofer can stand anywhere in the room.

**When the setting and the gear don't match:**

- **More channels than speakers** (for example 7.1 on two speakers): the extra channels have nowhere to go. Often Windows or an AV receiver mixes them into the speakers you have, which saves the sound but not its direction: everything behind you now comes from the front. If nothing mixes them down, they're simply lost. A missing center channel is the classic cause of "I can't hear the dialogue". The demo shows this second case, so you can see what was in the lost channels.
- **Fewer channels than speakers** (for example stereo on 5.1): the extra speakers get nothing and stay silent. Some receivers can **upmix**, guessing what to send them, but the game's real directions are gone.
- **Headphones mode on speakers**: the game filters the sound as if it went straight into each ear. From speakers, each ear also hears the other speaker and the room, so the filtering makes the sound oddly colored instead of placing it around you.
- **Stereo or surround on headphones**: stereo works, but without front and back. Surround channels get mixed down to two, which loses the same directions again. The game's headphones mode does much better.

In the demo, the panel lists every channel and whether it plays, is lost or stays silent. Lost channels show up in the room as red outlines where the game expected a speaker. The demo recreates each speaker of your gear around you with the same ear filters as Spatial Audio, so on headphones you hear where every speaker stands.

## Performance cost

None worth mentioning. The game works out the direction of every sound anyway, and dividing it between two, six or eight channels takes a few multiplications per sound. Headphones mode costs a little more, because it filters every sound for each ear, but even that is tiny next to the graphics.

## When to use it

- **Set it to exactly what you have.** Headphones for any headphones, Stereo for two speakers, a TV or a laptop, 5.1 or 7.1 only if that many speakers are really connected.
- **Check Windows too.** In the sound settings, the speaker configuration of your output device (Stereo, 5.1 or 7.1) should match the game. Many games read it from there, and the wrong one can cut channels before the game ever gets a say.
- **On a TV or a soundbar,** use Stereo unless it really has surround speakers. Most TVs mix surround down anyway.
- **On headphones, use the game's Headphones mode**, or Stereo with Spatial Audio turned on. Don't pick 7.1 for "better" sound: two ears can't hear eight channels without the filtering that headphones mode already does.
- **If dialogue goes missing or is very quiet,** the center channel is probably being lost. Set the game and Windows to the same layout, or switch both to Stereo.
