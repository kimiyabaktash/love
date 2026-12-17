/* Decorative section-header artwork: inline SVG scenes in the spirit of the
   Hafez gol-o-morgh frame — an arch, fine gold linework, branches and a
   central motif per section/season. No external images, no emoji. */

const PALETTES = {
  home: ['#ffe3ee', '#ffd9c9', '#c2185b'],
  mood: ['#ffe0ec', '#e3f0ff', '#d6336c'],
  fun: ['#fff3d6', '#ffe0ec', '#e8590c'],
  know: ['#ffe8f3', '#e7f5ff', '#c2255c'],
  peace: ['#e6fcf5', '#e3f0ff', '#0b7285'],
  dreams: ['#e5dbff', '#ffe3ee', '#7048b6'],
  gifts: ['#ffe3ee', '#fff3d6', '#c2185b'],
  library: ['#fff4e0', '#ffe3ee', '#a35b12'],
  calendar: ['#e3f2fd', '#e8f6ff', '#1565c0'],
  special: ['#fff8e1', '#ffe3ee', '#b8860b'],
  money: ['#e6fcf5', '#fff8e1', '#087f5b'],
  letters: ['#fff0f3', '#ffe8d6', '#b03060'],
  table: ['#fff3e0', '#ffe3ee', '#c05621'],
  trips: ['#e3f2fd', '#e6fcf5', '#1971c2'],
  activity: ['#fff8e1', '#ffe3ee', '#e67700'],
  sky: ['#ffe4f1', '#d9f1ff', '#c2185b'],
  settings: ['#f3e8ff', '#e3f0ff', '#6d4fa1'],
  shopping: ['#fff3e0', '#ffe3ee', '#c05621'],
  future: ['#e5dbff', '#ffe3ee', '#7048b6'],
  spring: ['#e6f9ec', '#ffe9f1', '#2b8a3e'],
  summer: ['#d8f3f7', '#fff3d6', '#0b7285'],
  autumn: ['#ffe8cc', '#ffd8a8', '#c05621'],
  winter: ['#e7f5ff', '#f1f5ff', '#1971c2']
};
const heart = (x, y, s, fill, o = 1) => Dom.element("path", {
  transform: `translate(${x} ${y}) scale(${s})`,
  opacity: o,
  fill: fill,
  d: "M0 6 C-14 -8 -30 2 -18 16 C-10 25 0 30 0 34 C0 30 10 25 18 16 C30 2 14 -8 0 6 Z"
}, `h${x}-${y}`);
const leaf = (x, y, r, fill, o = 0.9) => Dom.element("path", {
  transform: `translate(${x} ${y}) rotate(${r})`,
  opacity: o,
  fill: fill,
  d: "M0 -11 C8 -4 8 7 0 13 C-8 7 -8 -4 0 -11 Z M0 -11 L0 13",
  stroke: "rgba(120,60,20,.35)",
  strokeWidth: "1"
}, `l${x}-${y}-${r}`);
const flower = (x, y, s, petal, core = '#f6c453') => Dom.element("g", {
  transform: `translate(${x} ${y}) scale(${s})`,
  children: [[0, 72, 144, 216, 288].map(a => Dom.element("ellipse", {
    cx: "0",
    cy: "-8",
    rx: "5.5",
    ry: "9",
    fill: petal,
    opacity: "0.92",
    transform: `rotate(${a})`
  }, a)), Dom.element("circle", {
    r: "4",
    fill: core
  })]
}, `f${x}-${y}`);
const snow = (x, y, s) => Dom.element("g", {
  transform: `translate(${x} ${y}) scale(${s})`,
  stroke: "#ffffff",
  strokeWidth: "2.4",
  strokeLinecap: "round",
  opacity: "0.95",
  children: [[0, 60, 120].map(a => Dom.element("line", {
    x1: "-9",
    y1: "0",
    x2: "9",
    y2: "0",
    transform: `rotate(${a})`
  }, a)), Dom.element("circle", {
    r: "2.2",
    fill: "#fff",
    stroke: "none"
  })]
}, `s${x}-${y}`);
const branch = (flip, color) => Dom.element("g", {
  transform: flip ? 'translate(320 0) scale(-1 1)' : undefined,
  fill: "none",
  stroke: color,
  strokeWidth: "2.4",
  strokeLinecap: "round",
  opacity: "0.75",
  children: [Dom.element("path", {
    d: "M-4 96 C30 70 44 44 40 8"
  }), Dom.element("path", {
    d: "M14 74 C30 66 40 54 44 40"
  }), Dom.element("path", {
    d: "M26 52 C40 48 50 38 54 26"
  })]
});
function motif(kind, ink) {
  switch (kind) {
    case 'autumn':
      return Dom.element(Dom.group, {
        children: [leaf(96, 34, -30, '#e8590c'), leaf(128, 20, 24, '#f08c00'), leaf(196, 18, -18, '#d9480f'), leaf(228, 36, 36, '#e67700'), Dom.element("circle", {
          cx: "160",
          cy: "52",
          r: "17",
          fill: "#c92a2a"
        }), Dom.element("path", {
          d: "M160 36 C160 28 166 24 172 23",
          stroke: "#7a4a21",
          strokeWidth: "3",
          fill: "none",
          strokeLinecap: "round"
        }), leaf(176, 26, 50, '#2b8a3e'), Dom.element("circle", {
          cx: "153",
          cy: "46",
          r: "5",
          fill: "#fff",
          opacity: ".45"
        }), heart(160, 8, 0.42, '#e8590c')]
      });
    case 'spring':
      return Dom.element(Dom.group, {
        children: [flower(92, 34, 1, '#f8a5c2'), flower(128, 20, 0.8, '#ffd6e7'), flower(196, 20, 0.85, '#f8a5c2'), flower(230, 36, 1, '#ffb3cd'), flower(160, 48, 1.25, '#f783ac'), Dom.element("path", {
          d: "M138 74 C150 64 170 64 182 74",
          stroke: "#2b8a3e",
          strokeWidth: "3",
          fill: "none",
          strokeLinecap: "round"
        }), leaf(146, 72, -50, '#51cf66'), leaf(176, 72, 50, '#51cf66')]
      });
    case 'summer':
      return Dom.element(Dom.group, {
        children: [Dom.element("circle", {
          cx: "160",
          cy: "40",
          r: "19",
          fill: "#ffd43b",
          stroke: "#f08c00",
          strokeWidth: "3"
        }), Array.from({
          length: 8
        }).map((_, i) => {
          const a = i * Math.PI / 4;
          return Dom.element("line", {
            x1: 160 + 25 * Math.cos(a),
            y1: 40 + 25 * Math.sin(a),
            x2: 160 + 33 * Math.cos(a),
            y2: 40 + 33 * Math.sin(a),
            stroke: "#f08c00",
            strokeWidth: "3.4",
            strokeLinecap: "round"
          }, i);
        }), Dom.element("path", {
          d: "M62 72 q15-10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0",
          fill: "none",
          stroke: "#22b8cf",
          strokeWidth: "4.4",
          strokeLinecap: "round"
        }), Dom.element("path", {
          d: "M84 86 q15-10 30 0 t30 0 t30 0 t30 0",
          fill: "none",
          stroke: "#66d9e8",
          strokeWidth: "3.6",
          strokeLinecap: "round"
        }), Dom.element("g", {
          transform: "translate(104 58)",
          children: [Dom.element("path", {
            d: "M0 12 C-16 6 -18 -10 -8 -16 C-4 -19 4 -19 8 -16 C18 -10 16 6 0 12 Z",
            fill: "#ffd6e7",
            stroke: "#e598b8",
            strokeWidth: "2.2"
          }), Dom.element("path", {
            d: "M0 12 L-11 -12 M0 12 L0 -17 M0 12 L11 -12",
            stroke: "#e598b8",
            strokeWidth: "1.8",
            fill: "none"
          })]
        }), Dom.element("g", {
          transform: "translate(220 60) scale(.82)",
          children: [Dom.element("path", {
            d: "M0 12 C-16 6 -18 -10 -8 -16 C-4 -19 4 -19 8 -16 C18 -10 16 6 0 12 Z",
            fill: "#ffe8cc",
            stroke: "#e0a458",
            strokeWidth: "2.2"
          }), Dom.element("path", {
            d: "M0 12 L-11 -12 M0 12 L0 -17 M0 12 L11 -12",
            stroke: "#e0a458",
            strokeWidth: "1.8",
            fill: "none"
          })]
        }), Dom.element("path", {
          transform: "translate(160 84)",
          fill: "#fab005",
          d: "M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z"
        })]
      });
    case 'winter':
      return Dom.element(Dom.group, {
        children: [snow(96, 32, 1), snow(132, 18, 0.75), snow(192, 18, 0.8), snow(226, 34, 1), snow(160, 44, 1.3), Dom.element("path", {
          d: "M66 84 C110 70 210 70 254 84 L254 96 L66 96 Z",
          fill: "#ffffff",
          opacity: ".85"
        }), heart(160, 66, 0.5, '#4dabf7')]
      });
    case 'home':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M118 62 L160 28 L202 62",
          fill: "none",
          stroke: ink,
          strokeWidth: "5",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }), Dom.element("path", {
          d: "M130 56 L130 84 L190 84 L190 56",
          fill: "#ffffff",
          opacity: ".55",
          stroke: ink,
          strokeWidth: "3.4",
          strokeLinejoin: "round"
        }), heart(160, 52, 0.72, '#e64980'), flower(104, 76, 0.8, '#f8a5c2'), flower(218, 76, 0.8, '#a5d8ff')]
      });
    case 'mood':
      return Dom.element(Dom.group, {
        children: [heart(128, 34, 1, '#f06595'), heart(186, 34, 1, '#74c0fc'), Dom.element("path", {
          d: "M104 82 C134 70 186 70 216 82",
          stroke: ink,
          strokeWidth: "3",
          fill: "none",
          strokeLinecap: "round",
          strokeDasharray: "1 7"
        })]
      });
    case 'fun':
      return Dom.element(Dom.group, {
        children: [Dom.element("g", {
          transform: "rotate(-10 138 52)",
          children: [Dom.element("rect", {
            x: "114",
            y: "28",
            width: "48",
            height: "48",
            rx: "11",
            fill: "#fff",
            stroke: ink,
            strokeWidth: "3.4"
          }), [[128, 42], [148, 42], [138, 52], [128, 62], [148, 62]].map(([x, y]) => Dom.element("circle", {
            cx: x,
            cy: y,
            r: "4.6",
            fill: "#e8590c"
          }, `${x}${y}`))]
        }), Dom.element("circle", {
          cx: "198",
          cy: "50",
          r: "25",
          fill: "none",
          stroke: "#f08c00",
          strokeWidth: "5",
          strokeDasharray: "12 7"
        }), heart(198, 38, 0.55, '#e64980')]
      });
    case 'know':
      return Dom.element(Dom.group, {
        children: [heart(126, 36, 0.95, '#f06595'), heart(192, 36, 0.95, '#74c0fc'), Dom.element("text", {
          x: "160",
          y: "66",
          textAnchor: "middle",
          fontSize: "34",
          fontWeight: "800",
          fill: ink,
          fontFamily: "inherit",
          children: "\u061F"
        })]
      });
    case 'peace':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M104 66 C126 40 148 34 160 48 C172 34 194 40 216 66 C196 82 124 82 104 66 Z",
          fill: "#ffffff",
          opacity: ".7",
          stroke: ink,
          strokeWidth: "3.2",
          strokeLinejoin: "round"
        }), leaf(160, 30, 0, '#51cf66'), heart(160, 52, 0.55, '#e64980')]
      });
    case 'dreams':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M188 22 a26 26 0 1 0 14 46 a21 21 0 1 1 -14 -46 Z",
          fill: "#ffd43b",
          stroke: "#e6a817",
          strokeWidth: "2.6"
        }), [[112, 30], [136, 52], [104, 62], [222, 66]].map(([x, y]) => Dom.element("path", {
          transform: `translate(${x} ${y})`,
          fill: "#fab005",
          d: "M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z"
        }, `${x}${y}`)), Dom.element("path", {
          d: "M84 84 C112 70 140 84 168 76 C196 68 218 78 238 84 L238 96 L84 96 Z",
          fill: "#ffffff",
          opacity: ".65"
        })]
      });
    case 'gifts':
      return Dom.element(Dom.group, {
        children: [Dom.element("rect", {
          x: "126",
          y: "44",
          width: "68",
          height: "42",
          rx: "6",
          fill: "#f783ac",
          stroke: ink,
          strokeWidth: "3"
        }), Dom.element("rect", {
          x: "118",
          y: "32",
          width: "84",
          height: "16",
          rx: "6",
          fill: "#f06595",
          stroke: ink,
          strokeWidth: "3"
        }), Dom.element("rect", {
          x: "154",
          y: "32",
          width: "12",
          height: "54",
          fill: "#ffd43b"
        }), Dom.element("path", {
          d: "M160 32 C138 8 112 26 132 34 C144 39 160 32 160 32 C160 32 176 39 188 34 C208 26 182 8 160 32 Z",
          fill: "none",
          stroke: "#e6a817",
          strokeWidth: "4"
        })]
      });
    case 'library':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M160 34 C146 24 126 22 112 28 L112 80 C126 74 146 76 160 86 C174 76 194 74 208 80 L208 28 C194 22 174 24 160 34 Z",
          fill: "#ffffff",
          opacity: ".8",
          stroke: ink,
          strokeWidth: "3.2",
          strokeLinejoin: "round"
        }), Dom.element("path", {
          d: "M160 34 L160 86",
          stroke: ink,
          strokeWidth: "2.6"
        }), Dom.element("path", {
          d: "M122 40 C134 36 146 37 154 42 M122 54 C134 50 146 51 154 56 M166 42 C174 37 186 36 198 40 M166 56 C174 51 186 50 198 54",
          stroke: "#d8a05a",
          strokeWidth: "2.4",
          fill: "none",
          strokeLinecap: "round"
        }), Dom.element("path", {
          d: "M226 66 v-30 M226 36 c7 1 11 5 11 11 c-6-1-9-4-11-8",
          stroke: ink,
          strokeWidth: "3.4",
          fill: "none",
          strokeLinecap: "round"
        }), Dom.element("ellipse", {
          cx: "219",
          cy: "68",
          rx: "7.5",
          ry: "5.6",
          fill: ink,
          transform: "rotate(-18 219 68)"
        })]
      });
    case 'calendar':
    case 'special':
      return Dom.element(Dom.group, {
        children: [Dom.element("rect", {
          x: "118",
          y: "26",
          width: "84",
          height: "62",
          rx: "10",
          fill: "#ffffff",
          opacity: ".85",
          stroke: ink,
          strokeWidth: "3.4"
        }), Dom.element("path", {
          d: "M118 44 L202 44",
          stroke: ink,
          strokeWidth: "3.4"
        }), Dom.element("path", {
          d: "M136 18 v14 M184 18 v14",
          stroke: ink,
          strokeWidth: "4.4",
          strokeLinecap: "round"
        }), kind === 'special' ? heart(160, 52, 0.72, '#e64980') : Dom.element(Dom.group, {
          children: [134, 152, 170, 188].map(x => [58, 74].map(y => Dom.element("circle", {
            cx: x,
            cy: y,
            r: "3.6",
            fill: x === 170 && y === 58 ? '#e64980' : '#a5d8ff'
          }, `${x}${y}`)))
        })]
      });
    case 'money':
      return Dom.element(Dom.group, {
        children: [Dom.element("rect", {
          x: "112",
          y: "38",
          width: "96",
          height: "48",
          rx: "12",
          fill: "#ffffff",
          opacity: ".8",
          stroke: ink,
          strokeWidth: "3.4"
        }), Dom.element("path", {
          d: "M112 54 L208 54",
          stroke: ink,
          strokeWidth: "3"
        }), Dom.element("circle", {
          cx: "186",
          cy: "70",
          r: "7",
          fill: "#ffd43b",
          stroke: "#e6a817",
          strokeWidth: "2.6"
        }), Dom.element("circle", {
          cx: "128",
          cy: "30",
          r: "11",
          fill: "#ffe066",
          stroke: "#e6a817",
          strokeWidth: "2.6"
        }), heart(128, 22, 0.38, '#e6a817')]
      });
    case 'letters':
      return Dom.element(Dom.group, {
        children: [Dom.element("rect", {
          x: "106",
          y: "34",
          width: "108",
          height: "56",
          rx: "9",
          fill: "#ffffff",
          opacity: ".88",
          stroke: ink,
          strokeWidth: "3.4"
        }), Dom.element("path", {
          d: "M108 38 L160 72 L212 38",
          fill: "none",
          stroke: ink,
          strokeWidth: "3.2",
          strokeLinejoin: "round"
        }), heart(160, 66, 0.62, '#e64980'), flower(96, 78, 0.75, '#f8a5c2'), flower(226, 78, 0.75, '#f8a5c2')]
      });
    case 'table':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M132 62 a28 22 0 0 0 56 0 Z",
          fill: "#ffffff",
          opacity: ".85",
          stroke: ink,
          strokeWidth: "3.4"
        }), Dom.element("path", {
          d: "M188 54 c14-4 20 8 8 14 M132 56 c-12-8-24 2-14 12",
          fill: "none",
          stroke: ink,
          strokeWidth: "3.4",
          strokeLinecap: "round"
        }), Dom.element("circle", {
          cx: "160",
          cy: "38",
          r: "6",
          fill: "#e64980"
        }), Dom.element("path", {
          d: "M148 30 c-4-7 4-9 0-16 M168 30 c-4-7 4-9 0-16",
          stroke: "#fab005",
          strokeWidth: "3",
          fill: "none",
          strokeLinecap: "round"
        }), Dom.element("path", {
          d: "M104 88 L216 88",
          stroke: "#d8a05a",
          strokeWidth: "4",
          strokeLinecap: "round"
        })]
      });
    case 'trips':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M84 74 C130 34 196 30 240 44",
          fill: "none",
          stroke: ink,
          strokeWidth: "3",
          strokeDasharray: "2 8",
          strokeLinecap: "round"
        }), Dom.element("path", {
          transform: "translate(196 30) rotate(24)",
          fill: "#4dabf7",
          stroke: ink,
          strokeWidth: "2",
          d: "M0 0 L34 10 L8 16 L2 28 L-4 14 L-18 10 Z"
        }), Dom.element("circle", {
          cx: "84",
          cy: "74",
          r: "6",
          fill: "#e64980"
        }), Dom.element("path", {
          d: "M84 80 l0 10",
          stroke: "#e64980",
          strokeWidth: "3.4",
          strokeLinecap: "round"
        }), Dom.element("path", {
          d: "M66 92 C110 80 210 80 254 92 L254 100 L66 100 Z",
          fill: "#b2f2bb",
          opacity: ".8"
        })]
      });
    case 'activity':
      return Dom.element(Dom.group, {
        children: [Dom.element("path", {
          d: "M160 24 a24 24 0 0 1 24 24 c0 16 6 20 6 20 L130 68 s6-4 6-20 a24 24 0 0 1 24-24 Z",
          fill: "#ffd43b",
          stroke: ink,
          strokeWidth: "3.2",
          strokeLinejoin: "round"
        }), Dom.element("circle", {
          cx: "160",
          cy: "78",
          r: "7",
          fill: ink
        }), Dom.element("path", {
          d: "M118 40 a34 34 0 0 1 10-16 M202 40 a34 34 0 0 0-10-16",
          stroke: "#fab005",
          strokeWidth: "3.6",
          fill: "none",
          strokeLinecap: "round"
        }), heart(214, 62, 0.5, '#e64980')]
      });
    case 'settings':
      return Dom.element(Dom.group, {
        children: [Dom.element("g", {
          transform: "translate(160 56)",
          fill: "#ffffff",
          opacity: ".9",
          stroke: ink,
          strokeWidth: "3",
          children: [Array.from({
            length: 8
          }).map((_, i) => Dom.element("rect", {
            x: "-6",
            y: "-34",
            width: "12",
            height: "16",
            rx: "4",
            transform: `rotate(${i * 45})`
          }, i)), Dom.element("circle", {
            r: "24"
          })]
        }), heart(160, 44, 0.66, '#9775fa')]
      });
    default:
      return heart(160, 34, 1.1, '#e64980');
  }
}
const PHOTO_KINDS = new Set(['mood', 'fun', 'know', 'peace', 'dreams', 'gifts', 'library', 'calendar', 'special', 'money', 'letters', 'future', 'trips', 'activity', 'settings', 'shopping', 'sky']);
export function SectionArt({
  kind,
  className = ''
}) {
  if (kind === 'home' || PHOTO_KINDS.has(kind)) {
    // Kimia's approved watercolor/Pinterest photo banners: home model 7 in
    // home-header-photo.css, every other tab in section-headers-photo.css.
    // Text stays separate from the photo; no title or overlay on the image.
    return Dom.element("div", {
      className: `section-art section-art-photo section-art-${kind} ${className}`,
      "aria-hidden": "true"
    });
  }
  const [from, to, ink] = PALETTES[kind];
  const gid = `section-art-${kind}`;
  return Dom.element("div", {
    className: `section-art section-art-${kind} ${className}`,
    "aria-hidden": "true",
    children: Dom.element("svg", {
      viewBox: "0 0 320 100",
      preserveAspectRatio: "xMidYMid slice",
      focusable: "false",
      children: [Dom.element("defs", {
        children: Dom.element("linearGradient", {
          id: gid,
          x1: "0",
          y1: "0",
          x2: "1",
          y2: "1",
          children: [Dom.element("stop", {
            offset: "0%",
            stopColor: from
          }), Dom.element("stop", {
            offset: "100%",
            stopColor: to
          })]
        })
      }), Dom.element("rect", {
        width: "320",
        height: "100",
        fill: `url(#${gid})`
      }), Dom.element("path", {
        d: "M14 100 L14 44 C14 16 70 6 160 6 C250 6 306 16 306 44 L306 100",
        fill: "none",
        stroke: "#d8a94e",
        strokeWidth: "2.2",
        opacity: "0.8"
      }), Dom.element("path", {
        d: "M24 100 L24 46 C24 22 76 13 160 13 C244 13 296 22 296 46 L296 100",
        fill: "none",
        stroke: "#d8a94e",
        strokeWidth: "1.1",
        opacity: "0.55"
      }), branch(false, ink), branch(true, ink), flower(38, 30, 0.62, '#ffffff'), flower(282, 30, 0.62, '#ffffff'), motif(kind, ink)]
    })
  });
}
