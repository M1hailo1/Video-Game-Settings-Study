## What it is

A game can't draw its whole world in full quality at once. So it makes two compromises:

- **Draw distance:** how far away objects are drawn at all.
- **Level of detail** (LOD): how far away the finer models are used before simpler ones replace them.

Many games hide both behind a single setting. In the demo they are separate, so you can see what each one does.

## How it works

### The same object in several versions

Every model exists in a few versions. The finest is **LOD 0**, and each one after it has fewer triangles. The oak in the demo starts with almost 1500 triangles and ends with just two.

The reason is simple: a tree half a kilometer away covers a few pixels. Nobody would see a thousand triangles there, but the graphics card would still have to process them.

Choose the "Levels" view and move the detail slider. Then turn on "Mesh" and look at the distant forest through the binoculars.

### A tree that is just a picture

The simplest version of a tree is a flat picture that always turns to face you (a **billboard** or **impostor**). The demo makes it by photographing its own finest model from the side. From far away the trick is hard to notice. From above it is easier, because the picture was only taken from the side.

### What isn't drawn at all

Before drawing, the game throws out everything that can't be seen:

- **Out of view:** what is behind you or off to the side (frustum culling). On the small map, only the dots inside the white slice are colored.
- **Too far:** what is beyond the draw distance. Small things disappear sooner: hay bales in the demo are gone at less than half the distance of the trees.
- **Hidden:** what is behind a building or a hill (occlusion culling). The demo doesn't do this, but many games do.

The castle is always drawn. Games often make an exception for **landmarks** too, so the player knows where to go.

### Pop-in and how it is hidden

When an object crosses a limit, it suddenly appears or changes shape. This is called **pop-in**. Two common tricks soften it:

- **Blending:** both versions are drawn for a moment, and they share the pixels. Up close you can see a fine dotted pattern.
- **Fog:** the color of the distance hides the edge. Older games were often strangely foggy for this reason.

## What games call it

- **Draw Distance**, **View Distance** or **Render Distance** is how far things are drawn.
- **Level of Detail**, **LOD Quality**, **Object Detail** or **World Detail** is how fine they are.
- **Foliage Distance** and **Grass Distance** are the same thing, only for plants and grass.
- **Nanite** in Unreal Engine 5 splits models into small groups of triangles and picks the detail for each group by itself. That is why whole models are never swapped suddenly.

## Performance cost

- **Processor:** medium to high. Every object has to be checked and prepared for drawing. That is why this setting often loads the processor more than most graphics options do.
- **Graphics card:** medium. More triangles and more objects, and above all more shadows.
- **Memory:** finer models and their textures have to be loaded earlier.

The triangle count in the panel shows how much is saved. "Without simplifying" counts the same objects as if they were all LOD 0.

## When to use it

- **In open-world games** draw distance changes the impression more than many other settings. Raise it as far as you can.
- **If frames drop when you look toward a city,** and lowering the resolution changes nothing, the processor is probably the cause. Then this is the setting to lower.
- **In competitive games** check what exactly it changes. Games usually draw players at the same distance for everyone, but grass and small objects may disappear, which makes opponents easier to see.
- **On a small screen or at a lower resolution** the medium level is often enough, because small details in the distance can't be seen anyway.
