'use strict';

const el = id => document.getElementById(id);
const {plates, inks, cycle, encode, decode} = Loom;
const paper = el('weave');
const markers = el('actors');
const time = el('time');
let spec, drawn, progress, frame, lastTick, feedback;
let speed = 1;
const format = number => number.toLocaleString('en-US');

function slider(input) {
  const fraction = (input.valueAsNumber - Number(input.min)) / (input.max - input.min);
  input.style.setProperty('--fill', (100 * fraction) + '%');
}

function render(t, reset = false) {
  progress = Math.max(0, Math.min(1, t));
  const count = Math.round(progress * spec.threads);
  if (reset || count !== drawn) {
    Art.weave(paper, spec, reset || count < drawn ? 0 : drawn, count);
    drawn = count;
  }
  if (progress === 1) {
    markers.getContext('2d').clearRect(-500, -500, 1000, 1000);
  } else {
    Art.actors(markers, spec, progress);
  }
  time.value = count;
  slider(time);
  el('count').value = format(count);
  time.setAttribute('aria-valuetext', format(count) + ' of ' + format(spec.threads) + ' threads');
}

function playback(active) {
  cancelAnimationFrame(frame);
  frame = null;
  if (active) {
    if (progress === 1) render(0);
    lastTick = performance.now();
    frame = requestAnimationFrame(tick);
  }
  const label = active ? 'Pause' : progress === 1 ? 'Weave from start' : 'Play';
  el('play').setAttribute('aria-label', label);
  el('play').title = label;
  el('playIcon').setAttribute('d', active ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4v16l12-8z');
}

function tick(now) {
  const {a, b} = cycle(spec);
  const duration = 3000 + 1800 * Math.max(Math.abs(a), b);
  const delta = Math.max(0, Math.min(100, now - lastTick));
  lastTick = now;
  render(progress + speed * delta / duration);
  if (progress < 1) frame = requestAnimationFrame(tick);
  else playback(false);
}

function select(container, index) {
  Array.from(el(container).children).forEach((button, i) =>
    button.setAttribute('aria-pressed', i === index));
}

function loadPattern(next) {
  spec = {...next};
  const code = encode(spec);
  const plate = plates.findIndex(p => encode(p) === code);
  const {a, b, folds} = cycle(spec);
  const title = plate < 0 ? 'Free study' : plates[plate].name;
  el('figure').textContent = plate < 0 ? 'Custom plate' : 'Plate 0' + (plate + 1);
  el('name').textContent = title;
  el('folds').textContent = folds ? folds + (folds === 1 ? ' fold' : ' folds') : 'In step';
  el('inner').value = Math.abs(spec.inner);
  el('outer').value = spec.outer;
  el('reverse').checked = spec.inner < 0;
  for (const id of ['threads', 'radius']) {
    el(id).value = spec[id];
    slider(el(id));
  }
  el('radiusValue').value = spec.radius + '%';
  el('threadsValue').value = format(spec.threads);
  el('inkName').textContent = inks[spec.ink][0];
  select('plates', plate);
  select('inks', spec.ink);
  const motion = 'The inner dot makes ' + Math.abs(a) + (Math.abs(a) === 1 ? ' turn' : ' turns')
    + (a < 0 ? ' anticlockwise' : ' clockwise') + ' while the outer dot makes ' + b
    + (b === 1 ? ' turn.' : ' turns.');
  el('finding').textContent = motion + (folds ? ' Subtract the signed turns to find the number of alignments in a cycle. Here that gives ' + folds + '.' : ' They stay aligned and draw a ring of spokes.');
  paper.setAttribute('aria-label', title + ' in ' + inks[spec.ink][0] + '. ' + motion);
  time.max = spec.threads;
  render(1, true);
  playback(false);
  // Local file previews may disallow history changes.
  if (location.protocol !== 'file:' && location.hash !== '#' + code) {
    try { history.replaceState(null, '', '#' + code); } catch {}
  }
}
function edit(patch) {
  loadPattern({...spec, ...patch});
}
function choice(container, name, click) {
  const button = document.createElement('button');
  button.title = name;
  button.setAttribute('aria-label', name);
  button.onclick = click;
  el(container).append(button);
  return button;
}
plates.forEach(p => {
  const thumbnail = document.createElement('canvas');
  thumbnail.width = thumbnail.height = 180;
  thumbnail.setAttribute('aria-hidden', 'true');
  Art.weave(thumbnail, p, 0, p.threads, true);
  choice('plates', p.name, () => loadPattern(p)).append(thumbnail);
});
inks.forEach(([name, low, high], ink) => {
  const button = choice('inks', name, () => edit({ink}));
  button.style.setProperty('--sample', 'linear-gradient(135deg,' + high + ' 15%, ' + low + ' 85%)');
});

for (const key of ['inner', 'outer']) {
  const input = el(key);
  function commit(value) {
    const turns = Math.max(1, Math.min(24, Math.round(value || 1)));
    edit({[key]: turns * Math.sign(spec[key])});
  }
  input.onchange = () => commit(input.valueAsNumber);
  for (const button of input.parentElement.querySelectorAll('button')) {
    button.onclick = () => commit(Math.abs(spec[key]) + Number(button.dataset.step));
  }
}
el('reverse').onchange = () => edit({inner: -spec.inner});
for (const key of ['radius', 'threads']) {
  el(key).oninput = event => edit({[key]: event.target.valueAsNumber});
}
el('random').onclick = () => {
  const pick = n => Math.floor(Math.random() * n);
  const outer = 1 + pick(9);
  edit({outer, inner: (outer + 2 + pick(10)) * (Math.random() < .3 ? -1 : 1),
    radius: 36 + pick(59), threads: (8 + pick(20)) * 60, ink: pick(inks.length)});
};
el('play').onclick = () => playback(frame == null);
time.oninput = () => {
  render(time.valueAsNumber / spec.threads);
  playback(false);
};
el('finish').onclick = () => {
  render(1);
  playback(false);
};
el('speed').onclick = () => {
  speed = speed === 4 ? .5 : speed * 2;
  el('speed').textContent = speed + '×';
};
el('notes').onclick = () => {
  playback(false);
  el('guide').showModal();
};
document.addEventListener('keydown', event => {
  if (event.code === 'Space' && event.target === document.body && !el('guide').open) {
    event.preventDefault();
    if (!event.repeat) el('play').click();
  }
});
el('share').onclick = async () => {
  const url = new URL(location.protocol === 'file:' ? 'https://vishwas37.github.io/orbit-loom/' : location.href);
  url.hash = encode(spec);
  try {
    await navigator.clipboard.writeText(url.href);
    const label = el('share').querySelector('span');
    label.textContent = 'Link copied';
    clearTimeout(feedback);
    feedback = setTimeout(() => { label.textContent = 'Copy pattern link'; }, 1800);
  } catch {
    window.prompt('Copy this pattern link', url.href);
  }
};
el('save').onclick = () => {
  playback(false);
  const print = document.createElement('canvas');
  print.width = print.height = 3200;
  Art.weave(print, spec, 0, drawn);
  const ctx = print.getContext('2d');
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = '#08131e';
  ctx.fillRect(-500, -500, 1000, 1000);
  const filename = 'orbit-loom-' + encode(spec).replaceAll(',', '_') + '-' + drawn + '.png';
  print.toBlob(blob => {
    if (!blob) return window.alert('Could not create the print. Try closing other tabs.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  });
};

function resize() {
  const size = Math.max(800, Math.min(2400, Math.round(paper.clientWidth * Math.max(devicePixelRatio, 2))));
  if (paper.width === size) return;
  paper.width = paper.height = markers.width = markers.height = size;
  if (spec) render(progress, true);
}
resize();
new ResizeObserver(resize).observe(paper);
function restore() { loadPattern(decode(location.hash) || plates[0]); }
window.addEventListener('hashchange', restore);
restore();
