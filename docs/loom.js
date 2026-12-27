// Pure geometry, shared by the browser and the tests. Positive turns run clockwise.
const Loom = (() => {
  const TAU = 2 * Math.PI;
  const plates = [
    { name: 'Venus rose', inner: 13, outer: 8, radius: 72, threads: 1200, ink: 0 },
    { name: 'Sea glass', inner: 5, outer: 2, radius: 78, threads: 720, ink: 1 },
    { name: 'North star', inner: -7, outer: 1, radius: 65, threads: 960, ink: 2 },
    { name: 'Fire crown', inner: 9, outer: 2, radius: 70, threads: 840, ink: 3 },
    { name: 'Eclipse', inner: 3, outer: 1, radius: 68, threads: 600, ink: 4 }
  ];
  const inks = [
    ['Solstice', '#f28a51', '#ffe6ab'],
    ['Lagoon', '#2194aa', '#8effdc'],
    ['Iris', '#7464f5', '#f6c3ff'],
    ['Ember', '#f43959', '#ffbd78'],
    ['Lunar', '#568ae5', '#e5faff']
  ];
  function gcd(a, b) {
    return b ? gcd(b, a % b) : Math.abs(a);
  }
  function cycle({inner, outer}) {
    const divisor = gcd(inner, outer);
    return {a: inner / divisor, b: outer / divisor, folds: Math.abs(inner - outer) / divisor};
  }
  function point(turns, t, r) {
    const angle = turns * TAU * t;
    return [r * Math.sin(angle), -r * Math.cos(angle)];
  }
  function pair({a, b}, radius, t) {
    return [point(a, t, radius / 100), point(b, t, 1)];
  }
  function encode({inner, outer, radius, threads, ink}) {
    return [inner, outer, radius, threads, ink].join(',');
  }
  function decode(hash) {
    const fields = hash.replace(/^#/, '').split(',');
    if (fields.length !== 5 || !fields.every(s => /^-?\d{1,4}$/.test(s))) return null;
    const [inner, outer, radius, threads, ink] = fields.map(Number);
    if (!inner || Math.abs(inner) > 24 || outer < 1 || outer > 24 ||
        radius < 10 || radius > 95 || threads < 120 || threads > 2400 ||
        threads % 60 || ink < 0 || ink >= inks.length) return null;
    return {inner, outer, radius, threads, ink};
  }
  return {plates, inks, cycle, pair, encode, decode};
})();
if (typeof module !== 'undefined') module.exports = Loom;
