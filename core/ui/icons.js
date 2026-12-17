/* ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
export function Bell({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-bell ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M10.268 21a2 2 0 0 0 3.464 0"
    }), Dom.element("path", {
      d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"
    })]
  });
}
export function BookHeart({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-book-heart ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M16 8.2A2.22 2.22 0 0 0 13.8 6c-.8 0-1.4.3-1.8.9-.4-.6-1-.9-1.8-.9A2.22 2.22 0 0 0 8 8.2c0 .6.3 1.2.7 1.6A226.652 226.652 0 0 0 12 13a404 404 0 0 0 3.3-3.1 2.413 2.413 0 0 0 .7-1.7"
    }), Dom.element("path", {
      d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
    })]
  });
}
export function Check({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-check ' + className).trim(),
    ...props,
    children: Dom.element("path", {
      d: "M20 6 9 17l-5-5"
    })
  });
}
export function ChevronLeft({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-chevron-left ' + className).trim(),
    ...props,
    children: Dom.element("path", {
      d: "m15 18-6-6 6-6"
    })
  });
}
export function Heart({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-heart ' + className).trim(),
    ...props,
    children: Dom.element("path", {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    })
  });
}
export function HeartPulse({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-heart-pulse ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    }), Dom.element("path", {
      d: "M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"
    })]
  });
}
export function Images({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-images ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M18 22H4a2 2 0 0 1-2-2V6"
    }), Dom.element("path", {
      d: "m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"
    }), Dom.element("circle", {
      cx: "12",
      cy: "8",
      r: "2"
    }), Dom.element("rect", {
      width: "16",
      height: "16",
      x: "6",
      y: "2",
      rx: "2"
    })]
  });
}
export function Home({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-house ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"
    }), Dom.element("path", {
      d: "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
    })]
  });
}
export function SunMoon({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-sun-moon ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"
    }), Dom.element("path", {
      d: "M12 2v2"
    }), Dom.element("path", {
      d: "M12 20v2"
    }), Dom.element("path", {
      d: "m4.9 4.9 1.4 1.4"
    }), Dom.element("path", {
      d: "m17.7 17.7 1.4 1.4"
    }), Dom.element("path", {
      d: "M2 12h2"
    }), Dom.element("path", {
      d: "M20 12h2"
    }), Dom.element("path", {
      d: "m6.3 17.7-1.4 1.4"
    }), Dom.element("path", {
      d: "m19.1 4.9-1.4 1.4"
    })]
  });
}
export function Smile({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-smile ' + className).trim(),
    ...props,
    children: [Dom.element("circle", {
      cx: "12",
      cy: "12",
      r: "10"
    }), Dom.element("path", {
      d: "M8 14s1.5 2 4 2 4-2 4-2"
    }), Dom.element("line", {
      x1: "9",
      x2: "9.01",
      y1: "9",
      y2: "9"
    }), Dom.element("line", {
      x1: "15",
      x2: "15.01",
      y1: "9",
      y2: "9"
    })]
  });
}
export function Dices({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-dices ' + className).trim(),
    ...props,
    children: [Dom.element("rect", {
      width: "12",
      height: "12",
      x: "2",
      y: "10",
      rx: "2",
      ry: "2"
    }), Dom.element("path", {
      d: "m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"
    }), Dom.element("path", {
      d: "M6 18h.01"
    }), Dom.element("path", {
      d: "M10 14h.01"
    }), Dom.element("path", {
      d: "M15 6h.01"
    }), Dom.element("path", {
      d: "M18 9h.01"
    })]
  });
}
export function Sparkles({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-sparkles ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
    }), Dom.element("path", {
      d: "M20 3v4"
    }), Dom.element("path", {
      d: "M22 5h-4"
    }), Dom.element("path", {
      d: "M4 17v2"
    }), Dom.element("path", {
      d: "M5 18H3"
    })]
  });
}
export function Gift({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-gift ' + className).trim(),
    ...props,
    children: [Dom.element("rect", {
      x: "3",
      y: "8",
      width: "18",
      height: "4",
      rx: "1"
    }), Dom.element("path", {
      d: "M12 8v13"
    }), Dom.element("path", {
      d: "M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"
    }), Dom.element("path", {
      d: "M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"
    })]
  });
}
export function Music2({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-music-2 ' + className).trim(),
    ...props,
    children: [Dom.element("circle", {
      cx: "8",
      cy: "18",
      r: "4"
    }), Dom.element("path", {
      d: "M12 18V2l7 4"
    })]
  });
}
export function CalendarDays({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-calendar-days ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M8 2v4"
    }), Dom.element("path", {
      d: "M16 2v4"
    }), Dom.element("rect", {
      width: "18",
      height: "18",
      x: "3",
      y: "4",
      rx: "2"
    }), Dom.element("path", {
      d: "M3 10h18"
    }), Dom.element("path", {
      d: "M8 14h.01"
    }), Dom.element("path", {
      d: "M12 14h.01"
    }), Dom.element("path", {
      d: "M16 14h.01"
    }), Dom.element("path", {
      d: "M8 18h.01"
    }), Dom.element("path", {
      d: "M12 18h.01"
    }), Dom.element("path", {
      d: "M16 18h.01"
    })]
  });
}
export function Wallet({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-wallet ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"
    }), Dom.element("path", {
      d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"
    })]
  });
}
export function Settings({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-settings ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
    }), Dom.element("circle", {
      cx: "12",
      cy: "12",
      r: "3"
    })]
  });
}
export function Send({
  size = 24,
  className = '',
  ...props
}) {
  return Dom.element("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: ('lucide lucide-send ' + className).trim(),
    ...props,
    children: [Dom.element("path", {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"
    }), Dom.element("path", {
      d: "m21.854 2.147-10.94 10.939"
    })]
  });
}
