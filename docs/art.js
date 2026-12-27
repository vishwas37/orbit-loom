// All sizes are expressed in a square 1000-unit artboard.
const Art = (() => {
  const TAU = Math.PI * 2;
  function circle(ctx, x, y, radius, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function line(ctx, x, y, u, v, colour, width) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
  function glint(ctx, x, y, length, colour) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, -length);
    ctx.quadraticCurveTo(0, 0, length, 0);
    ctx.quadraticCurveTo(0, 0, 0, length);
    ctx.quadraticCurveTo(0, 0, -length, 0);
    ctx.quadraticCurveTo(0, 0, 0, -length);
    ctx.fill();
    ctx.restore();
  }
  function dial(ctx, spec) {
    const [, low, high] = Loom.inks[spec.ink];
    const r = spec.radius * 4.25;
    circle(ctx, 0, 0, 425, null, low + '63', 1);
    circle(ctx, 0, 0, r, null, high + '40', 1);
    circle(ctx, 0, 0, 458, null, '#a3bec629', 1);
    ctx.save();
    for (let i = 0; i < 180; i++) {
      const major = i % 15 === 0;
      line(ctx, 0, -451, 0, major ? -433 : i % 5 ? -447 : -442,
        major ? high + 'bb' : '#c1dede60', major ? 1.8 : 1);
      if (i % 45 === 0) glint(ctx, 0, -473, 10, high);
      ctx.rotate(TAU / 180);
    }
    ctx.restore();
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 48);
    glow.addColorStop(0, low + '66');
    glow.addColorStop(1, low + '00');
    circle(ctx, 0, 0, 48, glow);
    circle(ctx, 0, 0, 17, null, high + '7a', 1);
    glint(ctx, 0, 0, 14, high);
  }
  function context(canvas) {
    const ctx = canvas.getContext('2d');
    const scale = canvas.width / 1000;
    ctx.setTransform(scale, 0, 0, scale, canvas.width/2, canvas.height/2);
    return ctx;
  }
  // Append only the newly crossed samples when playing. Never sample by frame rate.
  function weave(canvas, spec, from, to, mini = false) {
    const ctx = context(canvas);
    const cycle = Loom.cycle(spec);
    const [, low, high] = Loom.inks[spec.ink];
    if (from === 0) {
      ctx.clearRect(-500, -500, 1000, 1000);
      if (!mini) dial(ctx, spec);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const width = mini ? 6 : 1.06;
    const power = Math.min(.95, (mini ? .085 : .36) * (1000 / spec.threads) ** .68);
    // At equal speeds the radial spokes never cross.
    const ink = ctx.createRadialGradient(0, 0, 0, 0, 0, 425);
    ink.addColorStop(0, high);
    ink.addColorStop(.4, high);
    ink.addColorStop(.76, low);
    ink.addColorStop(1, high);
    for (let i = from; i < to; i++) {
      const t = i / spec.threads;
      const [[x, y], [u, v]] = Loom.pair(cycle, spec.radius, t);
      const alignment = Math.cos(TAU * cycle.folds * t);
      ctx.globalAlpha = Math.min(1, power * (.95 + .32 * alignment));
      line(ctx, x*425, y*425, u*425, v*425, ink, width);
    }
    ctx.restore();
  }
  function actors(canvas, spec, t) {
    const ctx = context(canvas);
    ctx.clearRect(-500, -500, 1000, 1000);
    const [[x, y], [u, v]] = Loom.pair(Loom.cycle(spec), spec.radius, t);
    const [, low, high] = Loom.inks[spec.ink];
    line(ctx, x*425, y*425, u*425, v*425, high + 'cd', 1.8);
    for (const [a, b, colour] of [[x,y,low],[u,v,high]]) {
      circle(ctx, a*425, b*425, 16, '#07111fec', colour, 1.5);
      circle(ctx, a*425, b*425, 9, colour);
      circle(ctx, a*425-2, b*425-3, 3, '#ffffffaf');
    }
  }
  return {weave, actors};
})();
if (typeof module !== 'undefined') module.exports = Art;
