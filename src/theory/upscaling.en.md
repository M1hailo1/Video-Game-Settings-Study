## What it is

**Upscaling** means that the game draws a smaller image than your screen and then enlarges it. Fewer pixels means less work for the graphics card and more FPS. The trick is in the enlarging: instead of simply stretching the image, modern upscalers **rebuild** the details that are missing.

In the menu you'll most often find it under the name of the technology: **DLSS** (NVIDIA), **FSR** (AMD) or **XeSS** (Intel). Instead of a resolution you choose a quality level:

| Level             | Share of width and height | Share of pixels | Drawn for a 1440p screen | Drawn for a 4K screen |
| ----------------- | ------------------------- | --------------- | ------------------------ | --------------------- |
| Quality           | 67%                       | 44%             | 1707 × 960               | 2560 × 1440           |
| Balanced          | 59%                       | 35%             | 1506 × 847               | 2259 × 1271           |
| Performance       | 50%                       | 25%             | 1280 × 720               | 1920 × 1080           |
| Ultra Performance | 33%                       | 11%             | 853 × 480                | 1280 × 720            |

The numbers differ slightly from one technology to another. Text and the interface are usually drawn at full resolution, over the finished image, so they stay sharp.

## How it works

### One frame: FSR 1

The simplest smart method looks only at the current frame. For each new pixel it finds the direction of the edge that passes there, and then averages neighbouring pixels **along** that edge, not across it. That's why slanted lines are smoother than in a stretched image. At the end it sharpens everything.

It's fast and works on any card, but it has a limit: if a thin wire fell between the pixels and wasn't drawn, the method has no way of knowing that it exists. Look at the spokes of the Ferris wheel in the demo.

### Many frames: FSR 2, DLSS and XeSS

This is where the big jump in quality comes from. The missing details are found in **earlier frames**:

1. **Camera jitter.** Every frame, the camera is shifted by a part of a pixel. You don't notice it, but each frame catches slightly different spots. A wire that wasn't drawn in this frame will be in one of the next ones.
2. **Motion vectors.** For every pixel the game says how far it has moved since the last frame. That's how the upscaler knows where to look for the same part of the Ferris wheel in the old image. In the demo you can see them as colors.
3. **Rejecting old pixels.** Sometimes the old color is no longer right: something has moved away and revealed what was behind it, or the light has changed. Such pixels have to be thrown away, or they'll leave a **ghost** behind them.
4. **Accumulating.** What's left is blended with the new frame. After about ten frames the image has more detail than any of them has alone.

The third step is the hardest. If the upscaler throws away too little, trails appear. If it throws away too much, thin lines flicker and the image turns into what was really drawn. Rotate the camera quickly in the demo and you'll see the picture fall apart for a moment.

### Where AI comes in

FSR 2 and FSR 3 decide what to keep by hand-written rules. DLSS, XeSS and FSR 4 leave that decision to a **neural network** trained on a huge number of images. It's better at guessing what to throw away, so there are fewer trails, and thin lines are steadier. The network doesn't draw the game from its imagination. It works with the same pixels, motion vectors and old frames.

That's why they depend on the card:

- **DLSS** works only on NVIDIA RTX cards.
- **FSR 1, 2 and 3** work on almost any card. **FSR 4** officially needs newer Radeon cards.
- **XeSS** works on cards from all makers, but uses a better version on Intel Arc.

### DLAA and native AA

The same technology can work without reducing the resolution. Then it doesn't bring FPS, but serves as very good anti-aliasing. NVIDIA calls it **DLAA**, and with FSR it's called **Native AA**.

### It isn't the same as frame generation

Upscaling fills in **pixels** within a frame, and **frame generation** inserts whole new frames between the real ones. They're often next to each other in the menu and share a name (DLSS, FSR), but they're two separate settings. Upscaling also reduces input lag, because real frames arrive faster. Frame generation doesn't.

### About this demo

The FSR 1 option follows AMD's published algorithm. The temporal option is **our simplified version** with hand-written rules, so it's not DLSS or FSR 2, and those look better, especially in motion. The principle is the same.

The scene is small and fast cards barely feel it. That's why there's a **Demanding game** option, which gives every drawn pixel additional work. The work is adjusted to your card so that the full image takes about 25 ms. The differences between levels after that are really measured.

## Performance cost

Upscaling itself costs something: usually around one millisecond or less on a newer card, and more on an older one or in 4K. What it saves is usually much bigger.

- **If the graphics card is the bottleneck**, the Quality level often brings 30 to 50% more FPS, and Performance even more. The gain is largest with ray tracing, where each pixel is very expensive.
- **If the processor is the bottleneck**, you'll gain almost nothing. The processor has the same amount of work at any resolution.
- You never get as much as the share of pixels suggests, because part of the work (shadows, geometry, the upscaler itself) doesn't depend on the resolution.

It usually takes a few hundred megabytes of memory or less, for the history and the network. On the other hand, the smaller image frees up some.

## When to use it

- **First choice:** DLSS if you have an RTX card, FSR 4 if your Radeon supports it, and otherwise the newest version of XeSS or FSR that the game offers. Leave FSR 1 for last.
- **On a 1080p screen** stay at Quality. Performance draws only 960 × 540 there, and that's too little to rebuild from.
- **On a 1440p screen** Quality is the safe choice, and Balanced if you need more.
- **On a 4K screen** even Performance looks good, because it starts from 1080p.
- **If you already have enough FPS**, try DLAA or Native AA instead of ordinary TAA.
- **If the image is soft**, add a little sharpening. If you see bright outlines around objects, there's too much of it.
- **If you see trails** behind moving things, go up one level or try another upscaler.
- **In competitive games** more FPS and lower input lag are useful, but check whether distant opponents are still clearly visible.
