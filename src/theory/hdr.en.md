## What it is

**HDR** (High Dynamic Range) is an image with a much bigger gap between the darkest and the brightest part. The sun, an explosion or a neon sign can really be brighter than a white wall, instead of everything bright ending up equally white. The ordinary image we've been used to is called **SDR** (Standard Dynamic Range).

HDR isn't only a setting in the game. The whole chain has to support it: the game, the operating system, the cable and above all **the screen**. If the screen isn't good enough, HDR can look worse than when it's off.

## How it works

### Nits

The brightness of a screen is measured in **nits** (candelas per square meter). An ordinary monitor usually reaches 250 to 400 nits, and the brightest parts of a good HDR screen reach 1000 and more. The real world goes much further: a sunlit cloud has around 10,000 nits, and the sun over a billion.

SDR doesn't say how many nits something should have. It only sends a number from 0 to 255, where 255 means "as white as the screen can do". HDR usually uses a curve called **PQ**, where each number means an exact number of nits, up to 10,000.

### Tone mapping

A game calculates light with huge differences inside, even when HDR is off. Before showing the image it has to squeeze that into what the screen can do, and that's called **tone mapping**.

With SDR there's very little room, so everything bright gets squeezed together near white. In the demo, you lose the shapes of the clouds around the sun and the neon signs turn pale, because every color is already close to its maximum. With HDR there's more room at the top, so the game only has to squeeze the very brightest parts.

The less your screen can do, the sooner the squeezing has to start. That's why games ask for the **peak brightness** of your screen. If you enter too much, the brightest parts turn into a solid white spot. If you enter too little, you're throwing away what you paid for.

### Paper white

**Paper white** is the brightness of an ordinary white surface, like a sheet of paper, and usually of the interface too. Around 200 nits suits most rooms. If it's too high, the menus glare and the sun no longer stands out from them. In some games this slider changes only the interface, like in our demo, and in others it brightens the whole image.

### More colors and more steps

HDR usually comes with two more things:

- **A wider range of colors.** Red, green and blue can be more saturated than ordinary (sRGB) ones.
- **10 bits per color** instead of 8, so 1024 steps instead of 256. Without that you'd see stripes in the sky, because the same number of steps would have to cover a much wider range.

You can't see either of them in our demo, because it shows an ordinary image.

### HDR10, HDR10+ and Dolby Vision

These are formats in which the image is sent. **HDR10** is the basic one and almost everything supports it. **HDR10+** and **Dolby Vision** also send data about each scene, so the screen can adapt better.

### Why HDR sometimes looks bad

Cheap monitors often say "HDR" only because they accept the signal. The label **DisplayHDR 400** doesn't require the backlight to be split into zones, so when the sun has to shine, the whole screen gets brighter and black turns gray. For real HDR you need **OLED**, where each pixel lights up on its own, or a screen with many backlight zones (**Mini LED**).

### About this demo

An ordinary web image can't show real HDR on an SDR screen, so this is a **simulation**. White on your screen stands for 2000 nits here, so everything is shown darker than it really is, and SDR white looks light gray. The relations between the options are calculated the same way as in a game. Turn on the luminance map to see how many nits each part has.

## Performance cost

Very small. The game already calculates light in a high range, so only the last step changes. The final image can take up a bit more memory. The difference is usually too small to notice.

Things that **convert** an SDR game to HDR can cost a little more, especially those that use AI, such as RTX HDR. Auto HDR in Windows is cheaper.

## When to use it

- **If you have an OLED, a Mini LED or a TV with good HDR**, turn it on. It's one of the biggest improvements of the image that barely costs any performance.
- **If your monitor only says "HDR" or DisplayHDR 400**, compare both. SDR often looks better there.
- **First turn HDR on in Windows**, then in the game. Many games don't offer the option otherwise.
- **Do the calibration.** Windows has the free Windows HDR Calibration app, and many games have their own screen. Enter your screen's real peak brightness.
- **If the image is pale and gray**, HDR is probably on in only one place, for example in Windows but not in the game.
- **In competitive games** many players leave it off, because they want the image to be the same every time and dark places easy to see.
