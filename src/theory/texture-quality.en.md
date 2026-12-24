## What it is

A **texture** is an image wrapped around a 3D object: the grain on a table, the bricks in a wall, the label on a tin. **Texture quality** decides how big those images are. The dots they're made of are called **texels**, to tell them apart from the pixels on the screen.

In many games, each step down halves the width and height, so a texture has four times fewer texels. This is how it works in the demo:

| Level  | Largest texture | Number of texels | Compressed size in memory |
| ------ | --------------- | ---------------- | ------------------------- |
| Low    | 256 × 256       | 65 thousand      | 43 KB                     |
| Medium | 512 × 512       | 262 thousand     | 171 KB                    |
| High   | 1024 × 1024     | 1 million        | 683 KB                    |
| Ultra  | 2048 × 2048     | 4.2 million      | 2.7 MB                    |

Big games often go up to 4096 × 4096, and one surface usually needs several textures: one for the color, one for the small bumps and one for how shiny it is. With thousands of surfaces, that adds up to gigabytes.

## How it works

### Why it hardly affects FPS

Every texture is stored together with its **mipmaps**, a chain of smaller copies, each half the size of the one before. For every pixel, the graphics card picks the copy whose texels are about as big as the pixel. It reads only a few texels from it, no matter how big the whole texture is.

That's why lowering the setting is so simple: the game just **doesn't load the biggest copies**. The amount of work per pixel stays almost the same, only the memory changes.

### When you can see the difference

More texels help only if the screen has enough pixels to show them. If a crate is 300 pixels wide on your screen, a texture with 2048 texels across can't look better than one with 512. When you walk up to it and it fills the whole screen, it can.

Turn on **Texel density** in the demo:

- **Red:** too few texels, one is stretched over several pixels and the surface looks blurry.
- **Green:** about one texel per pixel or a bit more, so the texture is as sharp as it can be.
- **Blue:** the biggest copy isn't used at all. It takes up memory, but you can't see it.

That's also why higher textures make more sense at 4K than at 1080p.

### Compression

Without compression, every texel takes 4 bytes. Games use formats the graphics card can read directly, without unpacking the whole texture first. The demo uses **BC1**: each block of 4 × 4 texels stores only two colors, plus a choice for every texel between those two and two steps in between. That's 8 bytes instead of 64, or **8 times less**.

The price is small errors in color, most visible around thin, colorful letters. Newer games mostly use **BC7**, which looks better but takes twice as much memory as BC1 (4 times less than uncompressed).

### When memory runs out

The graphics card has its own fast memory (**VRAM**), and textures share it with everything else: 3D models, shadows and the image itself. When it's full, the rest goes to the computer's ordinary memory, and the card reaches that over a much slower connection. Games deal with it in two ways:

- **Stutter.** The game waits until the texture it needs has been copied, and the picture freezes for a moment. If far too much is missing, the frame rate stays low the whole time.
- **Streaming.** The game shows a small copy straight away and sharpens it when the bigger one arrives. The picture stays smooth, but walls and signs are blurry for a second or two. If there's really too little memory, some never get sharp.

Try it: pick Ultra and a 4 GB card, set the camera to Moving, and switch between the two.

## Performance cost

As long as everything fits, the cost is **almost zero**, usually a percent or two. Once it doesn't fit, it's suddenly one of the most expensive settings in the menu. There's hardly anything in between.

The numbers in the bar under the scene are an example, not measurements from one game. In the example, textures take twice as much memory per level rather than four times as much, because games keep only the nearby ones loaded and not every texture has a bigger version. As a rough guide for newer big games:

| Video memory  | Where to start                                      |
| ------------- | --------------------------------------------------- |
| 4 GB          | Low, sometimes Medium                               |
| 6 GB          | Medium                                              |
| 8 GB          | High at 1080p, carefully at 1440p                   |
| 12 GB or more | Ultra in most games, High with a lot of ray tracing |

Bigger textures also take more space on the disk and load longer.

## When to use it

- **Set the highest level that fits in your memory.** It's the best improvement you can get for almost no FPS.
- **Look at the memory bar in the game's menu**, if it has one, and leave about 1 GB free for Windows and other programs.
- **If the game stutters when you turn around or enter a new area**, or textures stay blurry for a long time, go one level down. In many games the change only works properly after a restart.
- **If the FPS is low but steady**, lowering textures probably won't help. Try shadows, ray tracing or render scale first.
- **Don't forget the other memory users.** Ray tracing, frame generation and a higher resolution all need VRAM too, so Ultra textures can stop fitting when you turn them on.
- **Combine it with 16x texture filtering.** Without it, even the best textures look blurry on floors and roads.
