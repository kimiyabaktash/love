// Starfield for «ماه و ستاره‌های ما» (1.0.353.0). The constellation,
// meteor-shower and aurora-Kp logic that used to live here was removed
// in 1.0.358.0 at Kimiya's request («این بخش حذف بشه»).

// Deterministic starfield (no image download); twinkle via CSS,
// disabled under prefers-reduced-motion.
const STARS = Array.from({
  length: 110
}, (_, i) => {
  const x = i * 73.7 % 100;
  const y = (i * 41.3 + 17) % 100;
  const size = 1 + i * 7 % 3;
  const delay = i % 9 * 0.45;
  return {
    x,
    y,
    size,
    delay
  };
});
export function Starfield() {
  return Dom.element("div", {
    className: "sky-starfield",
    "aria-hidden": "true",
    children: STARS.map((s, i) => Dom.element("i", {
      style: {
        left: s.x + '%',
        top: s.y + '%',
        width: s.size,
        height: s.size,
        animationDelay: s.delay + 's'
      }
    }, i))
  });
}
