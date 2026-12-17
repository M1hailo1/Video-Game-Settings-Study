## What it is

A film camera doesn't take an instant snapshot. Its shutter stays open for a short time, often half of each frame, and anything that moves during that time leaves a smear on the picture. At 24 frames per second those smears are what make movies look smooth: your eye connects the blurred frames into one continuous motion.

A game draws every frame as a perfect, frozen instant. Without help, a fast object just jumps from one sharp position to the next. **Motion blur** brings the camera smear back on purpose: things that move quickly across the screen get stretched along the path they took since the last frame.

The setting is usually called **Motion Blur**, as On/Off, a few levels or a strength slider. Some games split it into **Camera Motion Blur** (blur when you turn the view) and **Object Motion Blur** or **Per-Object Motion Blur** (blur on moving characters, cars and wheels).

## How it works

Modern games blur each pixel by exactly how it moved, using a **velocity buffer** (also called **motion vectors**):

1. **Velocity.** Next to the normal image, the game draws the scene once more into a second texture. Instead of colours, every pixel stores how far it moved on screen since the last frame. To know that, the game keeps the camera's position and every object's position from the previous frame and compares them with the current ones. The "Motion vectors" view in the demo shows this texture: the colour is the direction, the brightness the speed.
2. **Tiles.** The screen is split into small tiles (32 × 32 pixels in the demo), and for each tile the game finds its fastest motion. Each tile then also looks at its neighbours. Without this step, a moving car would only blur inside its own outline, because the road behind it doesn't move. With it, the road pixels next to the car know that something fast is passing and smear the car over themselves.
3. **Blur.** Every pixel reads the image several times along that motion (the **samples**) and averages what it finds, weighting each read by depth and speed so that a still background doesn't smear over a fast object in front of it.

The **strength** works like a camera's shutter: 100% smears the whole path an object took during the frame, 50% only half of it. Too few samples for a long blur show up as separate copies of the object instead of a smooth smear, which is why higher levels usually raise both.

Because the blur follows the motion _between two frames_, it depends on the frame rate. At 30 FPS an object moves twice as far per frame as at 60, so the smear is twice as long. At 144 FPS it's barely visible. Try the "30 FPS" option in the demo.

Older games often had only **camera motion blur**, which works out each pixel's motion from the depth and the camera's movement alone. It's cheaper, but moving objects don't blur (or blur wrongly) when the camera follows them. That's why racing games were among the first to use per-object blur: the car stays sharp while its wheels and the world around it blur.

## Performance cost

Motion blur is a fairly cheap **post-processing** effect, but not free. The scene has to be drawn into the velocity buffer as well (in many engines this happens anyway, because **TAA** and **upscalers** like DLSS and FSR need the same motion vectors). Then come the small tile passes and the final blur, where every pixel reads the image 2 × samples times. In the demo, High (16 samples) means about 35 texture reads per pixel, and the extra textures take a few megabytes of video memory.

In a typical game, motion blur costs a few percent of the frame rate. Pixels that don't move skip the blur completely, so a still image costs almost nothing.

## When to use it

- **Turn it on at 30 FPS.** On consoles and slow PCs it makes choppy movement much easier to watch. That is what it was made for.
- **At high frame rates, keep it low or off.** At 120 FPS and above the motion is already smooth, and the blur only takes away detail.
- **Turn it off in competitive games.** When you turn quickly, the blur hides exactly what you're trying to see.
- **Turn it off if it makes you feel sick.** Strong camera blur is a common cause of motion sickness in games. If the game separates camera and object blur, keeping only object blur is a good middle ground.
- **Don't turn it off just for frames.** The gain is small. Turn it off because you don't like how it looks, not for performance.
