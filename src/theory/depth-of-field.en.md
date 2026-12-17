## What it is

A camera lens, like the lens in your eye, can only focus at one distance at a time. Things at that distance are sharp, and the further something is in front of or behind it, the blurrier it gets. The range that still looks sharp is called the **depth of field**. A portrait with a creamy, blurred background has a shallow depth of field; a landscape that is sharp from the flowers at your feet to the mountains has a deep one.

A game camera has no lens, so by default everything is perfectly sharp. The **Depth of Field** setting adds the lens blur back. Games use it to guide your eye in cutscenes, to blur the world when you aim down a sight or read a map, and to make small scenes look like a photo. It is also what turns bright lights in the background into the soft round shapes called **bokeh** (from the Japanese word for "blur").

The setting is usually called **Depth of Field** or **DOF**, as On/Off or Low/High. Some games only use it in cutscenes and have a separate option for gameplay.

## How it works

Depth of field is a **post-processing** effect. It runs on the finished image and uses the **depth buffer**, which the game already has, to know how far away every pixel is.

1. **Circle of confusion.** For each pixel, the game works out how blurry it should be. A point that is out of focus doesn't show up as a point on a real camera's sensor but as a small disc, called the **circle of confusion**. Its size follows from the lens: it grows with the difference between 1/distance and 1/focus distance, and with the size of the lens opening, the **aperture**. The aperture is given as an **f-number**: f/1.4 is a wide opening with a strong blur and a thin sharp zone, f/16 a tiny one that keeps almost everything sharp. The demo's "Focus map" view shows this size: orange in front of the focus, blue behind it.
2. **Blur.** Every pixel is then blurred by its own amount. There are two common ways:
   - **Gaussian** (cheap, often "Low"): the whole image is blurred once, usually at half resolution, and mixed into each pixel according to its circle of confusion. Bright lights become soft smudges, and a blurry object in front of a sharp one keeps a hard edge, because the blur is only mixed in where the object itself is.
   - **Bokeh** (expensive, often "High"): every pixel gathers many samples in a disc around it and keeps those whose own blur is big enough to reach it. A tiny bright light then spreads into a full disc the size of its blur, just like in a photo, and blurry objects in front can spill over the sharp ones behind them. Spreading the samples in a hexagon or octagon instead of a disc copies the shape of a real lens's aperture blades.
3. **Focus.** Games choose the focus distance in different ways: fixed for cutscenes, on whatever is in the middle of the screen, or on the target you aim at, usually with a short transition like a camera's autofocus. In the demo you can click anything to focus on it.

## Performance cost

The Gaussian version is cheap: a few small passes at half resolution, about 13 texture reads per pixel in the demo. Bokeh is much more expensive, because each pixel reads dozens or hundreds of samples. That's why games (and the demo) usually run it at half resolution, which cuts the cost to a quarter, and many skip pixels that are already sharp. In the demo, the bokeh still costs about four times more than the Gaussian blur.

The cost also grows with the blur size: a wide aperture means bigger discs, which need more samples to look smooth. In a typical game, depth of field costs a few percent of the frame rate, more in cutscenes with heavy bokeh.

## When to use it

- **Keep it on for cutscenes and photo modes.** That's where it adds the most and costs nothing that matters.
- **Turn it off in competitive games** if it blurs the background during gameplay: a blurry enemy in the distance is harder to spot.
- **Turn it off if the image looks too soft** to you, or if the game blurs things you want to see. Many players do.
- **For a few extra frames**, Low is a good compromise: the blur is softer but much cheaper than High.
