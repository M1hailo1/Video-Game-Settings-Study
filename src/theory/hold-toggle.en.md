## What it is

Some actions in a game last for a while: you sprint, crouch, aim or hold your breath while using a scope. This setting decides how you keep them going:

- **Hold** means that the action lasts while your finger is on the button. As soon as you let go, it stops.
- **Toggle** means that one press turns the action on and the next one turns it off. In between, your finger is free.

Games usually have a separate option for each action: _Toggle Aim_, _Toggle Sprint_, _Toggle Crouch_. Sometimes it's hidden in the controls menu, and sometimes under accessibility.

## How it works

At every moment the game knows if a button is down. With **hold** it simply copies that: button down, action on. With **toggle** it only watches for the moment when the button **goes down**, and then flips a small switch in memory. Letting go doesn't change anything.

You can see the difference in the demo. On the buttons, the colored key means that a finger is on it, and the colored border means that the action is on. With hold they always light up together. With toggle the key lights up only for a moment, and the border stays.

### Why it matters

Holding a button seems easy, but in a long game it adds up. The muscles have to stay tense the whole time, and one finger is busy and can't do anything else. For people with arthritis, an injury, weak muscles or tremors, holding can be painful or impossible. The same goes for those who play with one hand or with an adapted controller.

Compare the numbers under the options: with toggle, fingers are on the buttons for only a fraction of the time.

### What's the catch

Toggle isn't better in everything:

- **You can forget that it's on.** The character keeps crouching and you're wondering why you're so slow. Good games show the state with an icon.
- **Turning it off takes one more press.** With hold you just let go, and that's the fastest reaction there is.
- **Two presses too close together** can cancel each other out.

That's why many games mix them: sprinting with toggle stops by itself when you stop moving, and some games use **both** on the same button: a short press toggles, and a longer one works like hold.

### Similar options

Games sometimes ask you to mash a button quickly (_button mashing_) or to hold it to confirm something. Good accessibility menus let you replace those with a single press too.

## Performance cost

None. It's one yes or no that the game remembers.

## When to use it

- **Toggle for sprinting and crouching** suits many players, because those actions last long.
- **Hold for aiming** is common in fast shooters, where you aim for a moment and then run again.
- **Toggle for aiming** is good in slower games and with a sniper rifle, where you wait for a long time.
- **If your hand hurts or gets tired**, switch everything you can to toggle and take breaks. If the pain doesn't go away, talk to a doctor.
- **On a controller** try toggle for sprint if pressing the stick bothers you.
