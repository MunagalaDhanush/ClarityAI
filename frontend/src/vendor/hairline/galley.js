/**
 * Galley: a printer's tray of set lines, each a row of word blocks. The line
 * under the pointer is lifted out whole; its neighbours follow a little, in
 * turn. Its number goes to the read-out. The slider is how high it is lifted.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, put, ringAt, rings, rrect, run, solid,
  tdone, tset, tval, tween, unproj, disposer, mk, pointer, reflect, register,
} = HL;

const W = 100, G = 15, D = 9.4, H = 9;
// where each word starts and ends, along its line
const LINES = [
  [[0, 22], [26, 60], [64, 78]],
  [[0, 34], [38, 52], [56, 90]],
  [[0, 14], [18, 48]],
  [[0, 28], [32, 44], [48, 100]],
  [[0, 40], [44, 70], [74, 88]],
  [[0, 18], [22, 58], [62, 96]],
  [[0, 30], [34, 50]],
];
const N = LINES.length, REST = [0, 2.4, 0, 0, 8, 1.6, 0], START = 4;
const X0 = -7, X1 = W + 7, Y0 = -6, Y1 = (N - 1) * G + D + 6, WALL = 6, WR = 6, WT = 2.6;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let high = value;

  const C = Cam(45, 0.5, 1.62);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + 26], [X1, Y0, H + 26]], 200, 162);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WALL)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, WALL)), class: "nf" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), 1)), class: "nf lo" }, g);

  const lines = LINES.map((words, i) => ({
    z: tween(REST[i]), drawn: null,
    words: words.map(([a, b]) => ({ el: solid(g), shape: rings(a, i * G, b, i * G + D, 2.4, 1) })),
  }));

  // the near wall covers the feet of the last lines
  const iF = LR(ringAt(P, run(inner, front), WALL)), oT = LR(ringAt(P, run(outer, front), WALL)), oB = LR(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);

  /** The line whose resting top is under the point; -1 outside the tray. */
  function hit([x, y]) {
    const [wx, wy] = unproj(C, x, y, H);
    if (wx < X0 || wx > X1 || wy < Y0 || wy > Y1) return -1;
    return clamp(Math.round((wy - D / 2) / G), 0, N - 1);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const line of lines) {
      const z = tval(line.z, now);
      if (z !== line.drawn) {
        line.words.forEach(({ el, shape }) => put(el, prism(P, front, shape[0], shape[1], z + 1, z + H)));
        line.drawn = z;
      }
      if (!tdone(line.z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  let act = -1, lit = null;
  function light(i) {
    if (i === lit) return;
    lit = i;
    lines.forEach((line, k) => line.words.forEach(({ el }) => el.sil.classList.toggle("hi", k === i)));
  }
  function aim(from) {
    const now = performance.now();
    lines.forEach((line, i) => {
      const far = Math.abs(i - act);
      const to = act < 0 ? REST[i] : far === 0 ? high : far === 1 ? high * 0.18 : 0;
      tset(line.z, to, now, Math.abs(i - from) * 40);
    });
    B.wake();
  }
  function choose(i) {
    if (i === act) return;
    const from = i >= 0 ? i : act;
    act = i;
    light(i < 0 ? START : i);
    read.textContent = i < 0 ? "rest" : "line " + (i + 1);
    aim(from);
  }

  light(START);
  bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { high = v; if (act >= 0) aim(act); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "galley",
  means: "A printer's tray of set lines: the one under the pointer is lifted out, as an answer is from a meeting.",
  rules: [1, 2, 5, 9],
  range: [12, 18, 24],
  tour: [[150, 130], [200, 175], [170, 215], null],
  mount,
});
