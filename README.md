# Orbit Loom

**[Open the studio](https://vishwas37.github.io/orbit-loom/)** · [Start with a star](https://vishwas37.github.io/orbit-loom/#-7,1,65,960,2) · [Download the source](https://github.com/vishwas37/orbit-loom/archive/refs/heads/main.zip)

How do you draw a flower with a ruler?

![A gold five-petalled rose beside four weaves in sea green, lilac, coral and blue](collection.jpg)

Two dots travel around a shared centre. Every tick, a straight thread joins them. The difference between their speeds give the drawing its folds. The bright curves appear where neighbouring threads crowd together.

### A one-minute experiment

1. Press play on **Venus rose**. Drag the timeline back to the first hundred threads.
2. Jump to the end. Change the inner orbit from 13 to 12. Four petals disappear.
3. Reverse the inner orbit. Five folds return, with an entirely different shape.

The trick is the **shortest repeating cycle**. A 12-to-8 pair already returns to its starting positions after 3 and 2 turns. Its faster dot laps the slower dot once. Reverse the first dot and they line up five times instead.

### Make a print

Change the radius, switch colours or try **Surprise me**. Press Space to play or pause when the page has focus. The speed button cycles through 1×, 2×, 4× and ½×. **Save print** redraws the visible threads at 3,200 × 3,200 pixels, without the moving dots. **Copy pattern link** shares the complete design.

### The geometry

Take signed inner and positive outer turn counts and divide both by their greatest common divisor to get *a* and *b*. At sample *k* of *N*, use *t = k/N*. Draw the segment between these two points, with *r* the inner radius as a fraction of the outer one.

```text
inner(t) = r × (sin(2πat), −cos(2πat))
outer(t) =     (sin(2πbt), −cos(2πbt))
```

The difference in angles travels through |a − b| turns. This gives the fold count of the continuous pattern. Equal speeds produce radial spokes. With sparse sampling the individual lines can create extra apparent shapes, particularly when the thread count is indivisible by the fold count.

The model uses uniform motion on imaginary circles. The names are poetic. The orbit settings are independent of gravity.

### Run locally

Open [docs/index.html](docs/index.html) in a browser after downloading the repository. Everything runs locally with no packages, build step, analytics or external assets. To serve it over HTTP, run `python3 -m http.server 8000 --directory docs` and visit [localhost:8000](http://localhost:8000/).

Run `node --test` with Node.js 20 or newer. The tests cover the geometry, presets and link format. The drawing engine lives in [art.js](docs/art.js), the maths in [loom.js](docs/loom.js) and the interaction logic in [studio.js](docs/studio.js).
