/* Original Lottie animations, built here so the site needs no extra files. */
(() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(1);
  const GOLD = '#ffc53d', TEAL = '#2ed3bd', CREAM = '#fff1d6', CORAL = '#e8463a', PEACH = '#ff8d6b', YELLOW = '#ffe08a', WHITE = '#ffffff', DARK = '#07181c';

  /* small builders for the Lottie JSON format */
  const still = k => ({ a: 0, k });
  const keys = (...list) => ({ a: 1, k: list.map(([t, v]) => ({ t, s: [].concat(v), i: { x: [.55], y: [1] }, o: { x: [.45], y: [0] } })) });
  const group = (items, t = {}) => ({ ty: 'gr', it: [...items, { ty: 'tr', p: t.p || still([0, 0]), a: still([0, 0]), s: t.s || still([100, 100]), r: t.r || still(0), o: t.o || still(100) }] });
  const rect = (x, y, w, h, r = 0) => ({ ty: 'rc', d: 1, p: still([x, y]), s: still([w, h]), r: still(r) });
  const oval = (x, y, w, h = w) => ({ ty: 'el', d: 1, p: still([x, y]), s: still([w, h]) });
  const path = (v, o, i, c = false) => ({ ty: 'sh', ks: still({ c, v, o: o || v.map(() => [0, 0]), i: i || v.map(() => [0, 0]) }) });
  const star = (points, outer, inner) => ({ ty: 'sr', sy: 1, d: 1, pt: still(points), p: still([0, 0]), r: still(0), ir: still(inner), is: still(0), or: still(outer), os: still(0) });
  const fill = c => ({ ty: 'fl', c: still(rgb(c)), o: still(100) });
  const line = (c, w, dash) => ({ ty: 'st', c: still(rgb(c)), o: still(100), w: still(w), lc: 2, lj: 2, ...(dash && { d: [{ n: 'd', v: still(dash[0]) }, { n: 'g', v: still(dash[1]) }, { n: 'o', v: still(0) }] }) });
  const trim = (s, e) => ({ ty: 'tm', s, e, o: still(0), m: 1 });
  const layer = (shapes, k = {}) => ({ ddd: 0, ty: 4, sr: 1, ao: 0, st: 0, bm: 0, shapes, ks: { o: k.o || still(100), r: k.r || still(0), p: k.p || still([0, 0, 0]), a: k.a || still([0, 0, 0]), s: k.s || still([100, 100, 100]) } });
  /* the JSON round trip gives every path its own points: the player rewrites them in place */
  const movie = (w, h, end, layers) => JSON.parse(JSON.stringify({ v: '5.7.4', fr: 30, ip: 0, op: end, w, h, assets: [], layers: layers.map((l, n) => ({ ...l, ind: n + 1, ip: 0, op: end })) }));

  window.ANIM = {
    /* three twinkling stars */
    sparkle: () => movie(100, 100, 60, [[32, 34, 26, GOLD, 0], [72, 60, 20, YELLOW, 16], [34, 80, 13, WHITE, 28]].map(([x, y, r, c, t]) =>
      layer([group([star(4, r, r * .26), fill(c)])], {
        p: still([x, y, 0]),
        s: keys([t, [0, 0, 100]], [t + 15, [100, 100, 100]], [t + 30, [0, 0, 100]]),
        r: keys([t, 0], [t + 30, 90])
      }))),

    /* rings spreading out from the play button */
    pulse: () => movie(200, 200, 60, [
      layer([group([oval(0, 0, 70), line(GOLD, 3)])], { p: still([100, 100, 0]), s: keys([0, [100, 100, 100]], [59, [270, 270, 100]]), o: keys([0, 80], [59, 0]) }),
      layer([group([oval(0, 0, 70), line(WHITE, 2)])], { p: still([100, 100, 0]), s: keys([24, [100, 100, 100]], [59, [210, 210, 100]]), o: keys([0, 0], [23, 0], [24, 70], [59, 0]) })
    ]),

    /* scroll hint */
    mouse: () => movie(40, 60, 45, [
      layer([group([oval(0, 0, 6, 10), fill(GOLD)])], { p: keys([0, [20, 19, 0]], [32, [20, 37, 0]]), o: keys([0, 0], [6, 100], [24, 100], [36, 0]) }),
      layer([group([rect(20, 30, 26, 42, 13), line(WHITE, 3)])])
    ]),

    /* brush line that draws itself under the name */
    underline: () => movie(420, 44, 50, [
      layer([group([path([[10, 29], [200, 16], [410, 11]], [[60, -13], [70, -7], [0, 0]], [[0, 0], [-70, 5], [-60, -1]]), trim(still(0), keys([14, 0], [38, 100])), line(GOLD, 10)])]),
      layer([group([path([[66, 37], [226, 29], [372, 28]], [[55, -6], [50, -2], [0, 0]], [[0, 0], [-60, 2], [-50, -1]]), trim(still(0), keys([24, 0], [48, 100])), line(TEAL, 5)])])
    ]),

    /* design card: the Pen Tool draws a heart. Click, drag out handles, close the path, fill */
    design: () => {
      const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], none = [0, 0];
      /* a path whose shape changes over time */
      const morph = list => ({ ty: 'sh', ks: { a: 1, k: list.map(([t, s]) => ({ t, s: [s], i: { x: .55, y: 1 }, o: { x: .45, y: 0 } })) } });
      const curve = (p, q, out, into) => ({ c: false, v: [p, q], o: [out, none], i: [none, into] });
      const shown = (from, until = 150) => keys([from - 1, 0], [from, 100], [until, 100], [until + 14, 0]);

      /* anchor points, and how far each handle is dragged */
      const T = [120, 42], L = [72, 52], B = [120, 112], R = [168, 52];
      const dragL = [0, 30], dragR = [0, -30], home = [190, 92];
      const clicks = [[T, 10], [L, 30], [B, 64], [R, 90], [T, 122]];

      const pen = layer([
        group([oval(0, 14, 5), fill(DARK)]),
        group([path([[0, 2], [0, 11]]), line(DARK, 1.6)]),
        group([path([[0, 0], [9, 14], [6, 25], [-6, 25], [-9, 14]], [none, [1, 5], none, [-2, -4], none], [none, none, [2, -4], none, [-1, 5]], true), fill(WHITE), line(DARK, 3)]),
        group([rect(0, 30, 17, 6, 1.5), fill(WHITE), line(DARK, 3)])
      ], {
        p: keys([0, home], [10, T], [14, T], [30, L], [32, L], [44, add(L, dragL)], [48, add(L, dragL)], [64, B], [74, B], [90, R], [92, R], [104, add(R, dragR)], [108, add(R, dragR)], [122, T], [142, T], [169, home]),
        r: still(-36),
        s: keys([0, [115, 115, 100]], ...clicks.flatMap(([, t]) => [[t - 3, [115, 115, 100]], [t, [96, 96, 100]], [t + 4, [115, 115, 100]]]))
      });
      /* the small "o" Illustrator shows when the next click will close the path */
      const closing = layer([group([oval(0, 0, 8), line(WHITE, 2)])], { p: still([T[0] - 13, T[1] + 9, 0]), o: keys([113, 0], [117, 100], [126, 100], [130, 0]) });

      const ripples = clicks.map(([at, t]) => layer([group([oval(0, 0, 14), line(WHITE, 2)])], {
        p: still([...at, 0]), s: keys([t, [30, 30, 100]], [t + 11, [200, 200, 100]]), o: keys([t - 1, 0], [t, 90], [t + 11, 0])
      }));

      const handle = (q, d, from, to, until) => layer([
        group([oval(0, 0, 8), fill(GOLD)], { p: keys([from, q], [to, add(q, d)]) }),
        group([oval(0, 0, 8), fill(GOLD)], { p: keys([from, q], [to, sub(q, d)]) }),
        group([morph([[from, curve(q, q, none, none)], [to, curve(sub(q, d), add(q, d), none, none)]]), line(GOLD, 2)])
      ], { o: keys([from - 1, 0], [from, 100], [until, 100], [until + 5, 0]) });

      /* the newest anchor is solid, earlier ones are hollow */
      const anchors = clicks.slice(0, 4).flatMap(([at, t], n) => [
        layer([group([rect(0, 0, 9, 9, 1), fill(TEAL)])], { p: still([...at, 0]), o: keys([t - 1, 0], [t, 100], [clicks[n + 1][1] - 1, 100], [clicks[n + 1][1], 0]) }),
        layer([group([rect(0, 0, 10, 10, 1), fill(WHITE), line(TEAL, 4)])], {
          p: still([...at, 0]), o: shown(t), s: keys([t, [0, 0, 100]], [t + 6, [140, 140, 100]], [t + 11, [100, 100, 100]])
        })
      ]);

      /* each piece of the path follows the pen, then bends while the handle is dragged */
      const segment = (from, frames) => layer([group([morph(frames), line(TEAL, 5)])], { o: shown(from) });
      const segments = [
        segment(14, [[14, curve(T, T, none, none)], [30, curve(T, L, [-12, -22], none)], [32, curve(T, L, [-12, -22], none)], [44, curve(T, L, [-12, -22], sub(none, dragL))]]),
        segment(48, [[48, curve(L, L, none, none)], [64, curve(L, B, dragL, [-24, -18])]]),
        segment(74, [[74, curve(B, B, none, none)], [90, curve(B, R, [24, -18], none)], [92, curve(B, R, [24, -18], none)], [104, curve(B, R, [24, -18], sub(none, dragR))]]),
        segment(108, [[108, curve(R, R, none, none)], [122, curve(R, T, dragR, [12, -22])]])
      ];

      const heart = layer([group([path([T, L, B, R],
        [[-12, -22], dragL, [24, -18], dragR],
        [[12, -22], sub(none, dragL), [-24, -18], sub(none, dragR)], true), fill(CORAL)])], {
        a: still([120, 70, 0]), p: still([120, 70, 0]), o: keys([124, 0], [133, 100], [150, 100], [164, 0]),
        s: keys([124, [80, 80, 100]], [133, [108, 108, 100]], [140, [100, 100, 100]])
      });

      return movie(240, 144, 170, [pen, closing, ...ripples, handle(L, dragL, 32, 44, 64), handle(R, dragR, 92, 104, 122), ...anchors, ...segments, heart]);
    },
    /* video card: clips dropping onto a timeline, then the playhead runs */
    video: () => {
      const clips = [[12, 24, 70, TEAL, 0], [86, 24, 52, CREAM, 6], [142, 24, 86, TEAL, 12], [40, 56, 96, CORAL, 9], [140, 56, 64, PEACH, 15]];
      return movie(240, 120, 120, [
        layer([group([rect(0, 52, 3, 96, 1), fill(WHITE)]), group([path([[-7, -2], [7, -2], [0, 9]], null, null, true), fill(WHITE)])],
          { p: keys([0, [14, 6, 0]], [26, [14, 6, 0]], [104, [226, 6, 0]], [119, [14, 6, 0]]) }),
        ...clips.map(([x, y, w, c, d]) => layer([group([rect(w / 2, 0, w, 18, 5), fill(c)])], {
          p: keys([d, [x + 36, y, 0]], [d + 14, [x, y, 0]]),
          o: keys([d, 0], [d + 10, 100], [106, 100], [119, 0])
        })),
        ...Array.from({ length: 28 }, (_, i) => {
          const h = [8, 15, 22, 12, 19, 10, 17][i % 7], d = (i % 5) * 6;
          return layer([group([rect(0, 0, 4, h, 2), fill(GOLD)])], {
            p: still([16 + i * 7.6, 90, 0]),
            s: keys([0, [100, 40, 100]], [d + 10, [100, 125, 100]], [60, [100, 55, 100]], [d + 74, [100, 115, 100]], [119, [100, 40, 100]])
          });
        }),
        ...[24, 56, 90].map(y => layer([group([rect(120, y, 224, 26, 7), fill('#173a41')])]))
      ]);
    },

    /* paper plane for the contact panel */
    plane: () => movie(200, 100, 90, [
      layer([group([path([[-20, -3], [24, -16], [3, 18], [-3, 5]], null, null, true), fill(GOLD)]), group([path([[-3, 5], [24, -16]]), line(DARK, 2)])], {
        p: keys([0, [20, 76, 0]], [20, [54, 56, 0]], [44, [116, 38, 0]], [64, [164, 36, 0]], [89, [182, 26, 0]]),
        r: keys([0, -18], [30, -8], [60, 8], [89, -6]),
        o: keys([0, 0], [8, 100], [76, 100], [89, 0])
      }),
      layer([group([path([[8, 82], [80, 44], [164, 40]], [[30, 0], [30, -26], [0, 0]], [[0, 0], [-34, 26], [-30, 12]]), trim(still(0), keys([0, 0], [64, 92])), line(TEAL, 3, [6, 9])])], { o: keys([70, 100], [89, 0]) })
    ]),

    /* confetti burst */
    confetti: () => {
      let seed = 7;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const colours = [GOLD, TEAL, CREAM, CORAL, PEACH, YELLOW];
      return movie(300, 200, 45, Array.from({ length: 40 }, (_, i) => {
        const a = rand() * Math.PI * 2, far = 55 + rand() * 90;
        const x = 150 + Math.cos(a) * far, y = 100 + Math.sin(a) * far * .66;
        return layer([group([rect(0, 0, 6 + rand() * 5, 10 + rand() * 6, 2), fill(colours[i % colours.length])])], {
          p: keys([0, [150, 100, 0]], [18, [x, y, 0]], [44, [x, y + 46, 0]]),
          r: keys([0, 0], [44, (rand() - .5) * 720]),
          o: keys([0, 0], [1, 100], [30, 100], [44, 0])
        });
      }));
    }
  };
})();
