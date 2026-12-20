## What it is

Point a camera at the sun and the photo gets things that aren't really there: rays around the sun, a pale ring and a row of colored circles across the picture. That is **lens flare**. A camera lens is made of several pieces of glass, and a little light bounces off every surface. With ordinary scenes you don't notice it, but with a very bright light the bounced part becomes visible.

Your eyes don't see those circles when you look at the sun. Still, we've seen them in so many films and photos that they tell us "this light is really strong". Games draw them for the same reason as bloom: a screen can't blind you, so it imitates what a camera does when it's blinded.

In the menu it's called **Lens Flare** or **Lens Flares**, usually just On and Off. Sometimes it's part of **Lens Effects** or **Post-processing**.

## How it works

The circles, called **ghosts**, always lie on a straight line that goes from the light through the center of the screen to the other side. That's why they slide in the opposite direction when you turn the camera. Games have two ways to draw them, and the demo has both.

### Sprites

This is the older and still the most common way:

1. An artist marks the lights that should have a flare, like the sun or headlights, and prepares small pictures: a glow, rays, a ring, circles.
2. In every frame the game calculates where the light is on the screen and lines the pictures up along the line through the center.
3. The pictures are **added** to the image, so they only brighten it and never cover anything.
4. The game has to check whether the light can be seen at all. The demo tests 24 points on the light's surface against the **depth** of the scene. If a tree covers half of them, the flare is half as strong. Without this check, the flare would shine through walls, which really happened in some older games.

The artist has full control over the look, but a light that nobody marked has no flare.

### From the image

The newer way knows nothing about lights, only about the finished image:

1. It keeps only the pixels that are brighter than white (like bloom does), in a smaller copy of the image.
2. It draws that copy several times, flipped and scaled around the center of the screen, each time in a different color. Every bright spot automatically lands on the right line.
3. It blurs the result and adds it to the image.

There's nothing to mark, and whatever is covered makes no flare, because it isn't in the image. But every bright thing gets a flare, even when you don't want it, and a light just outside the screen gets none at all.

### Classic and cinematic

The **classic** style copies an ordinary photo lens. **Cinematic** copies **anamorphic** lenses, which squeeze a wide picture onto narrower film. Their flare is a long horizontal streak, usually blue. From the image, it's made by blurring the bright parts only to the left and right, in several steps that reach further and further.

## Performance cost

Very small. The demo draws at most 33 small pictures for three lights, or 5 to 6 extra passes, four or five of them at a quarter of the screen's width and height. On a normal graphics card the difference is hard to measure.

It can only become noticeable in scenes with dozens of marked lights, when many large transparent pictures cover each other, or in rare games that simulate the path of light through a real lens.

## When to use it

- **In slow, beautiful games** leave it on if you like the film look. Driving toward a sunset feels warmer and stronger with it.
- **In competitive games** turn it off. A flare hides part of the image exactly when you look toward the light, and that's a favorite place for enemies to attack from.
- **Turn it off if it bothers you** that you see through the eyes of a character and still see camera effects. Many players find that odd, since eyes have no such lens.
- **Don't turn it off for performance**, you'll gain practically nothing.
- **If bright lights are still too strong** without it, check bloom too, which is often a separate setting.
