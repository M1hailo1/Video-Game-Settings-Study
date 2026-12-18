## What it is

Aiming with a mouse is quick and precise: you move your whole hand, and a small movement turns the camera a small amount. A controller's thumbstick is much harder. It's a few millimetres of travel, it sets how **fast** the camera turns rather than where it points, and your thumb is never perfectly still. Against a target that keeps moving, controller players would miss far more than mouse players.

**Aim assist** is the game quietly helping. When your crosshair gets close to an enemy, the game nudges it a little: it brakes, it follows, or it turns you onto the target. Done well, you barely notice it. You just feel like a better shot.

Almost every console shooter has it, usually on by default, and the setting lets you change how strong it is or turn it off.

## How it works

Every target has an invisible **assist zone** around it, a bubble a bit bigger than the target itself. Nothing happens while your crosshair is outside it. Inside, the help gets stronger the closer you are to the centre. The bubble usually shrinks more slowly with distance than the target does, so a far-away enemy, which is tiny on screen, gets relatively more help. The demo draws these bubbles as rings.

Inside the bubble, games combine a few kinds of help:

- **Slowdown** (also called **friction**). The camera turns more slowly while the crosshair is over a target. Your thumb's small wobbles then move the crosshair less, so it stays on the target longer. A good slowdown only brakes the movement that would take you **off** the target, so catching up with it stays quick. The demo does it that way.
- **Magnetism** (also called **rotational aim assist** or **tracking**). When a target moves sideways, the camera turns along with it, and it pulls gently towards the target's centre. In most games this only works **while you're moving the stick**: if you let go, nothing aims for you. That's the line between aim assist and a cheat.
- **Snap on aim** (also called **aim lock** or **target acquisition**). When you press the aim button (aiming down sights) with a target near the crosshair, the camera quickly turns part or all of the way onto it. This helps the moment you first find a target, not while you follow it.
- **Bullet magnetism.** Some games also bend the shot itself a little towards a target that's very close to the crosshair. You don't see it, because the bullet is invisible, but near misses count as hits.

How strong each part is differs a lot between games and is rarely published. The numbers in the demo are made up, but they are in the right range, and they show the same pattern: magnetism helps most with moving targets, slowdown keeps you steady, and snap makes you faster to the first hit.

**The demo uses a simulated player** so the comparison is fair. It's a pretend controller player who reacts about 0.2 s late, whose thumb drifts a little, and who knows nothing about the aim assist. It moves the stick exactly the same way at every setting, so any change in the numbers comes from the assist alone. With the assist off it hits roughly 4 shots in 10. At High it hits about 7. You can also take over and aim yourself with the keyboard or a controller.

**Mouse versus controller.** Most games give aim assist only to controllers, because the mouse doesn't need it. Many games check what you last touched and turn the assist on or off by that. In games where PC players and console players meet (**crossplay**), aim assist is a constant argument: strong magnetism can track a moving target more steadily than most people can with a mouse. That's why some games have weakened it over the years, and why many games put controller and mouse players into separate matches.

## Performance cost

None. Aim assist is a few distance checks and additions per frame, which is nothing next to drawing the frame. It changes how you play, not how fast the game runs.

## When to use it

- **On a controller, leave it on (the default).** The game's balance, such as how fast enemies move and how much damage weapons do, is usually tuned with aim assist on. Without it you are at a real disadvantage.
- **If the game offers several kinds** (often called Precision, Focus, Standard or similar), try them in the practice mode. Some feel stickier, others are lighter but quicker to snap. Pick the one that feels natural.
- **Turn it down or off** if you want to train your own aim, or if the snapping pulls you onto the wrong target when enemies are close together.
- **With a mouse** it usually does nothing at all, so the setting doesn't matter.
- **In single-player games**, higher aim assist is also an accessibility option: it makes shooting easier for players who find fast and precise stick movements hard.
