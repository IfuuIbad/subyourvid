import { n as e } from './rolldown-runtime-WkwZ5CU-.js';
import { a as t, n, r, t as i } from './app-BruFbVYY.js';
import {
    A as a,
    C as o,
    D as s,
    E as c,
    O as l,
    S as u,
    T as d,
    _ as f,
    a as p,
    b as m,
    c as h,
    d as g,
    f as _,
    h as v,
    i as y,
    k as b,
    l as x,
    m as S,
    o as C,
    p as ee,
    r as w,
    t as T,
    u as E,
    w as D,
    x as O,
} from './projectApi-CkmHwC9b.js';
import { t as k } from './jsx-runtime-BZi9cxqW.js';
var A = e(t(), 1),
    j = k();
function M({ open: e, onClose: t, onStartTour: n }) {
    let r = a();
    return e
        ? (0, j.jsx)(`div`, {
              className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
              children: (0, j.jsxs)(`div`, {
                  role: `dialog`,
                  'aria-label': r(`cheatsheet.title`),
                  className: `max-h-full w-full max-w-2xl overflow-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
                  children: [
                      (0, j.jsxs)(`div`, {
                          className: `flex items-center justify-between`,
                          children: [
                              (0, j.jsx)(`h2`, { className: `text-sm font-medium`, children: r(`cheatsheet.title`) }),
                              (0, j.jsx)(`button`, {
                                  type: `button`,
                                  onClick: t,
                                  className: `text-xs text-muted hover:text-ink`,
                                  children: r(`cheatsheet.close`),
                              }),
                          ],
                      }),
                      (0, j.jsxs)(`div`, {
                          'data-quickstart': !0,
                          className: `mt-4 rounded-sm border border-line bg-surface/50 px-3 py-2`,
                          children: [
                              (0, j.jsx)(`h3`, {
                                  className: `text-xs font-medium tracking-wide text-accent uppercase`,
                                  children: r(`hint.title`),
                              }),
                              (0, j.jsx)(`p`, { className: `mt-1 text-xs text-muted`, children: r(`hint.steps`) }),
                              (0, j.jsx)(`p`, { className: `text-xs text-muted`, children: r(`hint.shortcuts`) }),
                              n &&
                                  (0, j.jsx)(`button`, {
                                      type: `button`,
                                      'data-tour-start': !0,
                                      onClick: n,
                                      className: `mt-2 rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10`,
                                      children: r(`tour.start`),
                                  }),
                          ],
                      }),
                      (0, j.jsx)(`div`, {
                          className: `mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2`,
                          children: s.map(({ group: e, shortcuts: t }) =>
                              (0, j.jsxs)(
                                  `div`,
                                  {
                                      children: [
                                          (0, j.jsx)(`h3`, {
                                              className: `text-xs font-medium tracking-wide text-muted uppercase`,
                                              children: r(`keymap.group.${e}`),
                                          }),
                                          (0, j.jsx)(`dl`, {
                                              className: `mt-2 space-y-1`,
                                              children: t.map((e) =>
                                                  (0, j.jsxs)(
                                                      `div`,
                                                      {
                                                          className: `flex items-center justify-between gap-4 text-sm`,
                                                          children: [
                                                              (0, j.jsx)(`dt`, { children: r(`shortcut.${e.id}`) }),
                                                              (0, j.jsxs)(`dd`, {
                                                                  className: `flex shrink-0 items-center gap-1`,
                                                                  children: [
                                                                      e.keys.map((e) =>
                                                                          (0, j.jsx)(
                                                                              `kbd`,
                                                                              {
                                                                                  className: `rounded border border-line bg-surface px-1.5 py-0.5 text-xs text-muted`,
                                                                                  children: e,
                                                                              },
                                                                              e,
                                                                          ),
                                                                      ),
                                                                      e.alias &&
                                                                          (0, j.jsxs)(`span`, {
                                                                              className: `flex items-center gap-1`,
                                                                              children: [
                                                                                  (0, j.jsx)(`span`, {
                                                                                      className: `text-[10px] text-muted`,
                                                                                      children: `/`,
                                                                                  }),
                                                                                  e.alias.map((e) =>
                                                                                      (0, j.jsx)(
                                                                                          `kbd`,
                                                                                          {
                                                                                              className: `rounded border border-line bg-surface px-1.5 py-0.5 text-xs text-muted`,
                                                                                              children: e,
                                                                                          },
                                                                                          e,
                                                                                      ),
                                                                                  ),
                                                                              ],
                                                                          }),
                                                                  ],
                                                              }),
                                                          ],
                                                      },
                                                      e.id,
                                                  ),
                                              ),
                                          }),
                                      ],
                                  },
                                  e,
                              ),
                          ),
                      }),
                      (0, j.jsx)(`p`, { className: `mt-4 text-xs text-muted`, children: r(`cheatsheet.dragNote`) }),
                  ],
              }),
          })
        : null;
}
function N({ onDismiss: e }) {
    let t = a();
    return (0, j.jsxs)(`div`, {
        className: `flex items-center gap-3 border-b border-line bg-accent/5 px-4 py-2`,
        children: [
            (0, j.jsx)(`span`, { className: `shrink-0 text-xs font-medium text-accent`, children: t(`hint.title`) }),
            (0, j.jsx)(`span`, { className: `text-xs text-muted`, children: t(`hint.steps`) }),
            (0, j.jsx)(`span`, { className: `hidden text-xs text-muted sm:inline`, children: t(`hint.shortcuts`) }),
            (0, j.jsx)(`button`, {
                type: `button`,
                onClick: e,
                className: `ml-auto shrink-0 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
                children: t(`hint.dismiss`),
            }),
        ],
    });
}
function P({ orientation: e, label: t, onDelta: n }) {
    let r = (0, A.useRef)(0);
    return (0, j.jsx)(`div`, {
        role: `separator`,
        'aria-label': t,
        'aria-orientation': e,
        title: t,
        className:
            e === `vertical`
                ? `w-1 shrink-0 cursor-col-resize bg-line hover:bg-accent focus-visible:bg-accent`
                : `h-1 shrink-0 cursor-row-resize bg-line hover:bg-accent focus-visible:bg-accent`,
        onPointerDown: (t) => {
            ((r.current = e === `vertical` ? t.clientX : t.clientY), t.currentTarget.setPointerCapture(t.pointerId));
        },
        onPointerMove: (t) => {
            if (!t.currentTarget.hasPointerCapture(t.pointerId)) return;
            let i = e === `vertical` ? t.clientX : t.clientY;
            (n(i - r.current), (r.current = i));
        },
        onPointerUp: (e) => {
            e.currentTarget.releasePointerCapture(e.pointerId);
        },
    });
}
function F() {
    return typeof window > `u` ? null : window.localStorage;
}
var te = `subyourvid.palette.recent`,
    ne = 5;
function I(e = F()) {
    try {
        let t = JSON.parse(e?.getItem(te) ?? `[]`);
        return Array.isArray(t) ? t.filter((e) => typeof e == `string`) : [];
    } catch {
        return [];
    }
}
function re(e, t = F()) {
    let n = [e, ...I(t).filter((t) => t !== e)].slice(0, ne);
    t?.setItem(te, JSON.stringify(n));
}
function ie(e, t) {
    let n = t.toLowerCase(),
        r = 0,
        i = 0,
        a = -1;
    for (let t = 0; t < n.length && r < e.length; t++) n[t] === e[r] && ((i += a === t - 1 ? 2 : 1), (a = t), r++);
    return r === e.length ? i : null;
}
function L(e, t, n) {
    let r = t.trim();
    if (r === ``) {
        let t = new Map(e.map((e) => [e.id, e])),
            r = n.map((e) => t.get(e)).filter((e) => !!e),
            i = new Set(n);
        return [...r, ...e.filter((e) => !i.has(e.id))];
    }
    let i = r.toLowerCase();
    return e
        .map((e) => ({ command: e, score: ie(i, e.label) }))
        .filter((e) => e.score !== null)
        .sort((e, t) => t.score - e.score)
        .map((e) => e.command);
}
function R(e, t) {
    return t === 0 ? 0 : ((e % t) + t) % t;
}
function z(e, t, n) {
    if (e === `ArrowDown`) return { activeIndex: R(t + 1, n.length) };
    if (e === `ArrowUp`) return { activeIndex: R(t - 1, n.length) };
    if (e === `Enter`) {
        let e = n[t];
        return e ? { ranCommand: e } : {};
    }
    return {};
}
function B({ commands: e, onClose: t }) {
    let n = a(),
        [r, i] = (0, A.useState)(``),
        [s, c] = (0, A.useState)(0),
        l = (0, A.useRef)(null),
        u = (0, A.useMemo)(() => L(e, r, I()), [e, r]);
    ((0, A.useEffect)(() => {
        c(0);
    }, [r]),
        (0, A.useEffect)(() => {
            l.current?.focus();
        }, []));
    let d = (e) => {
        (re(e.id), t(), e.run());
    };
    return (0, j.jsx)(`div`, {
        className: `fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-6 pt-24`,
        children: (0, j.jsxs)(`div`, {
            role: `dialog`,
            'aria-label': n(`palette.title`),
            className: `w-full max-w-sm rounded-md border border-line bg-panel p-3 text-ink shadow-lg`,
            children: [
                (0, j.jsx)(`input`, {
                    ref: l,
                    type: `text`,
                    value: r,
                    onChange: (e) => i(e.target.value),
                    onKeyDown: (e) => {
                        let t = z(e.key, s, u);
                        (t.activeIndex !== void 0 && (e.preventDefault(), c(t.activeIndex)),
                            t.ranCommand && (e.preventDefault(), d(t.ranCommand)));
                    },
                    placeholder: n(`palette.placeholder`),
                    'aria-label': n(`palette.title`),
                    'data-palette-input': !0,
                    className: `w-full rounded-sm border border-line bg-surface px-2 py-1.5 text-sm text-ink`,
                }),
                (0, j.jsxs)(`ul`, {
                    className: `mt-2 max-h-72 overflow-auto`,
                    children: [
                        u.length === 0 &&
                            (0, j.jsx)(`li`, {
                                className: `px-2 py-1.5 text-xs text-muted`,
                                children: n(`palette.empty`),
                            }),
                        u.map((e, t) =>
                            (0, j.jsx)(
                                `li`,
                                {
                                    children: (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-palette-command': e.id,
                                        onMouseEnter: () => c(t),
                                        onClick: () => d(e),
                                        className: `w-full rounded-sm px-2 py-1.5 text-left text-sm ${t === s ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                        children: e.label,
                                    }),
                                },
                                e.id,
                            ),
                        ),
                    ],
                }),
                (0, j.jsx)(`button`, {
                    type: `button`,
                    onClick: t,
                    className: `mt-2 ${o}`,
                    children: n(`cheatsheet.close`),
                }),
            ],
        }),
    });
}
function V() {
    return { kind: `none`, durationFrames: 5 };
}
function H() {
    return {
        fontFamily: `Arial`,
        fontSize: 48,
        bold: !1,
        italic: !1,
        primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
        outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
        backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
        outlineWidth: 2,
        alignment: `BottomCenter`,
        marginV: 60,
        effects: [],
        inTransition: V(),
        outTransition: V(),
    };
}
function ae(e, t) {
    return {
        fontFamily: e?.fontFamily ?? t.fontFamily,
        fontSize: e?.fontSize ?? t.fontSize,
        bold: e?.bold ?? t.bold,
        italic: e?.italic ?? t.italic,
        primaryColor: e?.primaryColor ?? t.primaryColor,
        outlineColor: e?.outlineColor ?? t.outlineColor,
        backColor: e?.backColor ?? t.backColor,
        outlineWidth: e?.outlineWidth ?? t.outlineWidth,
        alignment: e?.alignment ?? t.alignment,
        marginV: e?.marginV ?? t.marginV,
        effects: e?.effects ?? t.effects,
        inTransition: e?.inTransition ?? t.inTransition ?? V(),
        outTransition: e?.outTransition ?? t.outTransition ?? V(),
    };
}
function oe(e) {
    return e == null || Object.keys(e).length === 0;
}
function U() {
    return [
        { id: `default`, name: `Clean White`, style: H() },
        {
            id: `bold-yellow`,
            name: `Bold Yellow`,
            style: {
                ...H(),
                fontSize: 56,
                bold: !0,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineWidth: 3,
            },
        },
        {
            id: `tiktok`,
            name: `TikTok Pop`,
            style: {
                ...H(),
                fontFamily: `Impact`,
                fontSize: 54,
                bold: !0,
                primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                outlineWidth: 4,
                marginV: 140,
            },
        },
        {
            id: `soft-glow`,
            name: `Soft Glow`,
            style: {
                ...H(),
                outlineWidth: 0,
                backColor: { red: 80, green: 160, blue: 255, alpha: 200 },
                effects: [{ type: `glow`, strength: 1.5 }],
            },
        },
        {
            id: `shake`,
            name: `Shake`,
            style: {
                ...H(),
                fontSize: 56,
                bold: !0,
                primaryColor: { red: 255, green: 82, blue: 82, alpha: 255 },
                outlineWidth: 3,
                effects: [{ type: `shake`, intensity: 1.2 }],
            },
        },
        {
            id: `laugh`,
            name: `Laugh`,
            style: {
                ...H(),
                fontSize: 56,
                bold: !0,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineColor: { red: 255, green: 140, blue: 0, alpha: 255 },
                outlineWidth: 3,
                effects: [{ type: `pop` }],
            },
        },
        {
            id: `angry`,
            name: `Angry`,
            style: {
                ...H(),
                fontSize: 58,
                bold: !0,
                primaryColor: { red: 255, green: 51, blue: 51, alpha: 255 },
                outlineWidth: 5,
                effects: [{ type: `shake`, intensity: 1.6 }],
            },
        },
        {
            id: `pop`,
            name: `Pop`,
            style: { ...H(), fontSize: 56, bold: !0, outlineWidth: 3, effects: [{ type: `pop` }] },
        },
        {
            id: `glow`,
            name: `Glow`,
            style: {
                ...H(),
                fontSize: 52,
                bold: !0,
                primaryColor: { red: 0, green: 229, blue: 255, alpha: 255 },
                outlineWidth: 2,
                effects: [{ type: `glow`, strength: 1.8 }],
            },
        },
        {
            id: `karaoke`,
            name: `Karaoke`,
            style: {
                ...H(),
                fontSize: 52,
                bold: !0,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineWidth: 3,
                effects: [{ type: `karaoke` }],
            },
        },
        {
            id: `blink`,
            name: `Blink`,
            style: { ...H(), fontSize: 52, bold: !0, outlineWidth: 3, effects: [{ type: `blink` }] },
        },
        {
            id: `fade`,
            name: `Fade`,
            style: {
                ...H(),
                effects: [
                    { type: `fadeIn`, ms: 300 },
                    { type: `fadeOut`, ms: 300 },
                ],
            },
        },
    ];
}
function W(e) {
    let t = e.trim();
    if (!t.startsWith(`#`)) return null;
    let n = t.slice(1);
    if (!/^[0-9a-fA-F]+$/.test(n)) return null;
    let r = (e) => (e << 4) | e,
        i = (e) => parseInt(n[e], 16),
        a = (e) => parseInt(n.slice(e, e + 2), 16);
    return n.length === 3 || n.length === 4
        ? { red: r(i(0)), green: r(i(1)), blue: r(i(2)), alpha: r(n.length === 4 ? i(3) : 15) }
        : n.length === 6
          ? { red: a(0), green: a(2), blue: a(4), alpha: 255 }
          : n.length === 8
            ? { red: a(0), green: a(2), blue: a(4), alpha: a(6) }
            : null;
}
function se(e) {
    let t = (e) => e.toString(16).padStart(2, `0`);
    return `#${t(e.red)}${t(e.green)}${t(e.blue)}${t(e.alpha)}`;
}
function G(e) {
    return `rgba(${e.red}, ${e.green}, ${e.blue}, ${e.alpha / 255})`;
}
function ce(e) {
    return {
        version: e.version,
        fps: { ...e.fps },
        baseStyle: e.baseStyle,
        speakers: e.speakers?.map((e) => ({ ...e })),
        cues: e.cues.map((e) => ({ ...e })),
        nextId: 1,
    };
}
function le(e) {
    return { version: e.version, fps: e.fps, baseStyle: e.baseStyle, speakers: e.speakers, cues: e.cues };
}
function ue(e, t, n, r) {
    we(t, n);
    let i = Ee(e);
    return (X(e, { id: i, startFrame: t, endFrame: n, text: r }), i);
}
function de(e, t) {
    let n = J(e, t);
    return e.cues.splice(n, 1)[0];
}
function K(e, t) {
    return e.cues.find((e) => e.id === t);
}
function q(e, t, n) {
    Y(e, t).text = n;
}
function fe(e, t, n) {
    Y(e, t).style = oe(n) ? void 0 : n;
}
function pe(e, t, n, r) {
    we(n, r);
    let i = Y(e, t);
    ((i.startFrame = n), (i.endFrame = r), De(e));
}
function me(e, t, n) {
    let r = J(e, t),
        i = { ...e.cues[r] };
    if (n <= i.startFrame || n >= i.endFrame) throw Error(`frame ${n} must lie strictly inside the cue`);
    let a = (n - i.startFrame) / xe(i),
        [o, s] = Se(i.text, a),
        c = Ee(e);
    return (
        (e.cues[r].endFrame = n),
        (e.cues[r].text = o),
        X(e, {
            id: c,
            startFrame: n,
            endFrame: i.endFrame,
            text: s,
            style: i.style,
            speakerId: i.speakerId,
            speakerSuggested: i.speakerSuggested,
            placement: i.placement,
        }),
        [t, c]
    );
}
function he(e, t) {
    let n = J(e, t);
    if (n + 1 >= e.cues.length) throw Error(`no cue after cue ${t} to merge with`);
    let r = e.cues.splice(n + 1, 1)[0],
        i = e.cues[n];
    ((i.endFrame = r.endFrame), (i.text = Ce(i.text, r.text)), i.style === void 0 && (i.style = r.style));
}
function ge(e, t) {
    if (t < 0 && e.cues.some((e) => e.startFrame + t < 0))
        throw Error(`shifting by ${t} would move a cue before frame 0`);
    for (let n of e.cues) ((n.startFrame += t), (n.endFrame += t));
    De(e);
}
function _e(e, t, n) {
    if (t < 0 || t >= n) throw Error(`invalid cue timing: start ${t} must be >= 0 and < end ${n}`);
    let r = n - t;
    if (e.some((e) => e.startFrame >= n && e.startFrame - r < 0))
        throw Error(`shifting by ${-r} would move a cue before frame 0`);
    let i = [];
    for (let a of e)
        if (a.endFrame <= t) i.push({ ...a });
        else if (a.startFrame >= n) i.push({ ...a, startFrame: a.startFrame - r, endFrame: a.endFrame - r });
        else if (a.startFrame >= t && a.endFrame <= n) continue;
        else
            a.startFrame < t
                ? i.push({ ...a, endFrame: Math.max(a.endFrame - r, t) })
                : i.push({ ...a, startFrame: t, endFrame: a.endFrame - r });
    return (i.sort((e, t) => e.startFrame - t.startFrame || e.id - t.id), i);
}
function ve(e) {
    let t = [];
    for (let n = 0; n + 1 < e.cues.length; n++) {
        let [r, i] = [e.cues[n], e.cues[n + 1]];
        r.endFrame > i.startFrame && t.push([r.id, i.id]);
    }
    return t;
}
function ye(e, t) {
    return e.cues.find((e) => be(e, t));
}
function be(e, t) {
    return t >= e.startFrame && t < e.endFrame;
}
function xe(e) {
    return e.endFrame - e.startFrame;
}
function Se(e, t) {
    let n = e.trim();
    if (n === ``) return [``, ``];
    let r = Array.from(n),
        i = [],
        a = !1;
    if (
        (r.forEach((e, t) => {
            /\s/.test(e) ? (a = !1) : (a ||= (i.push(t), !0));
        }),
        i.length === 0)
    )
        return [n, n];
    let o = Math.floor(r.length * Math.min(1, Math.max(0, t))),
        s = i[0];
    for (let e of i) Math.abs(e - o) < Math.abs(s - o) && (s = e);
    if (s === 0) {
        if (i.length === 1) return [n, n];
        s = i[1];
    }
    return [r.slice(0, s).join(``).trim(), r.slice(s).join(``).trim()];
}
function Ce(e, t) {
    let [n, r] = [e.trim(), t.trim()];
    return n === `` ? r : r === `` ? n : `${n} ${r}`;
}
function we(e, t) {
    if (e < 0 || e >= t) throw Error(`invalid cue timing: start ${e} must be >= 0 and < end ${t}`);
}
function J(e, t) {
    let n = e.cues.findIndex((e) => e.id === t);
    return (n === -1 && Te(t), n);
}
function Y(e, t) {
    return K(e, t) ?? Te(t);
}
function Te(e) {
    throw Error(`cue ${e} not found`);
}
function Ee(e) {
    let t = e.cues.reduce((e, t) => Math.max(e, t.id), 0);
    e.nextId = Math.max(e.nextId, t + 1);
    let n = e.nextId;
    return ((e.nextId += 1), n);
}
function X(e, t) {
    let n = e.cues.length;
    for (let r = 0; r < e.cues.length; r++) {
        let i = e.cues[r];
        if (i.startFrame > t.startFrame || (i.startFrame === t.startFrame && i.id > t.id)) {
            n = r;
            break;
        }
    }
    e.cues.splice(n, 0, t);
}
function De(e) {
    e.cues.sort((e, t) => e.startFrame - t.startFrame || e.id - t.id);
}
var Oe = 200,
    ke = 32;
function Ae({ x: e, y: t, label: n, items: r, onClose: i }) {
    let a = (0, A.useRef)(null),
        o = (0, A.useRef)([]);
    (0, A.useEffect)(() => {
        let e = (e) => {
            a.current?.contains(e.target) || i();
        };
        return (window.addEventListener(`pointerdown`, e), () => window.removeEventListener(`pointerdown`, e));
    }, [i]);
    let s = (e) => {
            if (e.key === `Escape`) {
                (e.preventDefault(), e.stopPropagation(), i());
                return;
            }
            if (e.key !== `ArrowDown` && e.key !== `ArrowUp`) return;
            (e.preventDefault(), e.stopPropagation());
            let t = o.current.filter((e) => e !== null);
            if (t.length === 0) return;
            let n = t.indexOf(document.activeElement);
            t[e.key === `ArrowDown` ? (n + 1) % t.length : (n - 1 + t.length) % t.length]?.focus();
        },
        c = ke * r.length + 8,
        l = Math.max(4, Math.min(e, window.innerWidth - Oe)),
        u = Math.max(4, Math.min(t, window.innerHeight - c));
    return (0, j.jsx)(`div`, {
        ref: a,
        role: `menu`,
        'aria-label': n,
        'data-context-menu': !0,
        onKeyDown: s,
        className: `fixed z-50 min-w-48 rounded-md border border-line bg-panel py-1 shadow-xl`,
        style: { left: l, top: u },
        children: r.map((e, t) =>
            (0, j.jsxs)(
                `div`,
                {
                    children: [
                        e.separatorBefore && (0, j.jsx)(`div`, { role: `separator`, className: `my-1 h-px bg-line` }),
                        (0, j.jsx)(`button`, {
                            ref: (e) => {
                                o.current[t] = e;
                            },
                            type: `button`,
                            role: `menuitem`,
                            autoFocus: t === 0,
                            onClick: () => {
                                (i(), e.onSelect());
                            },
                            className: `flex w-full items-center px-3 py-1.5 text-left text-sm hover:bg-accent/15 focus:bg-accent/15 focus:outline-none ${e.danger ? `text-red-500 hover:bg-red-500/15 focus:bg-red-500/15` : `text-ink`}`,
                            children: e.label,
                        }),
                    ],
                },
                e.label,
            ),
        ),
    });
}
var je = { center: `⊙`, top: `⬆`, bottom: `⬇`, leftSmall: `◀`, rightSmall: `▶` };
function Me({
    cues: e,
    speakers: t,
    speakerMode: n,
    fps: r,
    playheadFrame: i,
    selectedCueId: o,
    activeCueId: s,
    overlapIds: c,
    cueStyles: l,
    saveState: d,
    onRetrySave: f,
    onSelect: p,
    onEditText: h,
    onAdd: g,
    onClearStyle: _,
    onInsertBefore: v,
    onInsertAfter: S,
    autoEditId: C,
    onDuplicate: ee,
    onDelete: w,
    onSplit: T,
    onMerge: E,
    onShiftAll: D,
    className: k,
    style: M,
}) {
    let N = a(),
        [P, F] = (0, A.useState)(null),
        [te, ne] = (0, A.useState)(``),
        [I, re] = (0, A.useState)(null),
        ie = (e, t) => {
            (ne(t), F(e));
        };
    (0, A.useEffect)(() => {
        if (C === null) return;
        let t = e.find((e) => e.id === C);
        t && ie(t.id, t.text);
    }, [C]);
    let L = e.findIndex((e) => e.id === o),
        R = L === -1 ? void 0 : e[L],
        z = R !== void 0 && R.startFrame < i && i < R.endFrame,
        B = L !== -1 && L < e.length - 1,
        V = e.length > 0 && e.every((e) => e.startFrame >= 1);
    return (0, j.jsxs)(`section`, {
        className: `flex min-h-0 flex-col border border-line bg-panel ${k ?? ``}`,
        style: M,
        onContextMenu: (e) => e.preventDefault(),
        children: [
            (0, j.jsxs)(`header`, {
                className: `flex items-center justify-between border-b border-line px-3 py-2`,
                children: [
                    (0, j.jsx)(`h2`, {
                        className: `text-xs font-medium tracking-wide text-muted uppercase`,
                        children: N(`cues.title`),
                    }),
                    (0, j.jsxs)(`span`, {
                        className: `flex items-center gap-2 text-xs text-muted`,
                        children: [
                            d === `error`
                                ? (0, j.jsxs)(`button`, {
                                      type: `button`,
                                      onClick: f,
                                      title: N(`error.saveFailed`),
                                      className: `text-red-500 hover:underline`,
                                      children: [N(`cues.saveError`), ` — `, N(`error.retry`)],
                                  })
                                : (0, j.jsx)(`span`, { children: N(d === `saving` ? `cues.saving` : `cues.saved`) }),
                            (0, j.jsx)(`span`, { children: x(e.length, b()) }),
                        ],
                    }),
                ],
            }),
            (0, j.jsxs)(`div`, {
                className: `min-h-0 flex-1 overflow-y-auto`,
                children: [
                    e.length === 0 &&
                        (0, j.jsx)(`p`, { className: `px-3 py-2 text-xs text-muted`, children: N(`cues.empty`) }),
                    e.map((e, i) => {
                        let a = e.id === s,
                            u = e.id === o,
                            d = c.has(e.id) || !oe(l[e.id]) || e.speakerSuggested === !0,
                            f = t.find((t) => t.id === e.speakerId);
                        return (0, j.jsxs)(
                            `div`,
                            {
                                onContextMenu: (t) => {
                                    (t.preventDefault(),
                                        t.stopPropagation(),
                                        p(e.id),
                                        re({ x: t.clientX, y: t.clientY, cueId: e.id }));
                                },
                                className: `relative border-b border-line ${u ? `bg-accent/10` : a ? `bg-accent/5` : ``}`,
                                children: [
                                    a &&
                                        (0, j.jsx)(`span`, {
                                            className: `absolute top-0 bottom-0 left-0 w-0.5 bg-accent`,
                                        }),
                                    d &&
                                        (0, j.jsxs)(`div`, {
                                            className: `pointer-events-none absolute top-1/2 right-2 z-10 flex -translate-y-1/2 items-center gap-1`,
                                            children: [
                                                e.speakerSuggested === !0 &&
                                                    (0, j.jsx)(`span`, {
                                                        'data-cue-suggested': e.id,
                                                        title: N(`speakers.detect.badge`),
                                                        className: `rounded-sm border border-sky-500/50 px-1 text-[9px] tracking-wide text-sky-600 uppercase dark:text-sky-400`,
                                                        children: N(`speakers.detect.badge`),
                                                    }),
                                                c.has(e.id) &&
                                                    (0, j.jsx)(`span`, {
                                                        title: N(`cues.overlapBadge`),
                                                        className: `rounded-sm border border-amber-500/50 px-1 text-[9px] tracking-wide text-amber-600 uppercase dark:text-amber-400`,
                                                        children: N(`cues.overlapBadge`),
                                                    }),
                                                !oe(l[e.id]) &&
                                                    (0, j.jsx)(`button`, {
                                                        type: `button`,
                                                        'data-cue-override-badge': e.id,
                                                        title: N(`cues.clearOverride`),
                                                        onClick: () => _(e.id),
                                                        className: `pointer-events-auto rounded-sm border border-accent/40 px-1 text-[9px] tracking-wide text-accent uppercase hover:bg-accent/15`,
                                                        children: N(`cues.styled`),
                                                    }),
                                            ],
                                        }),
                                    P === e.id
                                        ? (0, j.jsxs)(`div`, {
                                              className: `flex gap-2 px-3 py-2`,
                                              children: [
                                                  (0, j.jsx)(`span`, {
                                                      className: `w-5 shrink-0 text-xs tabular-nums text-muted`,
                                                      children: i + 1,
                                                  }),
                                                  (0, j.jsx)(`textarea`, {
                                                      autoFocus: !0,
                                                      rows: 2,
                                                      value: e.text,
                                                      onChange: (t) => h(e.id, t.target.value),
                                                      onContextMenu: (e) => e.stopPropagation(),
                                                      onKeyDown: (t) => {
                                                          t.key === `Escape` &&
                                                              (t.preventDefault(),
                                                              t.stopPropagation(),
                                                              h(e.id, te),
                                                              F(null));
                                                      },
                                                      onBlur: () => F(null),
                                                      className: `min-w-0 flex-1 rounded-sm border border-accent bg-surface px-2 py-1 text-sm text-ink`,
                                                  }),
                                              ],
                                          })
                                        : (0, j.jsxs)(`button`, {
                                              type: `button`,
                                              'data-cue-row': e.id,
                                              onClick: () => p(e.id),
                                              onDoubleClick: () => ie(e.id, e.text),
                                              onKeyDown: (t) => {
                                                  t.key === `Enter` && (t.preventDefault(), ie(e.id, e.text));
                                              },
                                              className: `flex w-full gap-2 py-2 pl-3 text-left ${e.speakerSuggested === !0 ? `pr-40` : d ? `pr-24` : `pr-3`} ${u ? `text-ink` : `text-muted hover:bg-surface`}`,
                                              children: [
                                                  (0, j.jsx)(`span`, {
                                                      className: `w-5 shrink-0 text-xs tabular-nums`,
                                                      children: i + 1,
                                                  }),
                                                  (0, j.jsxs)(`span`, {
                                                      className: `min-w-0 flex-1`,
                                                      children: [
                                                          (0, j.jsx)(`span`, {
                                                              className: `block truncate text-sm`,
                                                              children: e.text,
                                                          }),
                                                          (0, j.jsxs)(`span`, {
                                                              className: `block text-xs tabular-nums`,
                                                              children: [
                                                                  x(e.startFrame, b()),
                                                                  `–`,
                                                                  x(e.endFrame, b()),
                                                                  ` ·`,
                                                                  ` `,
                                                                  x(xe(e), b()),
                                                                  ` f`,
                                                                  (0, j.jsxs)(`span`, {
                                                                      className: `ml-2 text-muted/60`,
                                                                      children: [
                                                                          y(r, e.startFrame),
                                                                          `–`,
                                                                          y(r, e.endFrame),
                                                                      ],
                                                                  }),
                                                                  f &&
                                                                      (0, j.jsxs)(`span`, {
                                                                          className: `ml-2 inline-flex items-center gap-1`,
                                                                          children: [
                                                                              (0, j.jsx)(`span`, {
                                                                                  'aria-hidden': !0,
                                                                                  className: `h-2 w-2 shrink-0 rounded-full`,
                                                                                  style: { backgroundColor: f.color },
                                                                              }),
                                                                              f.name,
                                                                          ],
                                                                      }),
                                                                  !f &&
                                                                      t.length > 0 &&
                                                                      n === `manual` &&
                                                                      (0, j.jsx)(`span`, {
                                                                          'data-speaker-hint': e.id,
                                                                          className: `ml-2 text-muted/60 italic`,
                                                                          children: N(`cues.speakerHint`),
                                                                      }),
                                                                  e.placement &&
                                                                      (0, j.jsx)(`span`, {
                                                                          className: `ml-1.5`,
                                                                          title: N(`placement.${e.placement}`),
                                                                          children: je[e.placement],
                                                                      }),
                                                              ],
                                                          }),
                                                      ],
                                                  }),
                                              ],
                                          }),
                                ],
                            },
                            e.id,
                        );
                    }),
                ],
            }),
            (0, j.jsxs)(`div`, {
                className: `flex flex-wrap items-center gap-1 border-t border-line px-2 py-2`,
                children: [
                    (0, j.jsx)(`button`, { type: `button`, onClick: g, className: u, children: N(`cues.add`) }),
                    R !== void 0 &&
                        (0, j.jsxs)(j.Fragment, {
                            children: [
                                (0, j.jsx)(`button`, {
                                    type: `button`,
                                    onClick: () => v(R.id),
                                    className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                    children: N(`cues.insertBefore`),
                                }),
                                (0, j.jsx)(`button`, {
                                    type: `button`,
                                    onClick: () => S(R.id),
                                    className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                    children: N(`cues.insertAfter`),
                                }),
                            ],
                        }),
                    (0, j.jsx)(`span`, { className: `mx-1 h-4 w-px bg-line` }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: R === void 0,
                        onClick: () => R && ee(R.id),
                        className: O,
                        children: N(`cues.duplicate`),
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: R === void 0,
                        onClick: () => R && w(R.id),
                        className: m,
                        children: N(`cues.delete`),
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: !z,
                        onClick: () => R && T(R.id),
                        className: O,
                        children: N(`cues.split`),
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: !B,
                        onClick: () => R && E(R.id),
                        className: O,
                        children: N(`cues.merge`),
                    }),
                    (0, j.jsx)(`span`, { className: `mx-1 h-4 w-px bg-line` }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: !V,
                        onClick: () => D(-1),
                        className: O,
                        children: N(`cues.shiftBack`),
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        disabled: e.length === 0,
                        onClick: () => D(1),
                        className: O,
                        children: N(`cues.shiftForward`),
                    }),
                ],
            }),
            I &&
                (0, j.jsx)(Ae, {
                    x: I.x,
                    y: I.y,
                    label: N(`cues.menu.label`),
                    onClose: () => re(null),
                    items: [
                        { label: N(`cues.menu.insertBefore`), onSelect: () => v(I.cueId) },
                        { label: N(`cues.menu.insertAfter`), onSelect: () => S(I.cueId) },
                        { label: N(`cues.menu.duplicate`), separatorBefore: !0, onSelect: () => ee(I.cueId) },
                        { label: N(`cues.menu.delete`), danger: !0, onSelect: () => w(I.cueId) },
                    ],
                }),
        ],
    });
}
var Ne = [
    {
        kind: `mp4_landscape`,
        labelKey: `export.layout.landscape`,
        descKey: `export.layout.landscape.desc`,
        width: 1920,
        height: 1080,
    },
    {
        kind: `mp4_shorts`,
        labelKey: `export.layout.shorts`,
        descKey: `export.layout.shorts.desc`,
        width: 1080,
        height: 1920,
    },
];
function Pe(e, t) {
    return t > e ? [`mp4_shorts`] : [`mp4_landscape`];
}
function Fe(e) {
    return { kinds: [...new Set(e)] };
}
function Ie(e, t) {
    return `/api/projects/${e}/export?format=${t}`;
}
function Le(e) {
    switch (e.status) {
        case `queued`:
            return { stageKey: `export.stage.queued`, showProgress: !0, action: `none`, terminal: !1 };
        case `running`:
            return { stageKey: `export.stage.running`, showProgress: !0, action: `none`, terminal: !1 };
        case `done`:
            return { stageKey: `export.stage.done`, showProgress: !1, action: `download`, terminal: !0 };
        case `failed`:
            return { stageKey: `export.stage.error`, showProgress: !1, action: `retry`, terminal: !0 };
    }
}
function Re(e) {
    return `export.kind.${e}`;
}
function ze(e) {
    return e === `mp4_shorts` || e === `mp4_landscape`;
}
function Be(e) {
    return e.some((e) => !Le(e).terminal);
}
var Ve = 1e3,
    He = [`srt`, `vtt`, `ass`];
function Ue({ jobs: e, onRetry: t }) {
    let n = a();
    return (0, j.jsx)(`ul`, {
        className: `mt-2 space-y-2`,
        children: e.map((e) => {
            let r = Le(e);
            return (0, j.jsxs)(
                `li`,
                {
                    className: `rounded-sm border border-line px-3 py-2`,
                    children: [
                        (0, j.jsxs)(`div`, {
                            className: `flex items-center gap-2`,
                            children: [
                                (0, j.jsx)(`span`, { className: `text-xs`, children: n(Re(e.kind)) }),
                                (0, j.jsx)(`span`, { className: `text-xs text-muted`, children: n(r.stageKey) }),
                                r.showProgress &&
                                    (0, j.jsx)(`span`, {
                                        className: `ml-auto font-mono text-[10px] text-muted`,
                                        children: n(`export.progress`, { percent: e.progress }),
                                    }),
                                r.action === `download` &&
                                    (0, j.jsx)(`a`, {
                                        href: e.outputUrl,
                                        download: !0,
                                        className: `ml-auto inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                        children: n(`export.download`),
                                    }),
                                r.action === `retry` &&
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        onClick: () => t(e),
                                        className: `ml-auto inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                        children: n(`export.retry`),
                                    }),
                            ],
                        }),
                        r.showProgress &&
                            (0, j.jsx)(`div`, {
                                role: `progressbar`,
                                'aria-valuenow': e.progress,
                                'aria-valuemin': 0,
                                'aria-valuemax': 100,
                                'aria-label': n(Re(e.kind)),
                                className: `mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface`,
                                children: (0, j.jsx)(`div`, {
                                    className: `h-full bg-accent`,
                                    style: { width: `${e.progress}%` },
                                }),
                            }),
                        e.status === `failed` &&
                            (0, j.jsxs)(j.Fragment, {
                                children: [
                                    (0, j.jsx)(`p`, {
                                        className: `mt-1 text-xs text-muted`,
                                        children: n(`error.exportFailed`),
                                    }),
                                    e.error &&
                                        (0, j.jsxs)(`p`, {
                                            className: `mt-0.5 font-mono text-[10px] text-muted`,
                                            children: [n(`error.detail`), `: `, e.error],
                                        }),
                                ],
                            }),
                    ],
                },
                e.id,
            );
        }),
    });
}
function We({ kind: e }) {
    let t = e === `mp4_shorts`;
    return (0, j.jsxs)(`svg`, {
        viewBox: t ? `0 0 27 48` : `0 0 48 27`,
        className: t ? `h-10 w-[22px]` : `h-[22px] w-10`,
        'aria-hidden': !0,
        children: [
            (0, j.jsx)(`rect`, {
                x: `1`,
                y: `1`,
                width: t ? 25 : 46,
                height: t ? 46 : 25,
                rx: `3`,
                fill: `none`,
                stroke: `currentColor`,
                strokeWidth: `2`,
            }),
            (0, j.jsx)(`path`, { d: t ? `M10 18 L18 24 L10 30 Z` : `M19 8 L30 13.5 L19 19 Z`, fill: `currentColor` }),
        ],
    });
}
function Ge({ projectId: e, sourceWidth: t, sourceHeight: n, onClose: r }) {
    let i = a(),
        [s, c] = (0, A.useState)(`subtitles`),
        [l, d] = (0, A.useState)(() => Pe(t, n)),
        [f, p] = (0, A.useState)([]),
        [m, h] = (0, A.useState)(void 0),
        g = (0, A.useRef)(!1),
        v = (0, A.useRef)(f);
    ((v.current = f),
        (0, A.useEffect)(() => {
            let t = !1;
            return (
                fetch(`/api/projects/${e}/export-jobs`)
                    .then((e) => (e.ok ? e.json() : Promise.reject(Error(String(e.status)))))
                    .then((e) => {
                        t || p(e.jobs.filter((e) => ze(e.kind)));
                    })
                    .catch(() => {}),
                () => {
                    t = !0;
                }
            );
        }, [e]));
    let y = Be(f);
    (0, A.useEffect)(() => {
        if (!y) return;
        let t = !1,
            n = async () => {
                if (!g.current) {
                    g.current = !0;
                    try {
                        let n = v.current.filter((e) => !Le(e).terminal),
                            r = await Promise.all(
                                n.map((t) =>
                                    fetch(`/api/projects/${e}/export-jobs/${t.id}`).then((e) => (e.ok ? e.json() : t)),
                                ),
                            );
                        if (t) return;
                        let i = new Map(r.map((e) => [e.id, e]));
                        p((e) => e.map((e) => i.get(e.id) ?? e));
                    } catch {
                    } finally {
                        g.current = !1;
                    }
                }
            };
        n();
        let r = window.setInterval(n, Ve);
        return () => {
            ((t = !0), window.clearInterval(r));
        };
    }, [y, e]);
    let b = (e) => d((t) => (t.includes(e) ? t.filter((t) => t !== e) : [...t, e])),
        x = async (t) => {
            let n = Fe(t);
            if (n.kinds.length !== 0) {
                h(void 0);
                try {
                    let t = await fetch(`/api/projects/${e}/export-jobs`, {
                        method: `POST`,
                        headers: { 'Content-Type': `application/json` },
                        body: JSON.stringify(n),
                    });
                    if (!t.ok) {
                        h(t.status);
                        return;
                    }
                    let r = await t.json();
                    p((e) => [...r.jobs, ...e]);
                } catch {
                    h(null);
                }
            }
        };
    return (0, j.jsx)(`div`, {
        className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
        children: (0, j.jsxs)(`div`, {
            role: `dialog`,
            'aria-label': i(`export.title`),
            className: `flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
            children: [
                (0, j.jsxs)(`div`, {
                    className: `flex items-center justify-between`,
                    children: [
                        (0, j.jsx)(`h2`, { className: `text-sm font-medium`, children: i(`export.title`) }),
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            onClick: r,
                            className: O,
                            children: i(`cheatsheet.close`),
                        }),
                    ],
                }),
                (0, j.jsx)(`div`, {
                    className: `mt-3 flex gap-1 border-b border-line`,
                    children: [`subtitles`, `video`].map((e) =>
                        (0, j.jsx)(
                            `button`,
                            {
                                type: `button`,
                                'aria-pressed': s === e,
                                onClick: () => c(e),
                                className: `-mb-px border-b-2 px-2 py-1 text-xs ${s === e ? `border-accent text-ink` : `border-transparent text-muted hover:text-ink`}`,
                                children: i(e === `subtitles` ? `export.tab.subtitles` : `export.tab.video`),
                            },
                            e,
                        ),
                    ),
                }),
                (0, j.jsxs)(`div`, {
                    role: `tabpanel`,
                    hidden: s !== `subtitles`,
                    children: [
                        (0, j.jsx)(`p`, { className: `mt-3 text-xs text-muted`, children: i(`export.subtitles.hint`) }),
                        (0, j.jsx)(`div`, {
                            className: `mt-2 flex gap-2`,
                            children: He.map((t) =>
                                (0, j.jsxs)(
                                    `div`,
                                    {
                                        className: `flex flex-col items-start gap-1`,
                                        children: [
                                            (0, j.jsx)(`a`, {
                                                href: Ie(e, t),
                                                download: !0,
                                                className: o,
                                                children: i(`export.downloadFormat`, { format: t.toUpperCase() }),
                                            }),
                                            (0, j.jsx)(`span`, {
                                                className: `text-[10px] text-muted`,
                                                children: i(`export.format.${t}.hint`),
                                            }),
                                        ],
                                    },
                                    t,
                                ),
                            ),
                        }),
                    ],
                }),
                (0, j.jsxs)(`div`, {
                    role: `tabpanel`,
                    hidden: s !== `video`,
                    children: [
                        (0, j.jsx)(`p`, { className: `mt-3 text-xs text-muted`, children: i(`export.video.hint`) }),
                        (0, j.jsx)(`div`, {
                            className: `mt-2 grid grid-cols-2 gap-2`,
                            children: Ne.map((e) =>
                                (0, j.jsxs)(
                                    `label`,
                                    {
                                        className: `flex cursor-pointer items-start gap-2 rounded-sm border p-3 ${l.includes(e.kind) ? `border-accent` : `border-line hover:border-accent`}`,
                                        children: [
                                            (0, j.jsx)(`input`, {
                                                type: `checkbox`,
                                                checked: l.includes(e.kind),
                                                onChange: () => b(e.kind),
                                                className: `mt-1`,
                                                'aria-label': i(e.labelKey),
                                            }),
                                            (0, j.jsxs)(`span`, {
                                                className: `flex flex-col items-center gap-1 text-muted`,
                                                children: [
                                                    (0, j.jsx)(We, { kind: e.kind }),
                                                    (0, j.jsx)(`span`, {
                                                        className: `font-mono text-[9px] whitespace-nowrap`,
                                                        children: `${e.width}×${e.height}`,
                                                    }),
                                                ],
                                            }),
                                            (0, j.jsxs)(`span`, {
                                                className: `min-w-0`,
                                                children: [
                                                    (0, j.jsx)(`span`, {
                                                        className: `block text-xs font-medium`,
                                                        children: i(e.labelKey),
                                                    }),
                                                    (0, j.jsx)(`span`, {
                                                        className: `mt-0.5 block text-[10px] text-muted`,
                                                        children: i(e.descKey),
                                                    }),
                                                ],
                                            }),
                                        ],
                                    },
                                    e.kind,
                                ),
                            ),
                        }),
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            onClick: () => void x(l),
                            disabled: l.length === 0,
                            className: `mt-3 ${u}`,
                            children: i(`export.start`),
                        }),
                        l.length === 0 &&
                            (0, j.jsx)(`p`, {
                                className: `mt-1 text-xs text-muted`,
                                children: i(`export.selectLayout`),
                            }),
                        m !== void 0 &&
                            (0, j.jsxs)(`div`, {
                                className: `mt-1 space-y-1`,
                                children: [
                                    (0, j.jsx)(`p`, {
                                        className: `text-xs font-medium text-red-500`,
                                        children: i(`export.startError`),
                                    }),
                                    (0, j.jsx)(`p`, { className: `text-xs text-muted`, children: i(_(m)) }),
                                ],
                            }),
                        (0, j.jsx)(`h3`, { className: `mt-4 text-xs font-medium`, children: i(`export.jobs.title`) }),
                        f.length === 0
                            ? (0, j.jsx)(`p`, {
                                  className: `mt-2 text-xs text-muted`,
                                  children: i(`export.jobs.empty`),
                              })
                            : (0, j.jsx)(Ue, {
                                  jobs: f,
                                  onRetry: (e) => {
                                      ze(e.kind) && x([e.kind]);
                                  },
                              }),
                    ],
                }),
            ],
        }),
    });
}
function Ke(e, t) {
    return Math.round(C(e, t) * 1e3);
}
function qe(e) {
    return e.find(
        (e) =>
            e.type === `shake` || e.type === `pop` || e.type === `wobble` || e.type === `karaoke` || e.type === `blink`,
    );
}
function Je(e, t, n, r) {
    let i = { dx: 0, dy: 0, scale: 1, rotation: 0, alpha: 1 },
        a = qe(e);
    if (!a) return i;
    let o = p(r, n / 1e3),
        s = (t * (r.numerator / r.denominator)) / 1e3;
    switch (a.type) {
        case `shake`: {
            let e = Math.min(Math.max(2 * a.intensity, 0), 4),
                t = Math.floor(s / 3) % 2 == 0 ? 1 : -1;
            ((i.dx = t * e), (i.dy = -t * e));
            break;
        }
        case `pop`: {
            let e = Ke(r, Math.min(2, o)),
                n = Ke(r, Math.min(5, o));
            t < e
                ? (i.scale = 1 + (t / Math.max(e, 1)) * 0.17999999999999994)
                : t < n && (i.scale = 1.18 - 0.17999999999999994 * ((t - e) / Math.max(n - e, 1)));
            break;
        }
        case `wobble`: {
            let e = Math.floor(s / 5),
                n = e % 2 == 0 ? 4 : -4,
                a = e === 0 ? 0 : e % 2 == 0 ? -4 : 4,
                c = Ke(r, e * 5),
                l = Ke(r, Math.min((e + 1) * 5, o)),
                u = (t - c) / Math.max(l - c, 1);
            i.rotation = a + (n - a) * Math.min(Math.max(u, 0), 1);
            break;
        }
        case `blink`:
            i.alpha = +(Math.floor(s / 15) % 2 == 0);
    }
    return i;
}
function Ye(e, t, n) {
    let r = e.replace(
            /\r\n/g,
            `
`,
        ).split(`
`),
        i = Xe(
            r.flatMap((e) => e.split(/\s+/).filter(Boolean)),
            Math.round(n / 10),
        ),
        a = 0,
        o = t / 10;
    return r.map((e) =>
        e
            .split(/\s+/)
            .filter(Boolean)
            .map((e) => {
                let t = a === 0 ? 0 : i[a - 1],
                    n = i[a];
                return ((a += 1), { word: e, filled: Math.min(Math.max((o - t) / Math.max(n - t, 1), 0), 1) });
            }),
    );
}
function Xe(e, t) {
    let n = (e) => Math.max(Array.from(e).length, 1),
        r = e.reduce((e, t) => e + n(t), 0),
        i = [],
        a = 0;
    return (
        e.forEach((o, s) => {
            ((a += n(o)), i.push(s + 1 === e.length ? t : Math.floor((a * t) / Math.max(r, 1))));
        }),
        i
    );
}
var Ze = 0.6,
    Qe = 0.85,
    $e = 1.2,
    et = [`center`, `top`, `bottom`, `leftSmall`, `rightSmall`];
function tt(e, t) {
    switch (e) {
        case `center`:
            return `MiddleCenter`;
        case `top`:
            return `TopCenter`;
        case `bottom`:
            return `BottomCenter`;
        case `leftSmall`:
            return `MiddleLeft`;
        case `rightSmall`:
            return `MiddleRight`;
        default:
            return t;
    }
}
function nt(e) {
    return e === `leftSmall` || e === `rightSmall` ? Ze : 1;
}
function rt(e) {
    return Qe ** e;
}
function Z(e, t, n) {
    return n <= 0 ? 0 : (e.startsWith(`Bottom`) ? -1 : 1) * n * t * $e;
}
var it = [`#60a5fa`, `#f472b6`, `#34d399`, `#fbbf24`, `#a78bfa`, `#fb7185`, `#22d3ee`, `#f97316`];
function at() {
    return [
        { id: 1, name: `Pembicara A`, color: it[0] },
        { id: 2, name: `Pembicara B`, color: it[1] },
    ];
}
function ot(e) {
    if (e.length >= 8) throw Error(`a document can hold at most 8 speakers`);
    let t = e.reduce((e, t) => Math.max(e, t.id), 0) + 1,
        n = `Pembicara ${String.fromCharCode(64 + e.length + 1)}`;
    return [...e, { id: t, name: n, color: it[e.length % it.length] }];
}
function st(e, t) {
    if (!e.some((e) => e.id === t)) throw Error(`speaker ${t} not found`);
    if (e.length <= 2) throw Error(`a document needs at least 2 speakers`);
    return e.filter((e) => e.id !== t);
}
function ct(e, t, n) {
    if (!e.some((e) => e.id === t)) throw Error(`speaker ${t} not found`);
    return e.map((e) => (e.id === t ? { ...e, ...n } : e));
}
function lt(e, t, n) {
    let r = new Set(t);
    return e.map((e) => (r.has(e.id) ? { ...e, speakerId: n, speakerSuggested: void 0 } : e));
}
function ut(e, t) {
    if (e.length === 0) return [];
    let n = e.map((e) => ({ speakerId: e.id, name: e.name, color: e.color })),
        r = new Set(e.map((e) => e.id));
    return (
        t.some((e) => e.speakerId == null || !r.has(e.speakerId)) &&
            n.push({ speakerId: null, name: ``, color: `#9ca3af` }),
        n
    );
}
function dt(e) {
    let t = [...e].sort((e, t) => e.startFrame - t.startFrame || e.id - t.id),
        n = {};
    return (
        t.forEach((e, r) => {
            let i = 0;
            for (let n = 0; n < r; n++) t[n].endFrame > e.startFrame && i++;
            n[e.id] = i;
        }),
        n
    );
}
function Q(e, t, n, r) {
    let i = r ? { ...n, primaryColor: W(r) ?? n.primaryColor } : n,
        a = t ? ae(t, i) : i;
    return e ? ae(e, a) : a;
}
function ft(e, t) {
    if (e && t != null) return e.find((e) => e.id === t)?.theme;
}
function pt(e, t) {
    if (e && t != null) return e.find((e) => e.id === t)?.color;
}
function mt(e) {
    return e * (2 - e);
}
function ht(e) {
    return e * e;
}
function gt(e, t) {
    return e <= 0 ? 1 : Math.min(Math.max(t / e, 0), 1);
}
function _t(e) {
    return e === `slideUp` || e === `slideDown` || e === `wipeLeft` || e === `zoomPop` || e === `typewriter`;
}
function vt(e, t, n) {
    return e === `typewriter` && (t || n === 0) ? `fade` : e;
}
function yt(e, t, n) {
    let r = e === `slideUp` ? 1 : e === `slideDown` ? -1 : 0;
    return r === 0 ? 0 : t ? r * 40 * (1 - mt(n)) : -r * 40 * ht(n);
}
function bt(e, t, n, r) {
    let i = e === `wipeLeft`,
        a = t === `wipeLeft`;
    return !i && !a ? null : { x1: a ? r : 0, x2: i ? n : 1 };
}
function $(e, t, n, r) {
    let i = 30.000000000000004,
        a = 100;
    return (e === `zoomPop` && (a += i * (1 - n)), t === `zoomPop` && (a += i * r), a);
}
function xt(e, t, n) {
    return Math.ceil((e * n) / Math.max(t, 1));
}
function St(e, t, n) {
    return Math.ceil(((t - e) * n) / Math.max(t, 1));
}
function Ct(e, t, n, r, i, a, o) {
    let s = e
            .replace(
                /\r\n/g,
                `
`,
            )
            .split(`
`)
            .flatMap((e) => e.split(/\s+/).filter(Boolean)),
        c = n - o;
    return s.map((e, n) => {
        let l = r !== `typewriter` || t >= xt(n, s.length, i),
            u = a !== `typewriter` || t < c + St(n, s.length, o);
        return l && u;
    });
}
function wt(e, t, n, r, i, a) {
    let o = i.some((e) => e.type === `karaoke`),
        s = a
            .replace(
                /\r\n/g,
                `
`,
            )
            .split(`
`)
            .flatMap((e) => e.split(/\s+/).filter(Boolean)).length,
        c = vt(e.kind, o, s),
        l = vt(t.kind, o, s),
        u = (e) => Math.min(Math.max(e, 0), r),
        d = u(e.durationFrames),
        f = u(t.durationFrames);
    _t(c) && _t(l) && d + f > r && (f = Math.max(r - d, 0));
    let p = r - f,
        m = gt(d, n),
        h = gt(f, n - p),
        g = yt(c, !0, m) + yt(l, !1, h),
        _ = bt(c, l, m, h);
    return {
        dx: 0,
        dy: g,
        scale: $(c, l, m, h) / 100,
        clip: _,
        hiddenWords: c === `typewriter` || l === `typewriter` ? Ct(a, n, r, c, d, l, f) : null,
    };
}
var Tt = (0, A.forwardRef)(function (
    { project: e, cues: t, onFrame: n, baseStyle: r, cueStyles: i, speakers: s, videoRef: c, className: l, style: d },
    f,
) {
    let m = a(),
        { fps: h } = e,
        g = (0, A.useRef)(null),
        _ = c ?? g,
        v = (0, A.useRef)(null),
        b = (0, A.useRef)(null),
        x = (0, A.useRef)(n),
        [S, ee] = (0, A.useState)(!1),
        [T, E] = (0, A.useState)(0),
        [D, O] = (0, A.useState)(null),
        k = (0, A.useRef)({ direction: null, rate: 1 });
    ((0, A.useEffect)(() => {
        x.current = n;
    }),
        (0, A.useEffect)(() => {
            let e = 0,
                n = -1,
                a = 0,
                o = (c) => {
                    e = requestAnimationFrame(o);
                    let l = _.current,
                        u = v.current;
                    if (!l || !u) return;
                    let d = k.current;
                    if (d.direction === `back`) {
                        let e = a === 0 ? 0 : ((c - a) / 1e3) * d.rate;
                        l.currentTime = Math.max(0, l.currentTime - e);
                    }
                    a = c;
                    let f = Math.floor(l.currentTime * w(h) + 0.001);
                    (Et(u, f, h, t, i, s, r), f !== n && ((n = f), E(f), x.current?.(f, l.currentTime)));
                };
            return ((e = requestAnimationFrame(o)), () => cancelAnimationFrame(e));
        }, [h, t, i, s, r]),
        (0, A.useEffect)(() => {
            let e = b.current;
            e && document.activeElement !== e && (e.value = String(T));
        }, [T]));
    let M = (0, A.useCallback)(
            (e) => {
                let t = _.current;
                t && (t.currentTime = C(h, Math.max(0, D === null ? e : Math.min(e, D))));
            },
            [h, D],
        ),
        N = () => {
            let e = _.current;
            e &&
                ((k.current.direction = null),
                (k.current.rate = 1),
                (e.playbackRate = 1),
                e.paused ? e.play().catch(() => ee(!1)) : e.pause());
        },
        P = (e) => {
            let t = _.current;
            if (!t) return;
            let n = k.current;
            e === `pause`
                ? ((n.direction = null), (n.rate = 1), (t.playbackRate = 1), t.pause())
                : ((n.rate = n.direction === e ? Math.min(n.rate * 2, 16) : 1),
                  (n.direction = e),
                  e === `forward`
                      ? ((t.playbackRate = n.rate), t.play().catch(() => ee(!1)))
                      : (t.pause(), (t.playbackRate = 1)));
        };
    (0, A.useImperativeHandle)(
        f,
        () => ({
            togglePlay: N,
            seekToFrame: M,
            stepFrames: (e) => {
                let t = _.current;
                t && M(Math.floor(t.currentTime * w(h) + 0.001) + e);
            },
            seekToEnd: () => M(D ?? Math.max(0, e.durationFrames - 1)),
            shuttle: P,
        }),
        [h, D, e.durationFrames, M],
    );
    let F = () => {
        let e = Number(b.current?.value);
        Number.isFinite(e) && M(Math.round(e));
    };
    return (0, j.jsxs)(`section`, {
        className: `flex min-h-0 flex-col border border-line bg-panel ${l ?? ``}`,
        style: d,
        children: [
            (0, j.jsxs)(`header`, {
                className: `flex items-center justify-between border-b border-line px-3 py-2`,
                children: [
                    (0, j.jsx)(`h2`, {
                        className: `text-xs font-medium tracking-wide text-muted uppercase`,
                        children: m(`preview.title`),
                    }),
                    (0, j.jsx)(`span`, { className: `text-xs text-muted`, children: e.name }),
                ],
            }),
            (0, j.jsx)(`div`, {
                className: `flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-surface p-4`,
                children: (0, j.jsxs)(`div`, {
                    className: `relative aspect-video h-full overflow-hidden rounded-sm border border-line bg-black`,
                    children: [
                        (0, j.jsx)(`video`, {
                            ref: _,
                            src: e.videoSrc,
                            className: `absolute inset-0 h-full w-full`,
                            playsInline: !0,
                            preload: `metadata`,
                            onPlay: () => ee(!0),
                            onPause: () => ee(!1),
                            onLoadedMetadata: (e) => {
                                let { duration: t } = e.currentTarget;
                                Number.isFinite(t) && O(Math.max(0, p(h, t) - 1));
                            },
                        }),
                        (0, j.jsx)(`canvas`, {
                            ref: v,
                            className: `pointer-events-none absolute inset-0 h-full w-full`,
                        }),
                    ],
                }),
            }),
            (0, j.jsxs)(`div`, {
                className: `flex items-center gap-2 border-t border-line px-3 py-2`,
                children: [
                    (0, j.jsxs)(`button`, {
                        type: `button`,
                        onClick: N,
                        className: u,
                        children: [
                            (0, j.jsx)(`span`, { 'aria-hidden': !0, children: S ? `⏸` : `▶` }),
                            m(S ? `preview.pause` : `preview.play`),
                        ],
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        onClick: () => M(T - 1),
                        className: o,
                        'aria-label': m(`preview.stepBack`),
                        children: `‹ 1f`,
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        onClick: () => M(T + 1),
                        className: o,
                        'aria-label': m(`preview.stepForward`),
                        children: `1f ›`,
                    }),
                    (0, j.jsxs)(`label`, {
                        className: `flex items-center gap-1 text-xs text-muted`,
                        children: [
                            m(`preview.frameLabel`),
                            (0, j.jsx)(`input`, {
                                ref: b,
                                type: `number`,
                                min: 0,
                                defaultValue: 0,
                                onKeyDown: (e) => {
                                    e.key === `Enter` && F();
                                },
                                onBlur: F,
                                className: `w-20 rounded-sm border border-line bg-surface px-2 py-1 text-xs tabular-nums text-ink`,
                            }),
                        ],
                    }),
                    (0, j.jsx)(`span`, {
                        className: `text-xs tabular-nums text-muted`,
                        children: m(`preview.readout`, { timecode: y(h, T), frame: T }),
                    }),
                ],
            }),
        ],
    });
});
function Et(e, t, n, r, i, a, o) {
    let s = e.getContext(`2d`);
    if (!s) return;
    let c = e.clientWidth,
        l = e.clientHeight,
        u = window.devicePixelRatio || 1,
        d = Math.round(c * u),
        f = Math.round(l * u);
    ((e.width !== d || e.height !== f) && ((e.width = d), (e.height = f)),
        s.setTransform(u, 0, 0, u, 0, 0),
        s.clearRect(0, 0, c, l));
    let m = dt(r.map((e) => ({ id: e.id, startFrame: p(n, e.start), endFrame: p(n, e.end) }))),
        h = r
            .filter((e) => p(n, e.start) <= t && t < p(n, e.end))
            .sort((e, t) => p(n, e.start) - p(n, t.start) || e.id - t.id);
    for (let e of h) Dt(s, e, Q(i[e.id], ft(a, e.speakerId), o, pt(a, e.speakerId)), m[e.id] ?? 0, t, n, c, l);
}
function Dt(e, t, n, r, i, a, o, s) {
    let c = s / 1080,
        l = nt(t.placement),
        u = Math.max(1, n.fontSize * c * l * rt(r)),
        d = n.marginV * c,
        f = 20 * c,
        m = Math.max(0, n.outlineWidth * c),
        h = 0,
        g = 0,
        _ = 0;
    for (let e of n.effects)
        e.type === `fadeIn`
            ? (h = Math.max(h, e.ms))
            : e.type === `fadeOut`
              ? (g = Math.max(g, e.ms))
              : e.type === `glow` && (_ = Math.max(_, e.strength));
    ((n.inTransition.kind === `fade` || n.inTransition.kind === `zoomPop`) &&
        (h = Math.max(h, Ke(a, n.inTransition.durationFrames))),
        (n.outTransition.kind === `fade` || n.outTransition.kind === `zoomPop`) &&
            (g = Math.max(g, Ke(a, n.outTransition.durationFrames))));
    let v = (t.end - t.start) * 1e3,
        y = (C(a, i) - t.start) * 1e3,
        b = 1;
    (h > 0 && (b = Math.min(b, y / h)), g > 0 && (b = Math.min(b, (v - y) / g)));
    let x = qe(n.effects),
        S = Je(n.effects, y, v, a);
    if (S.alpha === 0) return;
    let ee = p(a, t.end) - p(a, t.start),
        w = i - p(a, t.start),
        T = wt(n.inTransition, n.outTransition, w, ee, n.effects, t.text);
    e.globalAlpha = Math.min(1, Math.max(0, b)) * S.alpha;
    let E = tt(t.placement, n.alignment);
    ((e.textAlign = E.endsWith(`Left`) ? `left` : E.endsWith(`Right`) ? `right` : `center`),
        (e.textBaseline = E.startsWith(`Top`) ? `top` : E.startsWith(`Middle`) ? `middle` : `bottom`));
    let D = E.endsWith(`Left`) ? f : E.endsWith(`Right`) ? o - f : o / 2,
        O = Z(E, n.fontSize * c * l, r),
        k = (E.startsWith(`Top`) ? d : E.startsWith(`Middle`) ? s / 2 : s - d) + O;
    (e.save(),
        T.clip && (e.beginPath(), e.rect(T.clip.x1 * o, 0, (T.clip.x2 - T.clip.x1) * o, s), e.clip()),
        e.translate((S.dx + T.dx) * c, (S.dy + T.dy) * c));
    let A = S.scale * T.scale;
    ((S.rotation !== 0 || A !== 1) &&
        (e.translate(D, k), e.rotate((S.rotation * Math.PI) / 180), e.scale(A, A), e.translate(-D, -k)),
        (e.font = `${n.italic ? `italic ` : ``}${n.bold ? `700` : `400`} ${u}px ${n.fontFamily}`));
    let j = t.text.replace(
            /\r\n/g,
            `
`,
        ).split(`
`),
        M = u * 1.2,
        N = (t) =>
            e.textBaseline === `top`
                ? k + t * M
                : e.textBaseline === `bottom`
                  ? k - (j.length - 1 - t) * M
                  : k + (t - (j.length - 1) / 2) * M,
        P = x?.type === `karaoke` ? Ye(t.text, y, v) : null,
        F = T.hiddenWords,
        te = 0;
    (j.forEach((t, r) => {
        let i = N(r);
        if (P) kt(e, P[r] ?? [], D, i, u, n, m, _, c);
        else if (F) {
            let r = t.split(/\s+/).filter(Boolean),
                a = r.map((e, t) => F[te + t] ?? !0);
            ((te += r.length), At(e, r, a, D, i, n, m, _, c));
        } else Ot(e, t, D, i, n.primaryColor, n, m, _, c);
    }),
        e.restore(),
        (e.globalAlpha = 1));
}
function Ot(e, t, n, r, i, a, o, s, c) {
    (o > 0 &&
        ((e.shadowColor = G(a.backColor)),
        (e.shadowBlur = 0),
        (e.shadowOffsetX = o / 2),
        (e.shadowOffsetY = o / 2),
        (e.fillStyle = G(i)),
        e.fillText(t, n, r),
        (e.shadowOffsetX = 0),
        (e.shadowOffsetY = 0)),
        s > 0 &&
            ((e.shadowColor = G(i)),
            (e.shadowBlur = s * 10 * c),
            (e.fillStyle = G(i)),
            e.fillText(t, n, r),
            (e.shadowBlur = 0)),
        o > 0 &&
            ((e.lineWidth = o * 2), (e.lineJoin = `round`), (e.strokeStyle = G(a.outlineColor)), e.strokeText(t, n, r)),
        (e.fillStyle = G(i)),
        e.fillText(t, n, r));
}
function kt(e, t, n, r, i, a, o, s, c) {
    if (t.length === 0) return;
    let l = { ...a.primaryColor, alpha: a.primaryColor.alpha / 2 },
        u = e.measureText(` `).width,
        d = t.map((t) => e.measureText(t.word).width),
        f = d.reduce((e, t) => e + t, 0) + u * (t.length - 1),
        p = e.textAlign === `left` ? n : e.textAlign === `right` ? n - f : n - f / 2;
    (e.save(), (e.textAlign = `left`));
    let m = p;
    (t.forEach((t, n) => {
        let f = d[n];
        (Ot(e, t.word, m, r, l, a, o, s, c),
            t.filled > 0 &&
                (e.save(),
                e.beginPath(),
                e.rect(m - 1, r - i * 2, f * t.filled + 2, i * 4),
                e.clip(),
                (e.fillStyle = G(a.primaryColor)),
                e.fillText(t.word, m, r),
                e.restore()),
            (m += f + u));
    }),
        e.restore());
}
function At(e, t, n, r, i, a, o, s, c) {
    if (t.length === 0) return;
    let l = e.measureText(` `).width,
        u = t.map((t) => e.measureText(t).width),
        d = u.reduce((e, t) => e + t, 0) + l * (t.length - 1),
        f = e.textAlign === `left` ? r : e.textAlign === `right` ? r - d : r - d / 2;
    (e.save(), (e.textAlign = `left`));
    let p = f;
    (t.forEach((t, r) => {
        (n[r] && Ot(e, t, p, i, a.primaryColor, a, o, s, c), (p += u[r] + l));
    }),
        e.restore());
}
function jt(e) {
    let t = e.toLowerCase();
    return t.endsWith(`.srt`)
        ? `srt`
        : t.endsWith(`.ass`) || t.endsWith(`.ssa`)
          ? `ass`
          : t.endsWith(`.prproj`)
            ? `prproj`
            : null;
}
function Mt(e, t) {
    return e.map((e) => {
        let n = p(t, e.startMs / 1e3);
        return {
            startFrame: n,
            endFrame: Math.max(p(t, e.endMs / 1e3), n + 1),
            text: e.text,
            ...(e.alignment ? { style: { alignment: e.alignment } } : {}),
        };
    });
}
async function Nt(e, t) {
    switch (e) {
        case `srt`:
            return Rt(new TextDecoder().decode(t));
        case `ass`:
            return Ut(new TextDecoder().decode(t));
        case `prproj`: {
            let e;
            try {
                e = await Pt(t);
            } catch {
                return { ok: !1, error: `import.error.prproj.gzip` };
            }
            return Kt(e);
        }
    }
}
async function Pt(e) {
    let t = new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(`gzip`));
    return await new Response(t).text();
}
var Ft = /(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})/;
function It(e, t, n, r) {
    return (Number(e) * 3600 + Number(t) * 60 + Number(n)) * 1e3 + Number(r.padEnd(3, `0`));
}
function Lt(e, t, n) {
    return n.endMs <= n.startMs || n.text === `` ? t + 1 : (e.push(n), t);
}
function Rt(e) {
    let t = [],
        n = 0;
    for (let r of e
        .replace(
            /\r\n?/g,
            `
`,
        )
        .split(/\n\s*\n/)) {
        let e = r.split(`
`),
            i = e.findIndex((e) => Ft.test(e));
        if (i === -1) {
            r.trim() !== `` && (n += 1);
            continue;
        }
        let a = e[i].match(Ft);
        if (!a) {
            n += 1;
            continue;
        }
        let o = e
            .slice(i + 1)
            .join(`
`)
            .trim();
        n = Lt(t, n, { startMs: It(a[1], a[2], a[3], a[4]), endMs: It(a[5], a[6], a[7], a[8]), text: o });
    }
    return zt(t, n);
}
function zt(e, t) {
    if (e.length === 0) return { ok: !1, error: `import.error.empty` };
    e.sort((e, t) => e.startMs - t.startMs);
    let n = [];
    return (t > 0 && n.push({ key: `import.warn.skipped`, params: { count: t } }), { ok: !0, cues: e, warnings: n });
}
var Bt = {
        0: `BottomLeft`,
        1: `BottomLeft`,
        2: `BottomCenter`,
        3: `BottomRight`,
        4: `MiddleLeft`,
        5: `MiddleLeft`,
        6: `MiddleCenter`,
        7: `MiddleRight`,
        8: `TopLeft`,
        9: `TopLeft`,
        10: `TopCenter`,
        11: `TopRight`,
    },
    Vt = {
        1: `BottomLeft`,
        2: `BottomCenter`,
        3: `BottomRight`,
        4: `MiddleLeft`,
        5: `MiddleCenter`,
        6: `MiddleRight`,
        7: `TopLeft`,
        8: `TopCenter`,
        9: `TopRight`,
    },
    Ht = /^(\d+):(\d{2}):(\d{2})[.,](\d{1,3})$/;
function Ut(e) {
    let t = [],
        n = 0,
        r = !1,
        i = new Set();
    for (let a of e.replace(
        /\r\n?/g,
        `
`,
    ).split(`
`)) {
        let e = a.trim();
        if (e.startsWith(`[`)) {
            r = /^\[events\]$/i.test(e);
            continue;
        }
        if (!r || !/^dialogue\s*:/i.test(e)) continue;
        let o = e.slice(e.indexOf(`:`) + 1).split(`,`);
        if (o.length < 10) {
            n += 1;
            continue;
        }
        let s = o[1].trim().match(Ht),
            c = o[2].trim().match(Ht);
        if (!s || !c) {
            n += 1;
            continue;
        }
        let { text: l, alignment: u } = Wt(o.slice(9).join(`,`), i);
        n = Lt(t, n, {
            startMs: It(s[1], s[2], s[3], s[4]),
            endMs: It(c[1], c[2], c[3], c[4]),
            text: l
                .replace(
                    /\\N/g,
                    `
`,
                )
                .replace(
                    /\\n/g,
                    `
`,
                )
                .replace(/\\h/g, ` `)
                .trim(),
            ...(u ? { alignment: u } : {}),
        });
    }
    let a = zt(t, n);
    return (
        a.ok && i.size > 0 && a.warnings.push({ key: `import.warn.alignment`, params: { list: [...i].join(`, `) } }), a
    );
}
function Wt(e, t) {
    let n;
    return {
        text: e.replace(/\{[^}]*\}/g, (e) => {
            for (let r of e.matchAll(/\\(an?)(\d+)/g)) {
                let e = Number(r[2]),
                    i = r[1] === `an` ? Vt[e] : Bt[e];
                i ? (n = i) : t.add(`\\${r[1]}${e}`);
            }
            return ``;
        }),
        alignment: n,
    };
}
var Gt = 254016e3;
function Kt(e) {
    let t = e.match(/<([A-Za-z_][\w:.-]*)/);
    if (!t || t[1] !== `PremiereData`)
        return { ok: !1, error: `import.error.prproj.root`, params: { found: t ? t[1] : `—` } };
    let n = [],
        r = 0,
        i = 0;
    for (let t of e.matchAll(/<(ClipTrackItem|CaptionTrackItem|Title)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
        i += 1;
        let e = t[2],
            a = [...e.matchAll(/<TextChars>([\s\S]*?)<\/TextChars>/g)].map((e) => Jt(e[1]));
        if (a.length === 0) continue;
        let o = qt(e, `InPoint`) ?? qt(e, `Start`),
            s = qt(e, `OutPoint`) ?? qt(e, `End`);
        o === null || s === null
            ? (r += 1)
            : (r = Lt(n, r, {
                  startMs: o,
                  endMs: s,
                  text: a.join(`
`),
              }));
    }
    return n.length === 0 ? { ok: !1, error: `import.error.prproj.captions`, params: { items: i } } : zt(n, r);
}
function qt(e, t) {
    let n = e.match(RegExp(`<${t}>(-?\\d+)</${t}>`));
    return n ? Number(n[1]) / Gt : null;
}
function Jt(e) {
    return e
        .replace(/&lt;/g, `<`)
        .replace(/&gt;/g, `>`)
        .replace(/&quot;/g, `"`)
        .replace(/&apos;/g, `'`)
        .replace(/&amp;/g, `&`);
}
var Yt = {
        name: `Calm Documentary`,
        description: `Quiet serif captions with slow fades`,
        locale: `en`,
        appliesTo: `base`,
        baseStyle: {
            fontFamily: `Instrument Serif`,
            fontSize: 36,
            bold: !1,
            italic: !0,
            primaryColor: { red: 255, green: 255, blue: 255, alpha: 235 },
            outlineColor: { red: 0, green: 0, blue: 0, alpha: 200 },
            backColor: { red: 0, green: 0, blue: 0, alpha: 120 },
            outlineWidth: 1.5,
            alignment: `BottomCenter`,
            marginV: 48,
            effects: [
                { type: `fadeIn`, ms: 400 },
                { type: `fadeOut`, ms: 400 },
            ],
            inTransition: { kind: `fade`, durationFrames: 8 },
            outTransition: { kind: `fade`, durationFrames: 8 },
        },
        presets: [
            {
                id: `calm-note`,
                style: {
                    fontFamily: `Instrument Serif`,
                    fontSize: 36,
                    bold: !1,
                    italic: !0,
                    primaryColor: { red: 255, green: 255, blue: 255, alpha: 235 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 200 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 120 },
                    outlineWidth: 1.5,
                    alignment: `BottomCenter`,
                    marginV: 48,
                    effects: [
                        { type: `fadeIn`, ms: 400 },
                        { type: `fadeOut`, ms: 400 },
                    ],
                    inTransition: { kind: `fade`, durationFrames: 8 },
                    outTransition: { kind: `fade`, durationFrames: 8 },
                },
                effect: null,
                inTransition: { kind: `fade`, durationFrames: 8 },
                outTransition: { kind: `fade`, durationFrames: 8 },
            },
        ],
    },
    Xt = {
        name: `Clean Pro`,
        description: `Clean readable subtitle with soft fades`,
        locale: `en`,
        appliesTo: `base`,
        baseStyle: {
            fontFamily: `Arial`,
            fontSize: 44,
            bold: !1,
            italic: !1,
            primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
            outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
            backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
            outlineWidth: 2,
            alignment: `BottomCenter`,
            marginV: 60,
            effects: [
                { type: `fadeIn`, ms: 250 },
                { type: `fadeOut`, ms: 250 },
            ],
            inTransition: { kind: `fade`, durationFrames: 5 },
            outTransition: { kind: `fade`, durationFrames: 5 },
        },
        presets: [
            {
                id: `clean-pro`,
                style: {
                    fontFamily: `Arial`,
                    fontSize: 44,
                    bold: !1,
                    italic: !1,
                    primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                    outlineWidth: 2,
                    alignment: `BottomCenter`,
                    marginV: 60,
                    effects: [
                        { type: `fadeIn`, ms: 250 },
                        { type: `fadeOut`, ms: 250 },
                    ],
                    inTransition: { kind: `fade`, durationFrames: 5 },
                    outTransition: { kind: `fade`, durationFrames: 5 },
                },
                effect: null,
                inTransition: { kind: `fade`, durationFrames: 5 },
                outTransition: { kind: `fade`, durationFrames: 5 },
            },
        ],
    },
    Zt = {
        name: `Karaoke Pop`,
        description: `Yellow sing-along sweep with a punchy entrance`,
        locale: `en`,
        appliesTo: `cues`,
        baseStyle: {
            fontFamily: `Arial`,
            fontSize: 52,
            bold: !0,
            italic: !1,
            primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
            outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
            backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
            outlineWidth: 3,
            alignment: `BottomCenter`,
            marginV: 80,
            effects: [],
            inTransition: { kind: `fade`, durationFrames: 4 },
            outTransition: { kind: `fade`, durationFrames: 4 },
        },
        presets: [
            {
                id: `karaoke-pop`,
                style: {
                    fontFamily: `Arial`,
                    fontSize: 52,
                    bold: !0,
                    italic: !1,
                    primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                    outlineWidth: 3,
                    alignment: `BottomCenter`,
                    marginV: 80,
                    effects: [],
                    inTransition: { kind: `fade`, durationFrames: 4 },
                    outTransition: { kind: `fade`, durationFrames: 4 },
                },
                effect: { type: `karaoke` },
                inTransition: { kind: `fade`, durationFrames: 4 },
                outTransition: { kind: `fade`, durationFrames: 4 },
            },
            {
                id: `karaoke-zoom`,
                style: {
                    fontFamily: `Arial`,
                    fontSize: 52,
                    bold: !0,
                    italic: !1,
                    primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                    outlineWidth: 3,
                    alignment: `BottomCenter`,
                    marginV: 80,
                    effects: [],
                    inTransition: { kind: `zoomPop`, durationFrames: 6 },
                    outTransition: { kind: `fade`, durationFrames: 4 },
                },
                effect: { type: `karaoke` },
                inTransition: { kind: `zoomPop`, durationFrames: 6 },
                outTransition: { kind: `fade`, durationFrames: 4 },
            },
        ],
    },
    Qt = {
        name: `Punchy Shorts`,
        description: `TikTok-style chunky text with punchy motion`,
        locale: `en`,
        appliesTo: `cues`,
        baseStyle: {
            fontFamily: `Impact`,
            fontSize: 56,
            bold: !0,
            italic: !1,
            primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
            outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
            backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
            outlineWidth: 4,
            alignment: `BottomCenter`,
            marginV: 140,
            effects: [],
            inTransition: { kind: `zoomPop`, durationFrames: 6 },
            outTransition: { kind: `fade`, durationFrames: 4 },
        },
        presets: [
            {
                id: `punchy-pop`,
                style: {
                    fontFamily: `Impact`,
                    fontSize: 56,
                    bold: !0,
                    italic: !1,
                    primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                    outlineWidth: 4,
                    alignment: `BottomCenter`,
                    marginV: 140,
                    effects: [],
                    inTransition: { kind: `zoomPop`, durationFrames: 6 },
                    outTransition: { kind: `fade`, durationFrames: 4 },
                },
                effect: { type: `pop` },
                inTransition: { kind: `zoomPop`, durationFrames: 6 },
                outTransition: { kind: `fade`, durationFrames: 4 },
            },
            {
                id: `punchy-slide`,
                style: {
                    fontFamily: `Impact`,
                    fontSize: 56,
                    bold: !0,
                    italic: !1,
                    primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                    outlineWidth: 4,
                    alignment: `BottomCenter`,
                    marginV: 140,
                    effects: [],
                    inTransition: { kind: `slideUp`, durationFrames: 6 },
                    outTransition: { kind: `slideDown`, durationFrames: 4 },
                },
                effect: null,
                inTransition: { kind: `slideUp`, durationFrames: 6 },
                outTransition: { kind: `slideDown`, durationFrames: 4 },
            },
        ],
    },
    $t = [
        `BottomLeft`,
        `BottomCenter`,
        `BottomRight`,
        `MiddleLeft`,
        `MiddleCenter`,
        `MiddleRight`,
        `TopLeft`,
        `TopCenter`,
        `TopRight`,
    ],
    en = [`none`, `fade`, `slideUp`, `slideDown`, `wipeLeft`, `zoomPop`, `typewriter`],
    tn = [`shake`, `pop`, `wobble`, `karaoke`, `blink`],
    nn = (e) => typeof e == `object` && !!e && !Array.isArray(e),
    rn = (e) => typeof e == `number` && e >= 0 && e <= 255;
function an(e) {
    return nn(e) && rn(e.red) && rn(e.green) && rn(e.blue) && rn(e.alpha);
}
function on(e) {
    return (
        nn(e) &&
        typeof e.kind == `string` &&
        en.includes(e.kind) &&
        typeof e.durationFrames == `number` &&
        Number.isInteger(e.durationFrames) &&
        e.durationFrames >= 0
    );
}
function sn(e) {
    if (!nn(e) || typeof e.type != `string`) return !1;
    switch (e.type) {
        case `fadeIn`:
        case `fadeOut`:
            return typeof e.ms == `number` && e.ms >= 0;
        case `glow`:
            return typeof e.strength == `number`;
        case `shake`:
            return typeof e.intensity == `number`;
        case `pop`:
        case `wobble`:
        case `karaoke`:
        case `blink`:
            return !0;
        default:
            return !1;
    }
}
function cn(e) {
    return (
        nn(e) &&
        typeof e.fontFamily == `string` &&
        typeof e.fontSize == `number` &&
        typeof e.bold == `boolean` &&
        typeof e.italic == `boolean` &&
        an(e.primaryColor) &&
        an(e.outlineColor) &&
        an(e.backColor) &&
        typeof e.outlineWidth == `number` &&
        typeof e.alignment == `string` &&
        $t.includes(e.alignment) &&
        typeof e.marginV == `number` &&
        Array.isArray(e.effects) &&
        e.effects.every(sn) &&
        on(e.inTransition) &&
        on(e.outTransition)
    );
}
function ln(e) {
    return (
        nn(e) &&
        typeof e.id == `string` &&
        e.id.length > 0 &&
        cn(e.style) &&
        (e.effect === null || sn(e.effect)) &&
        on(e.inTransition) &&
        on(e.outTransition)
    );
}
function un(e) {
    let t;
    try {
        t = JSON.parse(e);
    } catch {
        return { ok: !1, error: `template.error.invalid` };
    }
    return !nn(t) ||
        typeof t.name != `string` ||
        t.name.length === 0 ||
        typeof t.description != `string` ||
        (t.locale !== void 0 && typeof t.locale != `string`) ||
        (t.appliesTo !== `base` && t.appliesTo !== `cues`) ||
        !cn(t.baseStyle) ||
        !Array.isArray(t.presets) ||
        !t.presets.every(ln)
        ? { ok: !1, error: `template.error.invalid` }
        : {
              ok: !0,
              pack: {
                  name: t.name,
                  description: t.description,
                  locale: t.locale,
                  baseStyle: t.baseStyle,
                  presets: t.presets,
                  appliesTo: t.appliesTo,
              },
          };
}
function dn(e) {
    return `${JSON.stringify(e, null, 4)}\n`;
}
function fn() {
    return [
        { id: `clean-pro`, pack: Xt },
        { id: `punchy-shorts`, pack: Qt },
        { id: `karaoke-pop`, pack: Zt },
        { id: `calm-documentary`, pack: Yt },
    ].map(({ id: e, pack: t }) => {
        let n = un(JSON.stringify(t));
        if (!n.ok) throw Error(`built-in template ${e} is invalid`);
        return { id: e, pack: n.pack };
    });
}
function pn(e) {
    return {
        ...e.style,
        effects: [...e.style.effects, ...(e.effect ? [e.effect] : [])],
        inTransition: e.inTransition,
        outTransition: e.outTransition,
    };
}
function mn(e, t) {
    let n = e.presets.find((e) => e.id === t) ?? e.presets[0];
    return n ? pn(n) : e.baseStyle;
}
function hn(e) {
    let t = e.toLowerCase();
    return t.endsWith(`.syvt.json`) ? `syvt` : t.endsWith(`.prfpset`) ? `prfpset` : `unsupported`;
}
function gn(e, t) {
    switch (hn(e)) {
        case `syvt`: {
            let e = un(t);
            return e.ok ? { ok: !0, pack: e.pack, unmapped: [] } : e;
        }
        case `prfpset`:
            return Sn(t);
        case `unsupported`:
            return { ok: !1, error: `template.error.unsupported` };
    }
}
var _n = 254016e6,
    vn = 30;
function yn(e, t) {
    let n = e.match(RegExp(`<${t}>([\\s\\S]*?)</${t}>`));
    return n ? n[1].trim() : ``;
}
function bn(e) {
    let t = [];
    for (let n of e.matchAll(/<Parameter>([\s\S]*?)<\/Parameter>/g)) {
        let e = n[1],
            r = yn(e, `ParameterName`),
            i = yn(e, `ParameterMatchName`),
            a = [...e.matchAll(/<Keyframe>([\s\S]*?)<\/Keyframe>/g)].map((e) => ({
                time: Number(yn(e[1], `KeyTime`)),
                value: Number(yn(e[1], `KeyValue`)),
            }));
        if (a.some((e) => !Number.isFinite(e.time) || !Number.isFinite(e.value))) continue;
        let o = /Position|Scale|Anchor/i.test(r)
            ? i.endsWith(`-0001`)
                ? ` (X)`
                : i.endsWith(`-0002`)
                  ? ` (Y)`
                  : ``
            : ``;
        t.push({ label: `${r}${o}`, name: r, matchName: i, keyframes: a });
    }
    return t;
}
function xn(e, t) {
    let n = [...e.keyframes].sort((e, t) => e.time - t.time),
        r = n[0],
        i = n[n.length - 1];
    if (n.length < 2 || i.time === r.time) return null;
    let a = Math.min(60, Math.max(1, Math.round(((i.time - r.time) / _n) * vn))),
        o = (r.time + i.time) / 2 <= t ? `in` : `out`,
        s = i.value - r.value,
        c = o;
    return /opacity/i.test(e.name) || /Opacity/i.test(e.matchName)
        ? s === 0
            ? null
            : { kind: `fade`, side: s > 0 ? `in` : `out`, frames: a, priority: 1 }
        : /position/i.test(e.name) && e.matchName.endsWith(`-0002`)
          ? s === 0
              ? null
              : { kind: s < 0 ? `slideUp` : `slideDown`, side: c, frames: a, priority: 3 }
          : (/scale/i.test(e.name) || /Scale/i.test(e.matchName)) && Math.max(...n.map((e) => e.value)) > 100
            ? { kind: `zoomPop`, side: c, frames: a, priority: 2 }
            : null;
}
function Sn(e) {
    let t = yn(e, `EffectName`),
        n = bn(e);
    if (n.length === 0) return { ok: !1, error: `template.error.invalid` };
    let r = n.flatMap((e) => e.keyframes.map((e) => e.time)),
        i = (Math.min(...r) + Math.max(...r)) / 2,
        a = { in: null, out: null },
        o = [];
    for (let e of n) {
        let t = xn(e, i);
        if (!t) {
            o.push(e.label);
            continue;
        }
        let n = a[t.side];
        (!n || t.priority > n.priority) && (a[t.side] = t);
    }
    let s = a.in ? { kind: a.in.kind, durationFrames: a.in.frames } : { kind: `none`, durationFrames: 5 },
        c = a.out ? { kind: a.out.kind, durationFrames: a.out.frames } : { kind: `none`, durationFrames: 5 },
        l = { ...H(), inTransition: s, outTransition: c };
    return {
        ok: !0,
        pack: {
            name: t || `Premiere preset`,
            description: `Imported from Premiere effect preset`,
            baseStyle: l,
            presets: [{ id: `prfpset`, style: l, effect: null, inTransition: s, outTransition: c }],
            appliesTo: `cues`,
        },
        unmapped: o,
    };
}
var Cn = `subyourvid.templates`;
function wn() {
    if (typeof window > `u`) return [];
    try {
        let e = JSON.parse(window.localStorage.getItem(Cn) ?? `[]`);
        return Array.isArray(e)
            ? e
                  .map((e) => un(JSON.stringify(e)))
                  .filter((e) => e.ok)
                  .map((e) => e.pack)
            : [];
    } catch {
        return [];
    }
}
function Tn(e) {
    let t = [...wn().filter((t) => t.name !== e.name), e];
    return (typeof window < `u` && window.localStorage.setItem(Cn, JSON.stringify(t)), t);
}
function En(e, t, n) {
    let r = t.effects.find((e) => tn.includes(e.type)) ?? null,
        i = { ...t, effects: t.effects.filter((e) => !tn.includes(e.type)) };
    return {
        name: n,
        description: `Exported from subyourvid`,
        appliesTo: e === `base` ? `base` : `cues`,
        baseStyle: i,
        presets: [{ id: `current`, style: i, effect: r, inTransition: t.inTransition, outTransition: t.outTransition }],
    };
}
function Dn(e, t) {
    return e(`properties.transition.${t.kind}`);
}
function On({ preview: e, error: t, onApply: n, onClose: r }) {
    let i = a();
    return !e && !t
        ? null
        : (0, j.jsx)(`div`, {
              className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
              children: (0, j.jsxs)(`div`, {
                  role: `dialog`,
                  'aria-label': i(`template.dialog.title`),
                  className: `flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
                  children: [
                      (0, j.jsxs)(`div`, {
                          className: `flex items-center justify-between`,
                          children: [
                              (0, j.jsx)(`h2`, {
                                  className: `text-sm font-medium`,
                                  children: i(`template.dialog.title`),
                              }),
                              (0, j.jsx)(`button`, {
                                  type: `button`,
                                  'data-template-dialog-close': !0,
                                  onClick: r,
                                  className: `rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
                                  children: i(`template.dialog.close`),
                              }),
                          ],
                      }),
                      t
                          ? (0, j.jsxs)(`div`, {
                                className: `mt-3 text-xs`,
                                children: [
                                    (0, j.jsx)(`p`, {
                                        'data-template-import-error': !0,
                                        className: `text-red-500`,
                                        children: i(t),
                                    }),
                                    (0, j.jsx)(`a`, {
                                        href: `/docs/templates.md`,
                                        className: `mt-1 inline-block text-accent underline`,
                                        children: `docs/templates.md`,
                                    }),
                                ],
                            })
                          : e &&
                            (0, j.jsxs)(`div`, {
                                className: `mt-3 space-y-2 text-xs`,
                                children: [
                                    (0, j.jsxs)(`div`, {
                                        children: [
                                            (0, j.jsx)(`div`, { className: `text-sm text-ink`, children: e.pack.name }),
                                            (0, j.jsx)(`div`, {
                                                className: `text-muted`,
                                                children: e.pack.description,
                                            }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        className: `flex justify-between gap-2`,
                                        children: [
                                            (0, j.jsx)(`span`, {
                                                className: `text-muted`,
                                                children: i(`template.dialog.appliesTo`),
                                            }),
                                            (0, j.jsx)(`span`, {
                                                children: i(
                                                    e.pack.appliesTo === `base`
                                                        ? `template.dialog.appliesTo.base`
                                                        : `template.dialog.appliesTo.cues`,
                                                ),
                                            }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        children: [
                                            (0, j.jsx)(`div`, {
                                                className: `text-muted`,
                                                children: i(`template.dialog.presets`),
                                            }),
                                            (0, j.jsx)(`div`, {
                                                className: `mt-0.5 flex flex-wrap gap-1`,
                                                children: e.pack.presets.map((e) =>
                                                    (0, j.jsx)(
                                                        `span`,
                                                        {
                                                            className: `border border-line px-1.5 py-0.5`,
                                                            children: e.id,
                                                        },
                                                        e.id,
                                                    ),
                                                ),
                                            }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        children: [
                                            (0, j.jsx)(`div`, {
                                                className: `text-muted`,
                                                children: i(`template.dialog.mapped`),
                                            }),
                                            (0, j.jsx)(`div`, {
                                                'data-template-mapped-in': !0,
                                                children: i(`template.dialog.mappedIn`, {
                                                    kind:
                                                        e.pack.baseStyle.inTransition.kind === `none`
                                                            ? i(`template.dialog.mappedNone`)
                                                            : Dn(i, e.pack.baseStyle.inTransition),
                                                    frames: e.pack.baseStyle.inTransition.durationFrames,
                                                }),
                                            }),
                                            (0, j.jsx)(`div`, {
                                                'data-template-mapped-out': !0,
                                                children: i(`template.dialog.mappedOut`, {
                                                    kind:
                                                        e.pack.baseStyle.outTransition.kind === `none`
                                                            ? i(`template.dialog.mappedNone`)
                                                            : Dn(i, e.pack.baseStyle.outTransition),
                                                    frames: e.pack.baseStyle.outTransition.durationFrames,
                                                }),
                                            }),
                                        ],
                                    }),
                                    e.unmapped.length > 0 &&
                                        (0, j.jsx)(`div`, {
                                            'data-template-unmapped': !0,
                                            className: `text-muted`,
                                            children: i(`template.dialog.unmapped`, { list: e.unmapped.join(`, `) }),
                                        }),
                                    (0, j.jsxs)(`div`, {
                                        className: `flex gap-2 pt-2`,
                                        children: [
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-template-dialog-apply': !0,
                                                onClick: n,
                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                                children: i(`template.apply`),
                                            }),
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-template-dialog-cancel': !0,
                                                onClick: r,
                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                children: i(`template.dialog.cancel`),
                                            }),
                                        ],
                                    }),
                                ],
                            }),
                  ],
              }),
          });
}
function kn({ preview: e, error: t, onApply: n, onClose: r }) {
    let i = a();
    return !e && !t
        ? null
        : (0, j.jsx)(`div`, {
              className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
              children: (0, j.jsxs)(`div`, {
                  role: `dialog`,
                  'aria-label': i(`import.cues.title`),
                  className: `flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
                  children: [
                      (0, j.jsxs)(`div`, {
                          className: `flex items-center justify-between`,
                          children: [
                              (0, j.jsx)(`h2`, { className: `text-sm font-medium`, children: i(`import.cues.title`) }),
                              (0, j.jsx)(`button`, {
                                  type: `button`,
                                  'data-import-cues-close': !0,
                                  onClick: r,
                                  className: `rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
                                  children: i(`template.dialog.close`),
                              }),
                          ],
                      }),
                      t
                          ? (0, j.jsx)(`p`, {
                                'data-import-cues-error': !0,
                                className: `mt-3 text-xs text-red-500`,
                                children: i(t.key, t.params),
                            })
                          : e &&
                            (0, j.jsxs)(`div`, {
                                className: `mt-3 space-y-2 text-xs`,
                                children: [
                                    (0, j.jsx)(`div`, {
                                        'data-import-cues-count': !0,
                                        className: `text-sm text-ink`,
                                        children: i(`import.cues.count`, { count: e.cues.length }),
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        children: [
                                            (0, j.jsx)(`div`, {
                                                className: `text-muted`,
                                                children: i(`import.cues.lines`),
                                            }),
                                            (0, j.jsx)(`ul`, {
                                                'data-import-cues-preview': !0,
                                                className: `mt-0.5 space-y-0.5`,
                                                children: e.cues.slice(0, 3).map((e, t) =>
                                                    (0, j.jsx)(
                                                        `li`,
                                                        {
                                                            className: `truncate border border-line px-1.5 py-0.5`,
                                                            children: e.text.split(`
`)[0],
                                                        },
                                                        t,
                                                    ),
                                                ),
                                            }),
                                        ],
                                    }),
                                    e.warnings.map((e) =>
                                        (0, j.jsx)(
                                            `div`,
                                            {
                                                'data-import-cues-warning': !0,
                                                className: `text-muted`,
                                                children: i(e.key, e.params),
                                            },
                                            e.key,
                                        ),
                                    ),
                                    (0, j.jsx)(`div`, {
                                        'data-import-cues-replace': !0,
                                        className: `text-muted`,
                                        children: i(`import.cues.replace`),
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        className: `flex gap-2 pt-2`,
                                        children: [
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-import-cues-apply': !0,
                                                onClick: n,
                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                                children: i(`import.cues.apply`),
                                            }),
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-import-cues-cancel': !0,
                                                onClick: r,
                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                children: i(`template.dialog.cancel`),
                                            }),
                                        ],
                                    }),
                                ],
                            }),
                  ],
              }),
          });
}
function An({ id: e, name: t, description: n, pack: r, onApply: i }) {
    let o = a();
    return (0, j.jsxs)(`div`, {
        'data-template': e,
        className: `flex flex-col gap-1 border border-line px-2 py-1.5 text-left`,
        children: [
            (0, j.jsx)(`span`, { className: `truncate text-xs text-ink`, children: t }),
            (0, j.jsx)(`span`, { className: `text-[10px] leading-tight text-muted`, children: n }),
            (0, j.jsx)(`button`, {
                type: `button`,
                'data-template-apply': e,
                onClick: () => i(r.baseStyle),
                className: `mt-0.5 rounded-sm border border-accent px-2 py-0.5 text-xs text-accent hover:bg-accent/10`,
                children: o(`template.apply`),
            }),
            r.presets.length > 0 &&
                (0, j.jsx)(`div`, {
                    className: `flex flex-wrap gap-1`,
                    children: r.presets.map((t) =>
                        (0, j.jsx)(
                            `button`,
                            {
                                type: `button`,
                                'data-template-preset': `${e}:${t.id}`,
                                title: t.id,
                                onClick: () => i(pn(t)),
                                className: `rounded-sm border border-line px-1.5 py-0.5 text-[10px] text-muted hover:text-ink`,
                                children: t.id,
                            },
                            t.id,
                        ),
                    ),
                }),
        ],
    });
}
function jn({ scope: e, resolved: t, onApply: n, onImportCues: r }) {
    let i = a(),
        o = (0, A.useRef)(null),
        [s, c] = (0, A.useState)(() => wn()),
        [l, u] = (0, A.useState)(null),
        [d, f] = (0, A.useState)(null),
        [p, m] = (0, A.useState)(null),
        [h, g] = (0, A.useState)(null),
        _ = async (e) => {
            let t = e.target.files?.[0];
            if (((e.target.value = ``), !t)) return;
            let n = jt(t.name);
            if (n) {
                let e = await Nt(n, new Uint8Array(await t.arrayBuffer()));
                e.ok
                    ? (m({ cues: e.cues, warnings: e.warnings }), g(null))
                    : (m(null), g({ key: e.error, params: e.params }));
                return;
            }
            let r = gn(t.name, await t.text());
            r.ok ? (u({ pack: r.pack, unmapped: r.unmapped }), f(null)) : (u(null), f(r.error));
        };
    return (0, j.jsxs)(`div`, {
        children: [
            (0, j.jsxs)(`div`, {
                className: `flex gap-1`,
                children: [
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        'data-template-import-button': !0,
                        onClick: () => o.current?.click(),
                        className: `flex-1 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
                        children: i(`template.import`),
                    }),
                    (0, j.jsx)(`button`, {
                        type: `button`,
                        'data-template-export': !0,
                        onClick: () => {
                            let n = En(e, t, i(`template.export.name`)),
                                r = URL.createObjectURL(new Blob([dn(n)], { type: `application/json` })),
                                a = document.createElement(`a`);
                            ((a.href = r),
                                (a.download = `subyourvid-setup.syvt.json`),
                                a.click(),
                                URL.revokeObjectURL(r));
                        },
                        className: `flex-1 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
                        children: i(`template.export`),
                    }),
                    (0, j.jsx)(`input`, {
                        ref: o,
                        type: `file`,
                        accept: `.syvt.json,.prfpset,.srt,.ass,.ssa,.prproj`,
                        'data-template-import': !0,
                        'aria-label': i(`template.import`),
                        onChange: (e) => void _(e),
                        className: `hidden`,
                    }),
                ],
            }),
            (0, j.jsxs)(`div`, {
                className: `mt-2 grid grid-cols-2 gap-1`,
                children: [
                    fn().map(({ id: e, pack: t }) =>
                        (0, j.jsx)(
                            An,
                            {
                                id: e,
                                name: i(`template.pack.${e}`),
                                description: i(`template.pack.${e}.desc`),
                                pack: t,
                                onApply: n,
                            },
                            e,
                        ),
                    ),
                    s.map((e) =>
                        (0, j.jsx)(
                            An,
                            { id: `user:${e.name}`, name: e.name, description: e.description, pack: e, onApply: n },
                            e.name,
                        ),
                    ),
                ],
            }),
            (0, j.jsx)(On, {
                preview: l,
                error: d,
                onApply: () => {
                    l && (c(Tn(l.pack)), n(mn(l.pack)), u(null));
                },
                onClose: () => {
                    (u(null), f(null));
                },
            }),
            (0, j.jsx)(kn, {
                preview: p,
                error: h,
                onApply: () => {
                    p && (r(p.cues), m(null));
                },
                onClose: () => {
                    (m(null), g(null));
                },
            }),
        ],
    });
}
var Mn = `subyourvid.propertiesSections`,
    Nn = [`cueProps`, `style`];
function Pn() {
    return typeof window > `u` ? null : window.localStorage;
}
function Fn(e = Pn()) {
    try {
        let t = e?.getItem(Mn);
        if (!t) return new Set(Nn);
        let n = JSON.parse(t);
        if (Array.isArray(n)) return new Set(n);
    } catch {}
    return new Set(Nn);
}
function In(e, t = Pn()) {
    t?.setItem(Mn, JSON.stringify([...e]));
}
var Ln = [`Arial`, `Impact`, `Instrument Sans`, `Instrument Serif`, `Inter`, `Roboto`],
    Rn = [
        `TopLeft`,
        `TopCenter`,
        `TopRight`,
        `MiddleLeft`,
        `MiddleCenter`,
        `MiddleRight`,
        `BottomLeft`,
        `BottomCenter`,
        `BottomRight`,
    ],
    zn = {
        fadeIn: { type: `fadeIn`, ms: 200 },
        fadeOut: { type: `fadeOut`, ms: 200 },
        glow: { type: `glow`, strength: 1.5 },
        shake: { type: `shake`, intensity: 1 },
        pop: { type: `pop` },
        wobble: { type: `wobble` },
        karaoke: { type: `karaoke` },
        blink: { type: `blink` },
    },
    Bn = [`shake`, `pop`, `wobble`, `karaoke`, `blink`],
    Vn = [`none`, `fade`, `slideUp`, `slideDown`, `wipeLeft`, `zoomPop`, `typewriter`],
    Hn = `mt-1 w-full rounded-sm border border-line bg-surface px-2 py-1 text-sm text-ink`,
    Un = `w-16 rounded-sm border border-line bg-surface px-1 py-0.5 text-xs text-ink`;
function Wn(e, t, n) {
    return Math.min(n, Math.max(t, e));
}
function Gn(e, t) {
    return Number.isFinite(e) ? e : t;
}
function Kn({ scope: e }) {
    let t = a();
    return (0, j.jsx)(`span`, {
        'data-scope-echo': !0,
        className: `font-normal tracking-normal text-accent normal-case`,
        children: t(
            e === `cue`
                ? `properties.scope.cue`
                : e === `speaker`
                  ? `properties.scope.speaker`
                  : `properties.scope.base`,
        ),
    });
}
function qn({ id: e, title: t, echo: n, defaultOpen: r, children: i }) {
    return (0, j.jsxs)(`details`, {
        'data-section': e,
        open: r,
        onToggle: (t) => {
            let n = Fn();
            (t.currentTarget.open ? n.add(e) : n.delete(e), In(n));
        },
        className: `group`,
        children: [
            (0, j.jsxs)(`summary`, {
                className: `flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium tracking-wide text-muted uppercase marker:content-none [&::-webkit-details-marker]:hidden`,
                children: [
                    (0, j.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                            (0, j.jsx)(`span`, {
                                'aria-hidden': !0,
                                className: `inline-block transition-transform group-open:rotate-90`,
                                children: `▸`,
                            }),
                            t,
                        ],
                    }),
                    n && (0, j.jsx)(Kn, { scope: n }),
                ],
            }),
            (0, j.jsx)(`div`, { className: `mt-2`, children: i }),
        ],
    });
}
function Jn({ entry: e }) {
    let t = e.startsWith(`Top`) ? 0 : e.startsWith(`Middle`) ? 1 : 2,
        n = e.endsWith(`Left`) ? 0 : e.endsWith(`Center`) ? 1 : 2;
    return (0, j.jsx)(`span`, {
        'aria-hidden': !0,
        className: `grid h-4 w-4 grid-cols-3 grid-rows-3 gap-0.5`,
        children: Array.from({ length: 9 }, (e, r) =>
            (0, j.jsx)(`span`, { className: `rounded-full ${r === t * 3 + n ? `bg-ink` : `bg-line`}` }, r),
        ),
    });
}
var Yn = { numerator: 30, denominator: 1 },
    Xn = 1200,
    Zn = `Aa`;
function Qn({ preset: e, onApply: t, selected: n }) {
    let r = a(),
        [i, o] = (0, A.useState)(!1),
        [s, c] = (0, A.useState)(0);
    (0, A.useEffect)(() => {
        if (!i) return;
        let e = 0,
            t = performance.now(),
            n = (r) => {
                (c((r - t) % Xn), (e = requestAnimationFrame(n)));
            };
        return ((e = requestAnimationFrame(n)), () => cancelAnimationFrame(e));
    }, [i]);
    let { style: l } = e,
        u = Je(l.effects, s, Xn, Yn),
        d = l.effects.reduce(
            (e, t) =>
                t.type === `fadeIn` && s < t.ms
                    ? Math.min(e, s / Math.max(t.ms, 1))
                    : t.type === `fadeOut` && s > Xn - t.ms
                      ? Math.min(e, (Xn - s) / Math.max(t.ms, 1))
                      : e,
            1,
        ),
        f = qe(l.effects)?.type === `karaoke` ? Ye(Zn, s, Xn)[0] : null;
    return (0, j.jsxs)(`button`, {
        type: `button`,
        'data-preset': e.id,
        title: r(`preset.${e.id}.desc`),
        onClick: t,
        onMouseEnter: () => o(!0),
        onMouseLeave: () => {
            (o(!1), c(0));
        },
        className: `flex flex-col gap-1 border px-2 py-1.5 text-left hover:border-accent ${n ? `border-accent ring-1 ring-accent` : `border-line`}`,
        children: [
            (0, j.jsx)(`span`, {
                'aria-hidden': !0,
                className: `flex h-7 items-center justify-center overflow-hidden rounded-sm bg-surface`,
                style: { opacity: u.alpha * d },
                children: (0, j.jsx)(`span`, {
                    style: {
                        fontFamily: l.fontFamily,
                        fontSize: 15,
                        fontWeight: l.bold ? 700 : 400,
                        fontStyle: l.italic ? `italic` : void 0,
                        color: G(l.primaryColor),
                        transform: `translate(${u.dx}px, ${u.dy}px) scale(${u.scale}) rotate(${u.rotation}deg)`,
                        WebkitTextStroke: `${Math.max(0.4, l.outlineWidth * 0.3)}px ${G(l.outlineColor)}`,
                    },
                    children: f
                        ? (0, j.jsxs)(`span`, {
                              style: {
                                  position: `relative`,
                                  color: G({ ...l.primaryColor, alpha: l.primaryColor.alpha / 2 }),
                              },
                              children: [
                                  Zn,
                                  (0, j.jsx)(`span`, {
                                      style: {
                                          position: `absolute`,
                                          left: 0,
                                          top: 0,
                                          width: `${f[0].filled * 100}%`,
                                          overflow: `hidden`,
                                          whiteSpace: `nowrap`,
                                          color: G(l.primaryColor),
                                      },
                                      children: Zn,
                                  }),
                              ],
                          })
                        : Zn,
                }),
            }),
            (0, j.jsx)(`span`, { className: `truncate text-xs text-muted`, children: r(`preset.${e.id}`) }),
        ],
    });
}
function $n({ label: e, value: t, onChange: n }) {
    let r = a();
    return (0, j.jsxs)(`div`, {
        className: `flex items-center justify-between gap-2`,
        children: [
            (0, j.jsx)(`span`, { className: `text-xs text-muted`, children: e }),
            (0, j.jsxs)(`div`, {
                className: `flex items-center gap-1.5`,
                children: [
                    (0, j.jsx)(`span`, {
                        'aria-hidden': !0,
                        'data-alpha-preview': !0,
                        className: `h-6 w-6 shrink-0 rounded-sm border border-line`,
                        style: {
                            backgroundImage: `linear-gradient(45deg, #808080 25%, transparent 25%, transparent 75%, #808080 75%), linear-gradient(45deg, #808080 25%, transparent 25%, transparent 75%, #808080 75%)`,
                            backgroundSize: `8px 8px`,
                            backgroundPosition: `0 0, 4px 4px`,
                        },
                        children: (0, j.jsx)(`span`, {
                            className: `block h-full w-full rounded-sm`,
                            style: { backgroundColor: G(t) },
                        }),
                    }),
                    (0, j.jsx)(`input`, {
                        type: `color`,
                        'aria-label': e,
                        value: se({ ...t, alpha: 255 }).slice(0, 7),
                        onChange: (e) => {
                            let r = W(e.target.value);
                            r && n({ ...r, alpha: t.alpha });
                        },
                        className: `h-6 w-9 cursor-pointer rounded-sm border border-line bg-surface`,
                    }),
                    (0, j.jsxs)(`label`, {
                        className: `flex items-center gap-1 text-[10px] text-muted`,
                        children: [
                            r(`properties.alpha`),
                            (0, j.jsx)(`input`, {
                                type: `number`,
                                min: 0,
                                max: 255,
                                'aria-label': `${e} ${r(`properties.alpha`)}`,
                                value: t.alpha,
                                onChange: (e) => n({ ...t, alpha: Wn(Gn(Number(e.target.value), t.alpha), 0, 255) }),
                                className: `w-14 rounded-sm border border-line bg-surface px-1 py-0.5 text-xs text-ink`,
                            }),
                        ],
                    }),
                ],
            }),
        ],
    });
}
function er({
    scope: e,
    onScopeChange: t,
    baseStyle: n,
    onBaseChange: r,
    cueStyle: i,
    onCueChange: o,
    onApplyTheme: s,
    onImportCues: c,
    speakers: l,
    selectedCue: u,
    onCueSpeaker: d,
    onCuePlacement: f,
    editingSpeakerId: p,
    onEditSpeaker: m,
    onSpeakerThemeChange: h,
    segmentReadout: g,
    className: _,
    style: v,
}) {
    let y = a(),
        [b] = (0, A.useState)(() => Fn()),
        x = e === `cue`,
        S = e === `speaker`,
        C = l.find((e) => e.id === p),
        ee = C?.theme,
        w = ae(S ? ee : x ? i : void 0, n),
        T = (e) => {
            S ? C && h({ ...ee, ...e }) : x ? o({ ...i, ...e }) : r({ ...n, ...e });
        },
        E = (e) => w.effects.find((t) => t.type === e),
        D = (e) => {
            let t = w.effects.some((t) => t.type === e) ? w.effects.filter((t) => t.type !== e) : [...w.effects, zn[e]];
            T({ effects: t });
        },
        O = (e) => {
            let t = w.effects.some((t) => t.type === e),
                n = w.effects.filter((e) => !Bn.includes(e.type));
            T({ effects: t ? n : [...n, zn[e]] });
        },
        k = (e, t) => {
            let n = { kind: t, durationFrames: (e === `in` ? w.inTransition : w.outTransition).durationFrames };
            T(e === `in` ? { inTransition: n } : { outTransition: n });
        },
        M = (e, t) => {
            let n = { kind: (e === `in` ? w.inTransition : w.outTransition).kind, durationFrames: t };
            T(e === `in` ? { inTransition: n } : { outTransition: n });
        };
    return (0, j.jsxs)(`section`, {
        className: `flex min-h-0 flex-col border border-line bg-panel ${_ ?? ``}`,
        style: v,
        children: [
            (0, j.jsx)(`header`, {
                className: `border-b border-line px-3 py-2`,
                children: (0, j.jsx)(`h2`, {
                    className: `text-xs font-medium tracking-wide text-muted uppercase`,
                    children: y(`properties.title`),
                }),
            }),
            (0, j.jsxs)(`div`, {
                className: `space-y-2 border-b border-line px-3 py-2`,
                children: [
                    (0, j.jsx)(`h3`, {
                        className: `text-xs font-medium tracking-wide text-muted uppercase`,
                        children: y(`properties.scope`),
                    }),
                    (0, j.jsxs)(`div`, {
                        className: `flex gap-1`,
                        'data-scope-toggle': !0,
                        children: [
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                'data-scope': `cue`,
                                onClick: () => t(`cue`),
                                className: `flex-1 border border-line px-2 py-1 text-xs ${x ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                children: y(`properties.scope.cue`),
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                'data-scope': `speaker`,
                                disabled: u?.speakerId === void 0,
                                title: u?.speakerId === void 0 ? y(`properties.scope.speakerDisabled`) : void 0,
                                onClick: () => u?.speakerId !== void 0 && m(u.speakerId),
                                className: `flex-1 border border-line px-2 py-1 text-xs disabled:opacity-40 ${S ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                children: y(`properties.scope.speaker`),
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                'data-scope': `base`,
                                onClick: () => t(`base`),
                                className: `flex-1 border border-line px-2 py-1 text-xs ${e === `base` ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                children: y(`properties.scope.base`),
                            }),
                        ],
                    }),
                    (0, j.jsx)(`div`, {
                        'data-scope-banner': !0,
                        className: `flex items-center gap-1.5 rounded-sm border border-line px-2 py-1 text-xs`,
                        style: S && C ? { borderColor: C.color } : void 0,
                        children:
                            S && C
                                ? (0, j.jsxs)(j.Fragment, {
                                      children: [
                                          (0, j.jsx)(`span`, {
                                              'aria-hidden': !0,
                                              className: `h-2 w-2 shrink-0 rounded-full`,
                                              style: { backgroundColor: C.color },
                                          }),
                                          (0, j.jsx)(`span`, {
                                              className: `truncate text-ink`,
                                              children: y(`properties.editing.speaker`, { name: C.name }),
                                          }),
                                      ],
                                  })
                                : (0, j.jsx)(`span`, {
                                      className: `text-muted`,
                                      children: y(x ? `properties.editing.cue` : `properties.editing.base`),
                                  }),
                    }),
                    x &&
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            'data-scope-clear': !0,
                            disabled: oe(i),
                            onClick: () => o({}),
                            className: `w-full border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-40`,
                            children: y(`properties.scope.clear`),
                        }),
                    (0, j.jsx)(`p`, {
                        className: `text-[10px] leading-tight text-muted/80`,
                        children: y(`properties.scope.hint`),
                    }),
                ],
            }),
            (0, j.jsxs)(`div`, {
                className: `min-h-0 flex-1 space-y-4 overflow-y-auto p-3`,
                children: [
                    u &&
                        (0, j.jsxs)(qn, {
                            id: `cueProps`,
                            title: y(`properties.cueProps`),
                            defaultOpen: b.has(`cueProps`),
                            children: [
                                (0, j.jsxs)(`label`, {
                                    className: `block`,
                                    children: [
                                        (0, j.jsx)(`span`, {
                                            className: `text-xs text-muted`,
                                            children: y(`properties.speaker`),
                                        }),
                                        (0, j.jsxs)(`select`, {
                                            'data-speaker-select': !0,
                                            value: u.speakerId ?? ``,
                                            onChange: (e) => {
                                                let t = e.target.value;
                                                d(t === `` ? void 0 : Number(t));
                                            },
                                            className: Hn,
                                            children: [
                                                (0, j.jsx)(`option`, {
                                                    value: ``,
                                                    children: y(`properties.speakerNone`),
                                                }),
                                                l.map((e) =>
                                                    (0, j.jsx)(`option`, { value: e.id, children: e.name }, e.id),
                                                ),
                                            ],
                                        }),
                                    ],
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `mt-2`,
                                    children: [
                                        (0, j.jsx)(`span`, {
                                            className: `text-xs text-muted`,
                                            children: y(`properties.placement`),
                                        }),
                                        (0, j.jsx)(`div`, {
                                            className: `mt-1 flex flex-wrap gap-1`,
                                            'data-placement-picker': !0,
                                            children: et.map((e) => {
                                                let t = (u.placement ?? `center`) === e;
                                                return (0, j.jsx)(
                                                    `button`,
                                                    {
                                                        type: `button`,
                                                        'data-placement': e,
                                                        onClick: () => f(e),
                                                        title: y(`placement.${e}`),
                                                        className: `border border-line px-1.5 py-1 text-[10px] ${t ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                                        children: y(`placement.${e}`),
                                                    },
                                                    e,
                                                );
                                            }),
                                        }),
                                    ],
                                }),
                            ],
                        }),
                    g &&
                        (0, j.jsx)(qn, {
                            id: `segment`,
                            title: y(`properties.segment`),
                            defaultOpen: b.has(`segment`),
                            children: (0, j.jsx)(`dl`, {
                                className: `space-y-1 text-xs`,
                                children: [
                                    [`properties.segment.sourceIn`, g.sourceIn],
                                    [`properties.segment.sourceOut`, g.sourceOut],
                                    [`properties.segment.duration`, g.duration],
                                    [`properties.segment.outputRange`, g.outputRange],
                                ].map(([e, t]) =>
                                    (0, j.jsxs)(
                                        `div`,
                                        {
                                            className: `flex justify-between gap-2`,
                                            children: [
                                                (0, j.jsx)(`dt`, { className: `text-muted`, children: y(e) }),
                                                (0, j.jsx)(`dd`, { className: `tabular-nums text-ink`, children: t }),
                                            ],
                                        },
                                        e,
                                    ),
                                ),
                            }),
                        }),
                    (0, j.jsx)(qn, {
                        id: `style`,
                        title: y(`properties.style`),
                        echo: e,
                        defaultOpen: b.has(`style`),
                        children: (0, j.jsxs)(`div`, {
                            className: `space-y-2`,
                            children: [
                                (0, j.jsxs)(`div`, {
                                    children: [
                                        (0, j.jsx)(`span`, {
                                            className: `text-xs text-muted`,
                                            children: y(`properties.preset`),
                                        }),
                                        (0, j.jsx)(`div`, {
                                            className: `mt-1 grid grid-cols-2 gap-1`,
                                            children: U().map((e) =>
                                                (0, j.jsx)(Qn, { preset: e, onApply: () => s(e.style) }, e.id),
                                            ),
                                        }),
                                    ],
                                }),
                                (0, j.jsxs)(`label`, {
                                    className: `block`,
                                    children: [
                                        (0, j.jsx)(`span`, {
                                            className: `text-xs text-muted`,
                                            children: y(`properties.font`),
                                        }),
                                        (0, j.jsx)(`select`, {
                                            value: w.fontFamily,
                                            onChange: (e) => T({ fontFamily: e.target.value }),
                                            className: Hn,
                                            children: Ln.map((e) => (0, j.jsx)(`option`, { value: e, children: e }, e)),
                                        }),
                                    ],
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `flex gap-2`,
                                    children: [
                                        (0, j.jsxs)(`label`, {
                                            className: `block flex-1`,
                                            children: [
                                                (0, j.jsx)(`span`, {
                                                    className: `text-xs text-muted`,
                                                    children: y(`properties.size`),
                                                }),
                                                (0, j.jsx)(`input`, {
                                                    type: `number`,
                                                    min: 8,
                                                    max: 200,
                                                    value: w.fontSize,
                                                    onChange: (e) =>
                                                        T({
                                                            fontSize: Wn(
                                                                Gn(Number(e.target.value), w.fontSize),
                                                                8,
                                                                200,
                                                            ),
                                                        }),
                                                    className: Hn,
                                                }),
                                            ],
                                        }),
                                        (0, j.jsxs)(`label`, {
                                            className: `block flex-1`,
                                            children: [
                                                (0, j.jsx)(`span`, {
                                                    className: `text-xs text-muted`,
                                                    children: y(`properties.outline`),
                                                }),
                                                (0, j.jsx)(`input`, {
                                                    type: `number`,
                                                    min: 0,
                                                    max: 20,
                                                    step: 0.5,
                                                    value: w.outlineWidth,
                                                    onChange: (e) =>
                                                        T({
                                                            outlineWidth: Wn(
                                                                Gn(Number(e.target.value), w.outlineWidth),
                                                                0,
                                                                20,
                                                            ),
                                                        }),
                                                    className: Hn,
                                                }),
                                            ],
                                        }),
                                        (0, j.jsxs)(`label`, {
                                            className: `block flex-1`,
                                            children: [
                                                (0, j.jsx)(`span`, {
                                                    className: `text-xs text-muted`,
                                                    children: y(`properties.margin`),
                                                }),
                                                (0, j.jsx)(`input`, {
                                                    type: `number`,
                                                    min: 0,
                                                    max: 540,
                                                    value: w.marginV,
                                                    onChange: (e) =>
                                                        T({
                                                            marginV: Wn(Gn(Number(e.target.value), w.marginV), 0, 540),
                                                        }),
                                                    className: Hn,
                                                }),
                                            ],
                                        }),
                                    ],
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `flex gap-1`,
                                    children: [
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            onClick: () => T({ bold: !w.bold }),
                                            className: `flex-1 border border-line px-2 py-1 text-xs font-semibold ${w.bold ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                            children: y(`properties.bold`),
                                        }),
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            onClick: () => T({ italic: !w.italic }),
                                            className: `flex-1 border border-line px-2 py-1 text-xs italic ${w.italic ? `bg-accent/15 text-ink` : `text-muted hover:text-ink`}`,
                                            children: y(`properties.italic`),
                                        }),
                                    ],
                                }),
                            ],
                        }),
                    }),
                    (0, j.jsx)(qn, {
                        id: `templates`,
                        title: y(`template.title`),
                        echo: e === `base` ? `base` : `cue`,
                        defaultOpen: b.has(`templates`),
                        children: (0, j.jsx)(jn, {
                            scope: e === `base` ? `base` : `cue`,
                            resolved: w,
                            onImportCues: c,
                            onApply: s,
                        }),
                    }),
                    (0, j.jsx)(qn, {
                        id: `colors`,
                        title: y(`properties.colors`),
                        echo: e,
                        defaultOpen: b.has(`colors`),
                        children: (0, j.jsxs)(`div`, {
                            className: `space-y-2`,
                            children: [
                                (0, j.jsx)($n, {
                                    label: y(`properties.color.primary`),
                                    value: w.primaryColor,
                                    onChange: (e) => T({ primaryColor: e }),
                                }),
                                (0, j.jsx)($n, {
                                    label: y(`properties.color.outline`),
                                    value: w.outlineColor,
                                    onChange: (e) => T({ outlineColor: e }),
                                }),
                                (0, j.jsx)($n, {
                                    label: y(`properties.color.back`),
                                    value: w.backColor,
                                    onChange: (e) => T({ backColor: e }),
                                }),
                            ],
                        }),
                    }),
                    (0, j.jsx)(qn, {
                        id: `align`,
                        title: y(`properties.align`),
                        echo: e,
                        defaultOpen: b.has(`align`),
                        children: (0, j.jsx)(`div`, {
                            className: `grid w-24 grid-cols-3`,
                            'data-alignment-picker': !0,
                            children: Rn.map((e, t) =>
                                (0, j.jsx)(
                                    `button`,
                                    {
                                        type: `button`,
                                        'data-align': e,
                                        'aria-label': y(`properties.align.${e}`),
                                        title: y(`properties.align.${e}`),
                                        onClick: () => T({ alignment: e }),
                                        className: `flex items-center justify-center border border-line py-1.5 ${w.alignment === e ? `bg-accent/15` : `hover:bg-surface`} ${t % 3 == 0 ? `rounded-l-sm` : ``} ${t % 3 == 2 ? `rounded-r-sm` : ``} ${t < 3 ? `rounded-t-sm` : ``} ${t > 5 ? `rounded-b-sm` : ``}`,
                                        children: (0, j.jsx)(Jn, { entry: e }),
                                    },
                                    e,
                                ),
                            ),
                        }),
                    }),
                    (0, j.jsx)(qn, {
                        id: `transitions`,
                        title: y(`properties.transitions`),
                        echo: e,
                        defaultOpen: b.has(`transitions`),
                        children: (0, j.jsx)(`div`, {
                            className: `space-y-2`,
                            children: [`in`, `out`].map((e) => {
                                let t = e === `in` ? w.inTransition : w.outTransition,
                                    n = y(e === `in` ? `properties.transition.in` : `properties.transition.out`);
                                return (0, j.jsxs)(
                                    `div`,
                                    {
                                        className: `flex items-center justify-between gap-2`,
                                        children: [
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-center gap-1 text-xs text-muted`,
                                                children: [
                                                    n,
                                                    (0, j.jsx)(`select`, {
                                                        'aria-label': n,
                                                        'data-transition': e,
                                                        value: t.kind,
                                                        onChange: (t) => k(e, t.target.value),
                                                        className: `${Un} w-24`,
                                                        children: Vn.map((e) =>
                                                            (0, j.jsx)(
                                                                `option`,
                                                                { value: e, children: y(`properties.transition.${e}`) },
                                                                e,
                                                            ),
                                                        ),
                                                    }),
                                                ],
                                            }),
                                            t.kind !== `none` &&
                                                (0, j.jsxs)(`label`, {
                                                    className: `flex items-center gap-1 text-[10px] text-muted`,
                                                    children: [
                                                        y(`properties.transition.frames`),
                                                        (0, j.jsx)(`input`, {
                                                            type: `number`,
                                                            min: 1,
                                                            max: 60,
                                                            'aria-label': `${n} ${y(`properties.transition.frames`)}`,
                                                            value: t.durationFrames,
                                                            onChange: (n) =>
                                                                M(
                                                                    e,
                                                                    Wn(
                                                                        Gn(Number(n.target.value), t.durationFrames),
                                                                        1,
                                                                        60,
                                                                    ),
                                                                ),
                                                            className: Un,
                                                        }),
                                                    ],
                                                }),
                                        ],
                                    },
                                    e,
                                );
                            }),
                        }),
                    }),
                    (0, j.jsx)(qn, {
                        id: `effects`,
                        title: y(`properties.effects`),
                        echo: e,
                        defaultOpen: b.has(`effects`),
                        children: (0, j.jsxs)(`div`, {
                            className: `space-y-2`,
                            children: [
                                (0, j.jsxs)(`div`, {
                                    className: `flex items-center justify-between gap-2`,
                                    children: [
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            onClick: () => D(`fadeIn`),
                                            className: `rounded-sm border px-2 py-1 text-xs ${E(`fadeIn`) ? `border-accent bg-accent/15 text-ink` : `border-line text-muted hover:text-ink`}`,
                                            children: y(`properties.effect.fadeIn`),
                                        }),
                                        E(`fadeIn`) &&
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-center gap-1 text-[10px] text-muted`,
                                                children: [
                                                    y(`properties.effect.ms`),
                                                    (0, j.jsx)(`input`, {
                                                        type: `number`,
                                                        min: 0,
                                                        max: 1e4,
                                                        'aria-label': y(`properties.effect.fadeIn`),
                                                        value: E(`fadeIn`)?.ms ?? 0,
                                                        onChange: (e) =>
                                                            T({
                                                                effects: w.effects.map((t) =>
                                                                    t.type === `fadeIn`
                                                                        ? {
                                                                              ...t,
                                                                              ms: Wn(
                                                                                  Gn(Number(e.target.value), t.ms),
                                                                                  0,
                                                                                  1e4,
                                                                              ),
                                                                          }
                                                                        : t,
                                                                ),
                                                            }),
                                                        className: Un,
                                                    }),
                                                ],
                                            }),
                                    ],
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `flex items-center justify-between gap-2`,
                                    children: [
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            onClick: () => D(`fadeOut`),
                                            className: `rounded-sm border px-2 py-1 text-xs ${E(`fadeOut`) ? `border-accent bg-accent/15 text-ink` : `border-line text-muted hover:text-ink`}`,
                                            children: y(`properties.effect.fadeOut`),
                                        }),
                                        E(`fadeOut`) &&
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-center gap-1 text-[10px] text-muted`,
                                                children: [
                                                    y(`properties.effect.ms`),
                                                    (0, j.jsx)(`input`, {
                                                        type: `number`,
                                                        min: 0,
                                                        max: 1e4,
                                                        'aria-label': y(`properties.effect.fadeOut`),
                                                        value: E(`fadeOut`)?.ms ?? 0,
                                                        onChange: (e) =>
                                                            T({
                                                                effects: w.effects.map((t) =>
                                                                    t.type === `fadeOut`
                                                                        ? {
                                                                              ...t,
                                                                              ms: Wn(
                                                                                  Gn(Number(e.target.value), t.ms),
                                                                                  0,
                                                                                  1e4,
                                                                              ),
                                                                          }
                                                                        : t,
                                                                ),
                                                            }),
                                                        className: Un,
                                                    }),
                                                ],
                                            }),
                                    ],
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `flex items-center justify-between gap-2`,
                                    children: [
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            onClick: () => D(`glow`),
                                            className: `rounded-sm border px-2 py-1 text-xs ${E(`glow`) ? `border-accent bg-accent/15 text-ink` : `border-line text-muted hover:text-ink`}`,
                                            children: y(`properties.effect.glow`),
                                        }),
                                        E(`glow`) &&
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-center gap-1 text-[10px] text-muted`,
                                                children: [
                                                    y(`properties.effect.strength`),
                                                    (0, j.jsx)(`input`, {
                                                        type: `number`,
                                                        min: 0,
                                                        max: 10,
                                                        step: 0.5,
                                                        'aria-label': y(`properties.effect.glow`),
                                                        value: E(`glow`)?.strength ?? 0,
                                                        onChange: (e) =>
                                                            T({
                                                                effects: w.effects.map((t) =>
                                                                    t.type === `glow`
                                                                        ? {
                                                                              ...t,
                                                                              strength: Wn(
                                                                                  Gn(
                                                                                      Number(e.target.value),
                                                                                      t.strength,
                                                                                  ),
                                                                                  0,
                                                                                  10,
                                                                              ),
                                                                          }
                                                                        : t,
                                                                ),
                                                            }),
                                                        className: Un,
                                                    }),
                                                ],
                                            }),
                                    ],
                                }),
                                (0, j.jsx)(`div`, {
                                    className: `flex flex-wrap gap-1 pt-1`,
                                    children: Bn.map((e) =>
                                        (0, j.jsx)(
                                            `button`,
                                            {
                                                type: `button`,
                                                onClick: () => O(e),
                                                className: `rounded-sm border px-2 py-1 text-xs ${E(e) ? `border-accent bg-accent/15 text-ink` : `border-line text-muted hover:text-ink`}`,
                                                children: y(`properties.effect.${e}`),
                                            },
                                            e,
                                        ),
                                    ),
                                }),
                                E(`shake`) &&
                                    (0, j.jsxs)(`label`, {
                                        className: `flex items-center gap-1 text-[10px] text-muted`,
                                        children: [
                                            y(`properties.effect.intensity`),
                                            (0, j.jsx)(`input`, {
                                                type: `number`,
                                                min: 0.5,
                                                max: 2,
                                                step: 0.5,
                                                'aria-label': y(`properties.effect.shake`),
                                                value: E(`shake`)?.intensity ?? 1,
                                                onChange: (e) =>
                                                    T({
                                                        effects: w.effects.map((t) =>
                                                            t.type === `shake`
                                                                ? {
                                                                      ...t,
                                                                      intensity: Wn(
                                                                          Gn(Number(e.target.value), t.intensity),
                                                                          0.5,
                                                                          2,
                                                                      ),
                                                                  }
                                                                : t,
                                                        ),
                                                    }),
                                                className: Un,
                                            }),
                                        ],
                                    }),
                            ],
                        }),
                    }),
                ],
            }),
        ],
    });
}
var tr = { idle: `bg-muted/40`, saving: `bg-amber-500`, saved: `bg-emerald-500`, error: `bg-red-500` };
function nr({ state: e, onRetry: t }) {
    let n = a();
    return (0, j.jsxs)(j.Fragment, {
        children: [
            (0, j.jsxs)(`span`, {
                className: `flex items-center gap-1.5 text-xs`,
                'data-save-indicator': e,
                children: [
                    (0, j.jsx)(`span`, { className: `h-1.5 w-1.5 shrink-0 rounded-full ${tr[e]}` }),
                    (0, j.jsx)(`span`, {
                        className: e === `error` ? `text-red-500` : `text-muted`,
                        children: n(e === `error` ? `cues.saveError` : e === `saving` ? `cues.saving` : `cues.saved`),
                    }),
                ],
            }),
            e === `error` &&
                (0, j.jsxs)(`div`, {
                    role: `alert`,
                    'data-save-toast': !0,
                    className: `fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-md border border-red-500/60 bg-panel px-4 py-3 text-xs shadow-lg`,
                    children: [
                        (0, j.jsx)(`span`, { className: `text-red-500`, children: n(`error.saveFailed`) }),
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            onClick: t,
                            className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                            children: n(`error.retry`),
                        }),
                    ],
                }),
        ],
    });
}
function rr(e) {
    switch (e?.state) {
        case `queued`:
            return `queued`;
        case `running`:
            return `running`;
        case `done`:
            return `done`;
        case `error`:
            return `error`;
        case `cancelled`:
            return `cancelled`;
        default:
            return `idle`;
    }
}
function ir(e) {
    return e === `queued` || e === `running`;
}
function ar(e) {
    return !ir(e);
}
function or(e, t) {
    return e === `auto` && ar(t);
}
function sr(e) {
    return e.reduce((e, t) => Math.max(e, t.speaker + 1), 0);
}
function cr(e, t, n) {
    let r = C(n, t.startFrame),
        i = C(n, t.endFrame),
        a,
        o = 0;
    for (let t of e) {
        let e = Math.min(i, t.end) - Math.max(r, t.start);
        e > o && ((a = t.speaker), (o = e));
    }
    return a;
}
function lr(e, t, n, r, i = {}) {
    return e.map((e) => {
        if (!i.force && e.speakerId != null) return e;
        let a = cr(t, e, n),
            o = a === void 0 ? void 0 : r[a]?.id;
        return o === void 0 || o === e.speakerId ? e : { ...e, speakerId: o, speakerSuggested: !0 };
    });
}
function ur(e) {
    return e.map((e) => (e.speakerSuggested ? { ...e, speakerSuggested: void 0 } : e));
}
function dr(e) {
    return e.filter((e) => e.speakerSuggested === !0).map((e) => e.id);
}
function fr() {
    return typeof window > `u` ? null : window.localStorage;
}
var pr = (e) => `subyourvid.detectionMode.${e}`;
function mr(e, t = fr()) {
    return t?.getItem(pr(e)) === `auto` ? `auto` : `manual`;
}
function hr(e, t, n = fr()) {
    n?.setItem(pr(e), t);
}
function gr(e) {
    return e ? (U().find((t) => JSON.stringify(t.style) === JSON.stringify(e))?.id ?? `custom`) : ``;
}
function _r(e) {
    switch (e) {
        case `downloading`:
            return `speakers.detect.phase.downloading`;
        case `extracting`:
            return `speakers.detect.phase.extracting`;
        default:
            return `speakers.detect.phase.diarizing`;
    }
}
function vr({
    speakers: e,
    onChange: t,
    onAssignCue: n,
    onAssignAll: r,
    selectedCueId: i,
    onClose: s,
    onEditStyle: c,
    mode: l,
    onModeChange: d,
    diarizeStatus: f,
    suggestedCount: p,
    onRunAuto: m,
    onCancelAuto: h,
    onAcceptAll: g,
}) {
    let _ = a(),
        v = U(),
        [y, b] = (0, A.useState)(!1),
        x = rr(f),
        S = ir(x);
    return (0, j.jsx)(`div`, {
        className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
        children: (0, j.jsxs)(`div`, {
            role: `dialog`,
            'aria-label': _(`speakers.title`),
            'data-speakers-dialog': !0,
            className: `max-h-full w-full max-w-lg overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
            children: [
                (0, j.jsx)(`h2`, { className: `text-sm font-medium`, children: _(`speakers.title`) }),
                (0, j.jsx)(`p`, { className: `mt-1 text-xs text-muted`, children: _(`speakers.hint`) }),
                (0, j.jsx)(`div`, {
                    className: `mt-4 space-y-2`,
                    children: e.map((a) =>
                        (0, j.jsxs)(
                            `div`,
                            {
                                'data-speaker-row': a.id,
                                className: `space-y-2 rounded-sm border border-line px-2 py-2`,
                                children: [
                                    (0, j.jsxs)(`div`, {
                                        className: `flex items-center gap-2`,
                                        children: [
                                            (0, j.jsx)(`input`, {
                                                type: `color`,
                                                'aria-label': _(`speakers.color`),
                                                'data-speaker-color': a.id,
                                                value: a.color.slice(0, 7),
                                                onChange: (n) => {
                                                    W(n.target.value) && t(ct(e, a.id, { color: n.target.value }));
                                                },
                                                className: `h-7 w-10 shrink-0 cursor-pointer rounded-sm border border-line bg-surface`,
                                            }),
                                            (0, j.jsx)(`input`, {
                                                type: `text`,
                                                'aria-label': _(`speakers.name`),
                                                'data-speaker-name': a.id,
                                                value: a.name,
                                                onChange: (n) => t(ct(e, a.id, { name: n.target.value })),
                                                className: `min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1 text-sm text-ink`,
                                            }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        role: `group`,
                                        'aria-label': _(`speakers.theme`),
                                        'data-speaker-theme': a.id,
                                        className: `flex items-center gap-1 overflow-x-auto pb-1`,
                                        children: [
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-speaker-theme-none': a.id,
                                                onClick: () => t(ct(e, a.id, { theme: void 0 })),
                                                className: `shrink-0 rounded-sm border px-2 py-1.5 text-xs ${gr(a.theme) === `` ? `border-accent text-accent` : `border-line text-muted`}`,
                                                children: _(`speakers.themeNone`),
                                            }),
                                            v.map((n) =>
                                                (0, j.jsx)(
                                                    `div`,
                                                    {
                                                        className: `shrink-0`,
                                                        children: (0, j.jsx)(Qn, {
                                                            preset: n,
                                                            selected: gr(a.theme) === n.id,
                                                            onApply: () => t(ct(e, a.id, { theme: { ...n.style } })),
                                                        }),
                                                    },
                                                    n.id,
                                                ),
                                            ),
                                            gr(a.theme) === `custom` &&
                                                (0, j.jsx)(`span`, {
                                                    'data-speaker-theme-custom': a.id,
                                                    className: `shrink-0 rounded-sm border border-accent px-2 py-1.5 text-xs text-accent`,
                                                    children: _(`speakers.themeCustom`),
                                                }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        className: `flex flex-wrap items-center gap-1`,
                                        children: [
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-speaker-style': a.id,
                                                onClick: () => c(a.id),
                                                className: O,
                                                children: _(`speakers.style`),
                                            }),
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-speaker-assign-cue': a.id,
                                                disabled: i === null,
                                                onClick: () => n(a.id),
                                                className: o,
                                                children: _(`speakers.assignCue`),
                                            }),
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-speaker-assign-all': a.id,
                                                onClick: () => r(a.id),
                                                className: O,
                                                children: _(`speakers.assignAll`),
                                            }),
                                            (0, j.jsx)(`button`, {
                                                type: `button`,
                                                'data-speaker-remove': a.id,
                                                disabled: e.length <= 2,
                                                title: e.length <= 2 ? _(`speakers.limitRemove`) : void 0,
                                                onClick: () => t(st(e, a.id)),
                                                className: `ml-auto ${O}`,
                                                children: _(`speakers.remove`),
                                            }),
                                        ],
                                    }),
                                ],
                            },
                            a.id,
                        ),
                    ),
                }),
                (0, j.jsxs)(`div`, {
                    className: `mt-4 rounded-sm border border-line p-3`,
                    'data-detect-section': !0,
                    children: [
                        (0, j.jsx)(`h3`, { className: `text-xs font-medium`, children: _(`speakers.detect.title`) }),
                        (0, j.jsx)(`p`, { className: `mt-1 text-xs text-muted`, children: _(`speakers.detect.hint`) }),
                        (0, j.jsxs)(`div`, {
                            className: `mt-2 flex gap-1`,
                            children: [
                                (0, j.jsx)(`button`, {
                                    type: `button`,
                                    'data-detect-mode': `manual`,
                                    'aria-pressed': l === `manual`,
                                    onClick: () => d(`manual`),
                                    className: l === `manual` ? o : O,
                                    children: _(`speakers.detect.manual`),
                                }),
                                (0, j.jsx)(`button`, {
                                    type: `button`,
                                    'data-detect-mode': `auto`,
                                    'aria-pressed': l === `auto`,
                                    onClick: () => d(`auto`),
                                    className: l === `auto` ? o : O,
                                    children: _(`speakers.detect.auto`),
                                }),
                            ],
                        }),
                        l === `manual`
                            ? (0, j.jsx)(`p`, {
                                  className: `mt-2 text-xs text-muted`,
                                  children: _(`speakers.detect.manualHint`),
                              })
                            : S
                              ? (0, j.jsxs)(`div`, {
                                    className: `mt-2 space-y-2`,
                                    'data-detect-panel': !0,
                                    children: [
                                        (0, j.jsx)(`div`, {
                                            role: `progressbar`,
                                            'aria-valuemin': 0,
                                            'aria-valuemax': 100,
                                            'aria-valuenow': f?.progress ?? 0,
                                            'data-detect-progress': !0,
                                            className: `h-1.5 w-full overflow-hidden rounded-sm bg-surface`,
                                            children: (0, j.jsx)(`div`, {
                                                className: `h-full bg-accent transition-all`,
                                                style: { width: `${f?.progress ?? 0}%` },
                                            }),
                                        }),
                                        (0, j.jsxs)(`p`, {
                                            className: `text-xs text-muted`,
                                            children: [
                                                (0, j.jsx)(`span`, {
                                                    'data-detect-phase': !0,
                                                    children: _(_r(f?.phase)),
                                                }),
                                                ` ·`,
                                                ` `,
                                                (0, j.jsxs)(`span`, {
                                                    'data-detect-percent': !0,
                                                    children: [f?.progress ?? 0, `%`],
                                                }),
                                            ],
                                        }),
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            'data-detect-cancel': !0,
                                            onClick: h,
                                            className: O,
                                            children: _(`speakers.detect.cancel`),
                                        }),
                                    ],
                                })
                              : (0, j.jsxs)(`div`, {
                                    className: `mt-2 space-y-2`,
                                    'data-detect-panel': !0,
                                    children: [
                                        (0, j.jsx)(`button`, {
                                            type: `button`,
                                            'data-detect-run': !0,
                                            disabled: !or(l, x),
                                            onClick: () => m(y),
                                            className: u,
                                            children: _(x === `idle` ? `speakers.detect.run` : `speakers.detect.rerun`),
                                        }),
                                        (0, j.jsxs)(`label`, {
                                            className: `flex items-center gap-2 text-xs text-muted`,
                                            children: [
                                                (0, j.jsx)(`input`, {
                                                    type: `checkbox`,
                                                    'data-detect-force': !0,
                                                    checked: y,
                                                    onChange: (e) => b(e.target.checked),
                                                    className: `h-3.5 w-3.5 accent-sky-500`,
                                                }),
                                                _(`speakers.detect.force`),
                                            ],
                                        }),
                                        x === `done` &&
                                            p > 0 &&
                                            (0, j.jsxs)(`div`, {
                                                className: `flex items-center gap-2 rounded-sm border border-sky-500/40 bg-sky-500/10 px-2 py-1.5`,
                                                'data-detect-suggested': !0,
                                                children: [
                                                    (0, j.jsx)(`span`, {
                                                        className: `text-xs text-sky-600 dark:text-sky-400`,
                                                        children: _(`speakers.detect.suggestedCount`, { count: p }),
                                                    }),
                                                    (0, j.jsx)(`button`, {
                                                        type: `button`,
                                                        'data-detect-accept-all': !0,
                                                        onClick: g,
                                                        className: `ml-auto inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                        children: _(`speakers.detect.acceptAll`),
                                                    }),
                                                ],
                                            }),
                                        x === `error` &&
                                            (0, j.jsx)(`p`, {
                                                'data-detect-error': !0,
                                                className: `text-xs text-red-500`,
                                                children: f?.error ?? _(`speakers.detect.failed`),
                                            }),
                                        x === `cancelled` &&
                                            (0, j.jsx)(`p`, {
                                                className: `text-xs text-muted`,
                                                children: _(`speakers.detect.cancelled`),
                                            }),
                                    ],
                                }),
                    ],
                }),
                (0, j.jsxs)(`div`, {
                    className: `mt-4 flex items-center gap-2`,
                    children: [
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            'data-speakers-add': !0,
                            disabled: e.length >= 8,
                            title: e.length >= 8 ? _(`speakers.limitAdd`) : void 0,
                            onClick: () => t(ot(e)),
                            className: o,
                            children: _(`speakers.add`),
                        }),
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            'data-speakers-close': !0,
                            onClick: s,
                            className: `ml-auto ${u}`,
                            children: _(`cheatsheet.close`),
                        }),
                    ],
                }),
            ],
        }),
    });
}
function yr(e) {
    return br([{ id: 1, sourceIn: 0, sourceOut: e }]);
}
function br(e) {
    Or(e);
    let t = e.reduce((e, t) => Math.max(e, t.id), 0);
    return { segments: e.map((e) => ({ ...e })), nextId: t + 1 };
}
function xr(e) {
    return e.segments.reduce((e, t) => e + Dr(t), 0);
}
function Sr(e, t) {
    let [n, r] = kr(e, t);
    return e.segments[n].sourceIn + r;
}
function Cr(e, t) {
    let [n, r] = kr(e, t),
        i = e.segments[n];
    if (r === 0) throw Error(`output frame ${t} must lie strictly inside a segment`);
    let a = i.sourceIn + r,
        o = e.nextId++,
        s = { id: o, sourceIn: a, sourceOut: i.sourceOut };
    return ((e.segments[n].sourceOut = a), e.segments.splice(n + 1, 0, s), [i.id, o]);
}
function wr(e, t) {
    let n = Ar(e, t);
    if (e.segments.length === 1) throw Error(`a timeline needs at least one segment`);
    return e.segments.splice(n, 1)[0];
}
function Tr(e, t, n, r) {
    let i = Ar(e, t),
        a = e.segments[i];
    if (n === `in` ? r < 0 || r >= a.sourceOut : r <= a.sourceIn)
        throw Error(
            `invalid trim edge frame ${r} for segment ${t}: must stay at or above frame 0 and keep the segment non-empty`,
        );
    let o = n === `in` ? { ...a, sourceIn: r } : { ...a, sourceOut: r };
    for (let n of e.segments)
        if (n.id !== t && jr(o, n)) {
            let [e, t] = [o.id, n.id].sort((e, t) => e - t);
            throw Error(`segment source ranges of ${e} and ${t} overlap`);
        }
    e.segments[i] = o;
}
function Er(e, t, n) {
    let r = Ar(e, t);
    if (n >= e.segments.length) throw Error(`position ${n} is outside the segment list of length ${e.segments.length}`);
    let [i] = e.segments.splice(r, 1);
    e.segments.splice(n, 0, i);
}
function Dr(e) {
    return e.sourceOut - e.sourceIn;
}
function Or(e) {
    if (e.length === 0) throw Error(`a timeline needs at least one segment`);
    for (let t of e)
        if (t.sourceIn < 0 || t.sourceIn >= t.sourceOut)
            throw Error(
                `invalid segment ${t.id}: source_in ${t.sourceIn} must be >= 0 and < source_out ${t.sourceOut}`,
            );
    let t = e.map((e) => e.id).sort((e, t) => e - t);
    for (let e = 1; e < t.length; e++) if (t[e - 1] === t[e]) throw Error(`duplicate segment id ${t[e]}`);
    let n = [...e].sort((e, t) => e.sourceIn - t.sourceIn || e.sourceOut - t.sourceOut);
    for (let e = 1; e < n.length; e++)
        if (jr(n[e - 1], n[e])) {
            let [t, r] = [n[e - 1].id, n[e].id].sort((e, t) => e - t);
            throw Error(`segment source ranges of ${t} and ${r} overlap`);
        }
}
function kr(e, t) {
    if (t < 0) throw Error(`output frame ${t} lies outside the timeline`);
    let n = 0;
    for (let [r, i] of e.segments.entries()) {
        let e = n + Dr(i);
        if (t < e) return [r, t - n];
        n = e;
    }
    throw Error(`output frame ${t} lies outside the timeline`);
}
function Ar(e, t) {
    let n = e.segments.findIndex((e) => e.id === t);
    if (n === -1) throw Error(`segment ${t} not found`);
    return n;
}
function jr(e, t) {
    return e.sourceIn < t.sourceOut && t.sourceIn < e.sourceOut;
}
function Mr(e, t = [], n = H(), r) {
    return {
        timeline: yr(e),
        cues: t.map((e) => ({ ...e })),
        baseStyle: { ...n },
        speakers: r?.map((e) => ({ ...e })),
    };
}
function Nr(e, t) {
    let n = Vr(e);
    return (
        (n.baseStyle = { ...n.baseStyle, ...t }),
        (n.cues = n.cues.map((e) => (e.style ? { ...e, style: void 0 } : e))),
        n
    );
}
function Pr(e, t) {
    let n = 0;
    for (let r of e.segments) {
        let e = n + (r.sourceOut - r.sourceIn);
        if (r.id === t) return { start: n, end: e };
        n = e;
    }
    throw Error(`segment ${t} not found`);
}
function Fr(e, t) {
    let n = Vr(e);
    return (Cr(n.timeline, t), n);
}
function Ir(e, t) {
    let n = Vr(e),
        r = Pr(n.timeline, t);
    return (wr(n.timeline, t), (n.cues = _e(n.cues, r.start, r.end)), n);
}
function Lr(e, t, n) {
    let r = Vr(e);
    return (Er(r.timeline, t, n), r);
}
function Rr(e, t, n, r) {
    let i = Vr(e),
        a = i.timeline.segments.find((e) => e.id === t);
    if (!a) throw Error(`segment ${t} not found`);
    let o = Pr(i.timeline, t),
        s = r - (n === `in` ? a.sourceIn : a.sourceOut);
    return (
        Tr(i.timeline, t, n, r),
        n === `in`
            ? s > 0
                ? (i.cues = _e(i.cues, o.start, o.start + s))
                : s < 0 && (i.cues = Br(i.cues, o.start, -s))
            : s < 0
              ? (i.cues = _e(i.cues, o.end + s, o.end))
              : s > 0 && (i.cues = Br(i.cues, o.end, s)),
        i
    );
}
function zr(e, t, n) {
    let r = null;
    for (let i of t) Math.abs(i - e) <= n && (r === null || Math.abs(i - e) < Math.abs(r - e)) && (r = i);
    return r ?? Math.round(e);
}
function Br(e, t, n) {
    return e.map((e) =>
        e.endFrame <= t
            ? { ...e }
            : e.startFrame >= t
              ? { ...e, startFrame: e.startFrame + n, endFrame: e.endFrame + n }
              : { ...e, endFrame: e.endFrame + n },
    );
}
function Vr(e) {
    return {
        timeline: { segments: e.timeline.segments.map((e) => ({ ...e })), nextId: e.timeline.nextId },
        cues: e.cues.map((e) => ({ ...e })),
        baseStyle: { ...e.baseStyle },
        speakers: e.speakers?.map((e) => ({ ...e })),
    };
}
function Hr(e, t, n, r) {
    let i = n === null ? void 0 : e.find((e) => e.id === n);
    if (!i) {
        let e = Math.max(0, r);
        return { startFrame: e, endFrame: e + 30 };
    }
    let a = Math.max(1, i.endFrame - i.startFrame);
    if (t === `after`) return { startFrame: i.endFrame, endFrame: i.endFrame + a };
    let o = i.startFrame,
        s = Math.max(0, o - a);
    return { startFrame: s, endFrame: Math.max(s + 1, o) };
}
function Ur(e, t, n) {
    let r = n.snap && !n.free ? t : [];
    return zr(e, r, r.length > 0 ? n.snapPx / n.pxPerFrame : 0);
}
function Wr(e, t, n, r, i) {
    let a = t.startFrame !== e.startFrame || t.endFrame !== e.endFrame,
        o = i !== r;
    return !a && !o ? null : { startFrame: t.startFrame, endFrame: t.endFrame, speakerId: o ? (i ?? void 0) : n };
}
var Gr = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600],
    Kr = 8,
    qr = 2,
    Jr = 400,
    Yr = 1.5;
function Xr(e) {
    let {
            segments: t,
            cues: n,
            speakers: r,
            fps: i,
            durationFrames: o,
            currentTime: s,
            selection: c,
            zoom: l,
            onZoom: u,
            tool: d,
            snap: f,
            onSnap: m,
            frameGrid: h,
            onFrameGrid: _,
            onSelect: v,
            onSeek: b,
            onTrim: x,
            onReorder: S,
            onDragEnd: ee,
            onCueTimes: T,
            onCueMove: O,
            onInsertCue: k,
            onAddCue: M,
            onDuplicate: N,
            onDelete: P,
            cueStyles: F,
            className: te,
            style: ne,
        } = e,
        I = a(),
        re = (0, A.useRef)(null),
        ie = (0, A.useRef)(null),
        L = (0, A.useRef)(e);
    L.current = e;
    let [R, z] = (0, A.useState)(null),
        [B, V] = (0, A.useState)(null),
        [H, ae] = (0, A.useState)(null),
        [U, W] = (0, A.useState)(null),
        se = (0, A.useRef)(new Map()),
        G = (e) => {
            for (let [t, n] of se.current) {
                let r = n.getBoundingClientRect();
                if (e >= r.top && e < r.bottom) return t;
            }
        },
        ce = (0, A.useRef)(0),
        le = (0, A.useRef)(null),
        ue = (e) => {
            ((le.current = e),
                ce.current === 0 &&
                    (ce.current = requestAnimationFrame(() => {
                        ce.current = 0;
                        let e = le.current;
                        e !== null && ((le.current = null), b(C(L.current.fps, e)));
                    })));
        };
    (0, A.useEffect)(() => () => cancelAnimationFrame(ce.current), []);
    let de = l > 0 ? l : 16,
        K = C(i, Math.max(1, o)),
        q = de / w(i),
        fe = de,
        pe = p(i, s),
        me = Gr.find((e) => e * fe >= 80) ?? Gr[Gr.length - 1],
        he = Array.from({ length: Math.floor(K / me) + 1 }, (e, t) => t * me),
        ge = [],
        _e = 0;
    for (let e of t) (ge.push(_e), (_e += e.sourceOut - e.sourceIn));
    let ve = r.length > 0,
        ye = (e) => (e.speakerId != null && r.some((t) => t.id === e.speakerId) ? e.speakerId : null),
        be = ve
            ? ut(r, n).map((e) => ({
                  key: e.speakerId == null ? `unassigned` : `speaker-${e.speakerId}`,
                  speakerId: e.speakerId,
                  label: e.speakerId == null ? I(`timeline.track.unassigned`) : e.name,
                  color: e.color,
                  cues: n.filter((t) => ye(t) === e.speakerId),
              }))
            : [{ key: `cues`, speakerId: null, label: I(`timeline.track.cues`), color: void 0, cues: n }],
        xe = (e) => {
            let t = ye(e);
            return n.some((n) => n.id !== e.id && ye(n) === t && n.start < e.end && e.start < n.end);
        };
    ((0, A.useEffect)(() => {
        if (l > 0) return;
        let e = re.current?.clientWidth ?? 0;
        e > 0 && u(Math.min(Jr, Math.max(qr, e / Math.max(0.1, K))));
    }, []),
        (0, A.useEffect)(() => {
            let e = re.current;
            e && (e.scrollLeft = Math.max(0, s * fe - e.clientWidth / 2));
        }, [l]));
    let Se = (e) => {
            let t = ie.current?.getBoundingClientRect();
            if (!t) return 0;
            let n = Math.round((e - t.left) / q);
            return Math.min(Math.max(0, n), L.current.durationFrames);
        },
        Ce = (e, t) => {
            let n = ie.current?.getBoundingClientRect();
            if (!n) return 0;
            let r = e - n.left,
                i = 0,
                a = 0;
            for (let e of L.current.segments) {
                let n = (a + (e.sourceOut - e.sourceIn) / 2) * q;
                (e.id !== t && n < r && i++, (a += e.sourceOut - e.sourceIn));
            }
            return i;
        };
    (0, A.useEffect)(() => {
        if (!R) return;
        let e = (e) => {
                if (
                    ((R.mode === `cue-move` || R.mode === `cue-trim` || R.mode === `trim`) &&
                        ae({ x: e.clientX, y: e.clientY }),
                    R.mode === `seek`)
                )
                    ue(Se(e.clientX));
                else if (R.mode === `pan`) {
                    let t = re.current;
                    t && (t.scrollLeft = R.startScroll - (e.clientX - R.startX));
                } else if (R.mode === `trim`) {
                    let t = Math.round((e.clientX - R.startClientX) / R.pxPerFrame),
                        n = Ur(R.startSource + t, R.neighborEdges, we(e.shiftKey, R.pxPerFrame));
                    x(R.id, R.edge, n);
                } else if (R.mode === `reorder`) z({ ...R, dropIndex: Ce(e.clientX, R.id) });
                else {
                    let t = Math.round((e.clientX - R.startClientX) / R.pxPerFrame),
                        n = R.endFrame - R.startFrame,
                        r = we(e.shiftKey, R.pxPerFrame),
                        i = R.startFrame,
                        a = R.endFrame;
                    if (R.mode === `cue-move`) {
                        if (((i = Ur(R.startFrame + t, R.neighborEdges, r)), (i = Math.max(0, i)), (a = i + n), ve)) {
                            let t = G(e.clientY);
                            t !== void 0 && t !== R.dropRowId && z({ ...R, dropRowId: t });
                        }
                    } else
                        R.edge === `in`
                            ? ((i = Ur(R.startFrame + t, R.neighborEdges, r)),
                              (i = Math.min(Math.max(0, i), R.endFrame - 1)))
                            : ((a = Ur(R.endFrame + t, R.neighborEdges, r)), (a = Math.max(R.startFrame + 1, a)));
                    V({ id: R.id, startFrame: i, endFrame: a });
                }
            },
            t = () => {
                if (R.mode === `reorder`) {
                    let e = L.current.segments.findIndex((e) => e.id === R.id);
                    e !== -1 && R.dropIndex !== e && S(R.id, R.dropIndex);
                }
                (R.mode === `trim` && ee(),
                    R.mode === `cue-trim`
                        ? V(
                              (e) => (
                                  e &&
                                      (e.startFrame !== R.startFrame || e.endFrame !== R.endFrame) &&
                                      T(e.id, e.startFrame, e.endFrame),
                                  null
                              ),
                          )
                        : R.mode === `cue-move` &&
                          V((e) => {
                              if (e) {
                                  let t = Wr(R, e, R.originalSpeakerId, R.originRowId, R.dropRowId);
                                  t && O(R.id, t.startFrame, t.endFrame, t.speakerId);
                              }
                              return null;
                          }),
                    ae(null),
                    z(null));
            };
        return (
            window.addEventListener(`pointermove`, e),
            window.addEventListener(`pointerup`, t),
            () => {
                (window.removeEventListener(`pointermove`, e), window.removeEventListener(`pointerup`, t));
            }
        );
    }, [R]);
    let we = (e, t) => ({ snap: L.current.snap, free: e, pxPerFrame: t, snapPx: Kr }),
        J = (e) => {
            e.preventDefault();
            try {
                e.currentTarget.setPointerCapture?.(e.pointerId);
            } catch {}
        },
        Y = (e, t, n) => {
            if (d !== `select`) return;
            (e.stopPropagation(), J(e));
            let r = L.current.segments,
                i = r.findIndex((e) => e.id === t.id),
                a = [r[i - 1], r[i + 1]].filter((e) => !!e).flatMap((e) => [e.sourceIn, e.sourceOut]);
            (v({ kind: `segment`, id: t.id }),
                z({
                    mode: `trim`,
                    id: t.id,
                    edge: n,
                    startClientX: e.clientX,
                    startSource: n === `in` ? t.sourceIn : t.sourceOut,
                    pxPerFrame: q,
                    neighborEdges: a,
                }));
        },
        Te = (e, n) => {
            d === `select` &&
                (e.stopPropagation(),
                J(e),
                v({ kind: `segment`, id: n.id }),
                z({ mode: `reorder`, id: n.id, dropIndex: t.findIndex((e) => e.id === n.id) }));
        },
        Ee = (e, t, n) => {
            if (d !== `select`) return;
            (e.stopPropagation(), J(e));
            let r = p(L.current.fps, t.start),
                i = p(L.current.fps, t.end),
                a = L.current.cues
                    .filter((e) => e.id !== t.id)
                    .flatMap((e) => [p(L.current.fps, e.start), p(L.current.fps, e.end)]);
            (v({ kind: `cue`, id: t.id }), V({ id: t.id, startFrame: r, endFrame: i }));
            let o = { id: t.id, startClientX: e.clientX, startFrame: r, endFrame: i, pxPerFrame: q, neighborEdges: a };
            if (n === null) {
                let e = ye(t);
                z({ mode: `cue-move`, ...o, originalSpeakerId: t.speakerId, originRowId: e, dropRowId: e });
            } else z({ mode: `cue-trim`, edge: n, ...o });
        },
        X = (e) => {
            d === `select` && (J(e), b(C(i, Se(e.clientX))), z({ mode: `seek` }));
        },
        De = (e, t) => {
            let n = re.current,
                r = ie.current;
            if (!n || !r) return;
            let i = (e - r.getBoundingClientRect().left) / fe,
                a = Math.min(Jr, Math.max(qr, de * t));
            a !== de &&
                (u(a),
                requestAnimationFrame(() => {
                    let t = e - n.getBoundingClientRect().left;
                    n.scrollLeft = Math.max(0, i * a - t);
                }));
        },
        Oe = (e) => {
            d === `pan`
                ? z({ mode: `pan`, startX: e.clientX, startScroll: re.current?.scrollLeft ?? 0 })
                : d === `zoom` && De(e.clientX, e.altKey ? 1 / Yr : Yr);
        },
        ke =
            h && q >= 5
                ? { backgroundImage: `repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px ${q}px)` }
                : {},
        je = {
            backgroundImage: `repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px ${Math.max(4, (me * fe) / 5)}px)`,
        },
        Me = d === `pan` ? `cursor-grab active:cursor-grabbing` : d === `zoom` ? `cursor-zoom-in` : ``,
        Ne = U?.cueId ?? null;
    return (0, j.jsxs)(`section`, {
        className: `flex min-h-0 flex-col border border-line bg-panel ${te ?? ``}`,
        style: ne,
        onContextMenu: (e) => e.preventDefault(),
        children: [
            (0, j.jsxs)(`header`, {
                className: `flex items-center justify-between border-b border-line px-3 py-2`,
                children: [
                    (0, j.jsx)(`h2`, {
                        className: `text-xs font-medium tracking-wide text-muted uppercase`,
                        children: I(`timeline.title`),
                    }),
                    (0, j.jsx)(`span`, { className: `text-xs text-muted`, children: g(K) }),
                ],
            }),
            (0, j.jsxs)(`div`, {
                className: `flex min-h-0 flex-1`,
                children: [
                    (0, j.jsxs)(`div`, {
                        className: `flex w-24 shrink-0 flex-col border-r border-line`,
                        children: [
                            (0, j.jsx)(`div`, { className: `h-6 border-b border-line` }),
                            (0, j.jsx)(`div`, {
                                className: `flex h-14 items-center border-b border-line px-2`,
                                children: (0, j.jsx)(`span`, {
                                    className: `text-[10px] tracking-wide text-muted uppercase`,
                                    children: I(`timeline.track.video`),
                                }),
                            }),
                            be.map((e) =>
                                (0, j.jsxs)(
                                    `div`,
                                    {
                                        'data-speaker-row': e.key,
                                        className: `flex h-20 items-center gap-1 border-b border-line px-2`,
                                        children: [
                                            e.color &&
                                                (0, j.jsx)(`span`, {
                                                    className: `h-2 w-2 shrink-0 rounded-full`,
                                                    style: { backgroundColor: e.color },
                                                }),
                                            (0, j.jsx)(`span`, {
                                                className: `truncate text-[10px] tracking-wide text-muted uppercase`,
                                                title: e.label,
                                                children: e.label,
                                            }),
                                        ],
                                    },
                                    e.key,
                                ),
                            ),
                        ],
                    }),
                    (0, j.jsx)(`div`, {
                        ref: re,
                        className: `relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden ${Me}`,
                        onPointerDown: Oe,
                        onContextMenu: (e) => {
                            (e.preventDefault(), e.stopPropagation(), W({ x: e.clientX, y: e.clientY, cueId: null }));
                        },
                        children: (0, j.jsxs)(`div`, {
                            ref: ie,
                            className: `relative h-full select-none`,
                            style: { width: K * fe },
                            children: [
                                (0, j.jsx)(`div`, {
                                    className: `relative h-6 border-b border-line`,
                                    style: je,
                                    onPointerDown: X,
                                    children: he.map((e) =>
                                        (0, j.jsx)(
                                            `div`,
                                            {
                                                className: `absolute top-0 h-full border-l border-line pl-1 text-[10px] text-muted`,
                                                style: { left: e * fe },
                                                children: g(e),
                                            },
                                            e,
                                        ),
                                    ),
                                }),
                                (0, j.jsxs)(`div`, {
                                    className: `relative h-14 border-b border-line`,
                                    style: ke,
                                    children: [
                                        t.map((e, t) => {
                                            let n = c?.kind === `segment` && c.id === e.id,
                                                r = e.sourceOut - e.sourceIn;
                                            return (0, j.jsxs)(
                                                `div`,
                                                {
                                                    onPointerDown: (t) => Te(t, e),
                                                    title: `${y(i, e.sourceIn)} – ${y(i, e.sourceOut)}`,
                                                    className: `absolute top-1 h-12 overflow-hidden rounded-sm border text-left text-xs leading-10 whitespace-nowrap ${d === `select` ? `cursor-grab active:cursor-grabbing` : ``} ${n ? `border-accent bg-accent/15 text-ink` : `border-line bg-surface text-muted hover:border-accent`}`,
                                                    style: { left: ge[t] * q, width: r * q },
                                                    children: [
                                                        (0, j.jsx)(`span`, {
                                                            className: `pointer-events-none tabular-nums px-2`,
                                                            children: y(i, r),
                                                        }),
                                                        (0, j.jsx)(`div`, {
                                                            onPointerDown: (t) => Y(t, e, `in`),
                                                            className: `absolute inset-y-0 left-0 w-2 cursor-ew-resize hover:bg-accent/40`,
                                                        }),
                                                        (0, j.jsx)(`div`, {
                                                            onPointerDown: (t) => Y(t, e, `out`),
                                                            className: `absolute inset-y-0 right-0 w-2 cursor-ew-resize hover:bg-accent/40`,
                                                        }),
                                                    ],
                                                },
                                                e.id,
                                            );
                                        }),
                                        R?.mode === `reorder` &&
                                            (0, j.jsx)(`div`, {
                                                className: `pointer-events-none absolute inset-y-0 w-0.5 bg-accent`,
                                                style: { left: Pe(R.dropIndex, R.id) * q },
                                            }),
                                    ],
                                }),
                                be.map((e) => {
                                    let t =
                                        ve &&
                                        R?.mode === `cue-move` &&
                                        R.dropRowId === e.speakerId &&
                                        R.dropRowId !== R.originRowId;
                                    return (0, j.jsxs)(
                                        `div`,
                                        {
                                            'data-speaker-track': e.key,
                                            'data-drop-active': t ? `true` : void 0,
                                            title: ve ? I(`timeline.track.dropHint`, { name: e.label }) : void 0,
                                            ref: (t) => {
                                                ve &&
                                                    (t
                                                        ? se.current.set(e.speakerId, t)
                                                        : se.current.delete(e.speakerId));
                                            },
                                            className: `relative h-20 border-b border-line ${t ? `bg-accent/10 ring-1 ring-inset ring-accent` : ``}`,
                                            style: ke,
                                            children: [
                                                (() => {
                                                    let t = ti(
                                                        e.cues.map((e) => ({
                                                            id: e.id,
                                                            startFrame: p(i, e.start),
                                                            endFrame: p(i, e.end),
                                                        })),
                                                    );
                                                    return e.cues.map((n) => {
                                                        let r = B?.id === n.id ? B : null,
                                                            a = r ? r.startFrame : p(i, n.start),
                                                            o = r ? r.endFrame : p(i, n.end),
                                                            s = c?.kind === `cue` && c.id === n.id,
                                                            l = ve && xe(n),
                                                            { lane: u, laneCount: f } = t[n.id] ?? {
                                                                lane: 0,
                                                                laneCount: 1,
                                                            },
                                                            m = ni(u, f);
                                                        return (0, j.jsxs)(
                                                            `button`,
                                                            {
                                                                type: `button`,
                                                                'data-cue-bar': n.id,
                                                                onPointerDown: (e) => Ee(e, n, null),
                                                                onContextMenu: (e) => {
                                                                    (e.preventDefault(),
                                                                        e.stopPropagation(),
                                                                        v({ kind: `cue`, id: n.id }),
                                                                        W({ x: e.clientX, y: e.clientY, cueId: n.id }));
                                                                },
                                                                title: `${E(n.start)} – ${E(n.end)} ${n.text}`,
                                                                className: `absolute overflow-hidden rounded-sm border text-left text-xs whitespace-nowrap ${!r && d === `select` ? `cursor-grab active:cursor-grabbing` : ``} ${s ? `border-accent bg-accent/15 text-ink` : `border-line bg-surface text-muted hover:border-accent`}`,
                                                                style: {
                                                                    left: a * q,
                                                                    width: Math.max(2, (o - a) * q),
                                                                    top: m.top,
                                                                    height: m.height,
                                                                    ...(e.color && !s ? Zr(e.color) : {}),
                                                                },
                                                                children: [
                                                                    (0, j.jsx)(`span`, {
                                                                        className: `pointer-events-none px-2`,
                                                                        children: n.text,
                                                                    }),
                                                                    !oe(F[n.id]) &&
                                                                        (0, j.jsx)(`span`, {
                                                                            'data-cue-override-dot': n.id,
                                                                            title: I(`cues.styled`),
                                                                            className: `absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-accent`,
                                                                        }),
                                                                    l &&
                                                                        (0, j.jsx)(`span`, {
                                                                            'data-speaker-overlap': n.id,
                                                                            title: I(`timeline.speakerOverlap`),
                                                                            className: `absolute top-1 left-1 h-1.5 w-1.5 rounded-full bg-red-500`,
                                                                        }),
                                                                    (0, j.jsx)(ri, {
                                                                        side: `in`,
                                                                        onPointerDown: (e) => Ee(e, n, `in`),
                                                                    }),
                                                                    (0, j.jsx)(ri, {
                                                                        side: `out`,
                                                                        onPointerDown: (e) => Ee(e, n, `out`),
                                                                    }),
                                                                ],
                                                            },
                                                            n.id,
                                                        );
                                                    });
                                                })(),
                                                B &&
                                                    e.cues.some((e) => e.id === B.id) &&
                                                    (0, j.jsxs)(j.Fragment, {
                                                        children: [
                                                            (0, j.jsx)(`div`, {
                                                                className: `pointer-events-none absolute inset-y-0 z-10 w-px bg-accent`,
                                                                style: { left: B.startFrame * q },
                                                            }),
                                                            (0, j.jsx)(`div`, {
                                                                className: `pointer-events-none absolute inset-y-0 z-10 w-px bg-accent`,
                                                                style: { left: B.endFrame * q },
                                                            }),
                                                        ],
                                                    }),
                                            ],
                                        },
                                        e.key,
                                    );
                                }),
                                (0, j.jsx)(`div`, {
                                    className: `absolute inset-y-0 z-10 w-px cursor-ew-resize bg-accent`,
                                    style: { left: s * fe },
                                    onPointerDown: X,
                                }),
                            ],
                        }),
                    }),
                ],
            }),
            (0, j.jsxs)(`footer`, {
                className: `flex items-center gap-3 border-t border-line px-3 py-1.5`,
                children: [
                    (0, j.jsx)(`span`, { className: `text-lg font-medium tabular-nums text-ink`, children: y(i, pe) }),
                    (0, j.jsxs)(`div`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                            (0, j.jsxs)(`label`, {
                                className: `flex items-center gap-1 text-[10px] text-muted`,
                                children: [
                                    I(`timeline.zoom`),
                                    (0, j.jsx)(`input`, {
                                        type: `range`,
                                        min: qr,
                                        max: Jr,
                                        step: 1,
                                        value: Math.min(Jr, Math.max(qr, de)),
                                        onChange: (e) => u(Number(e.target.value)),
                                        'aria-label': I(`timeline.zoom`),
                                        className: `w-24`,
                                    }),
                                ],
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                'aria-pressed': f,
                                onClick: () => m(!f),
                                className: D(f),
                                children: I(`timeline.snap`),
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                'aria-pressed': h,
                                onClick: () => _(!h),
                                className: D(h),
                                children: I(`timeline.frameGrid`),
                            }),
                        ],
                    }),
                    (0, j.jsx)(`span`, { className: `ml-auto text-xs tabular-nums text-muted`, children: g(K) }),
                ],
            }),
            H &&
                B &&
                (0, j.jsxs)(`div`, {
                    className: `pointer-events-none fixed z-50 rounded-md border border-line bg-panel px-2 py-1 text-[11px] font-medium tabular-nums text-ink shadow-lg`,
                    style: { left: H.x + 14, top: H.y + 18 },
                    children: [
                        y(i, B.startFrame),
                        ` – `,
                        y(i, B.endFrame),
                        ` ·`,
                        ` `,
                        B.startFrame,
                        `–`,
                        B.endFrame,
                        ` f`,
                    ],
                }),
            U &&
                (Ne === null
                    ? (0, j.jsx)(Ae, {
                          x: U.x,
                          y: U.y,
                          label: I(`cues.menu.label`),
                          onClose: () => W(null),
                          items: [{ label: I(`cues.menu.insertAtPlayhead`), onSelect: M }],
                      })
                    : (0, j.jsx)(Ae, {
                          x: U.x,
                          y: U.y,
                          label: I(`cues.menu.label`),
                          onClose: () => W(null),
                          items: [
                              { label: I(`cues.menu.insertBefore`), onSelect: () => k(`before`, Ne) },
                              { label: I(`cues.menu.insertAfter`), onSelect: () => k(`after`, Ne) },
                              { label: I(`cues.menu.duplicate`), separatorBefore: !0, onSelect: () => N(Ne) },
                              { label: I(`cues.menu.delete`), danger: !0, onSelect: () => P(Ne) },
                          ],
                      })),
        ],
    });
    function Pe(e, n) {
        let r = 0,
            i = 0;
        for (let a of t)
            if (a.id !== n) {
                if (i >= e) break;
                ((r += a.sourceOut - a.sourceIn), i++);
            }
        return r;
    }
}
function Zr(e) {
    return { borderColor: e, backgroundColor: `${e}26` };
}
var Qr = 8,
    $r = 56,
    ei = 2;
function ti(e) {
    let t = dt(e),
        n = e.length ? Math.max(...Object.values(t)) + 1 : 1,
        r = {};
    for (let i of e) r[i.id] = { lane: t[i.id], laneCount: n };
    return r;
}
function ni(e, t) {
    let n = Math.max(10, ($r - ei * (t - 1)) / t);
    return { top: Qr + e * (n + ei), height: n };
}
function ri({ side: e, onPointerDown: t }) {
    return (0, j.jsx)(`div`, {
        onPointerDown: t,
        className: `absolute inset-y-0 flex w-3 cursor-ew-resize touch-none items-center justify-center hover:bg-accent/40 ${e === `in` ? `left-0` : `right-0`}`,
        children: (0, j.jsx)(`span`, { className: `pointer-events-none h-5 w-0.5 rounded-full bg-accent/60` }),
    });
}
function ii({ cue: e, fps: t, playheadFrame: n, onSetTiming: r, className: i, style: o }) {
    let s = a();
    return (0, j.jsxs)(`section`, {
        className: `flex flex-col border border-line bg-panel ${i ?? ``}`,
        style: o,
        children: [
            (0, j.jsxs)(`header`, {
                className: `flex items-center justify-between border-b border-line px-3 py-2`,
                children: [
                    (0, j.jsx)(`h2`, {
                        className: `text-xs font-medium tracking-wide text-muted uppercase`,
                        children: s(`inspector.title`),
                    }),
                    e &&
                        (0, j.jsxs)(`span`, {
                            className: `text-xs tabular-nums text-muted`,
                            children: [x(xe(e), b()), ` f · `, y(t, xe(e))],
                        }),
                ],
            }),
            e
                ? (0, j.jsxs)(`div`, {
                      className: `flex flex-col gap-2 px-3 py-2`,
                      children: [
                          (0, j.jsx)(ai, {
                              label: s(`inspector.in`),
                              value: e.startFrame,
                              max: e.endFrame - 1,
                              timecode: y(t, e.startFrame),
                              onCommit: (t) => r(e.id, t, e.endFrame),
                          }),
                          (0, j.jsx)(ai, {
                              label: s(`inspector.out`),
                              value: e.endFrame,
                              min: e.startFrame + 1,
                              timecode: y(t, e.endFrame),
                              onCommit: (t) => r(e.id, e.startFrame, t),
                          }),
                          (0, j.jsxs)(`div`, {
                              className: `flex gap-1`,
                              children: [
                                  (0, j.jsx)(`button`, {
                                      type: `button`,
                                      disabled: n >= e.endFrame,
                                      onClick: () => r(e.id, n, e.endFrame),
                                      className: O,
                                      children: s(`inspector.setIn`),
                                  }),
                                  (0, j.jsx)(`button`, {
                                      type: `button`,
                                      disabled: n <= e.startFrame,
                                      onClick: () => r(e.id, e.startFrame, n),
                                      className: O,
                                      children: s(`inspector.setOut`),
                                  }),
                              ],
                          }),
                      ],
                  })
                : (0, j.jsx)(`p`, { className: `px-3 py-2 text-xs text-muted`, children: s(`inspector.noSelection`) }),
        ],
    });
}
function ai({ label: e, value: t, min: n = 0, max: r = 2 ** 53 - 1, timecode: i, onCommit: o }) {
    let s = a(),
        [c, l] = (0, A.useState)(String(t));
    (0, A.useEffect)(() => l(String(t)), [t]);
    let u = (e) => {
        let i = Math.min(r, Math.max(n, e));
        (i !== t && o(i), l(String(i)));
    };
    return (0, j.jsxs)(`div`, {
        className: `flex items-center gap-1`,
        children: [
            (0, j.jsx)(`span`, { className: `w-8 shrink-0 text-xs text-muted`, children: e }),
            (0, j.jsx)(`input`, {
                type: `number`,
                step: 1,
                min: n,
                max: r === 2 ** 53 - 1 ? void 0 : r,
                value: c,
                onChange: (e) => l(e.target.value),
                onKeyDown: (e) => {
                    e.key === `Enter` && (e.preventDefault(), u(Number(c)));
                },
                onBlur: () => u(Number(c)),
                'aria-label': e,
                className: `w-16 rounded-sm border border-line bg-surface px-2 py-1 text-xs tabular-nums text-ink`,
            }),
            [-10, -1, 1, 10].map((e) =>
                (0, j.jsx)(
                    `button`,
                    {
                        type: `button`,
                        'aria-label': s(`inspector.nudge`, { delta: e }),
                        onClick: () => u(t + e),
                        className: `rounded-sm border border-line px-1 text-xs tabular-nums text-muted hover:text-ink`,
                        children: e > 0 ? `+${e}` : e,
                    },
                    e,
                ),
            ),
            (0, j.jsx)(`span`, { className: `ml-auto text-xs tabular-nums text-muted`, children: i }),
        ],
    });
}
var oi = [
        { model: `small`, hintKey: `transcribe.model.small.hint` },
        { model: `base`, hintKey: `transcribe.model.base.hint` },
        { model: `large-v3`, hintKey: `transcribe.model.large-v3.hint` },
    ],
    si = [
        { language: `auto`, labelKey: `transcribe.language.auto` },
        { language: `id`, labelKey: `transcribe.language.id` },
        { language: `en`, labelKey: `transcribe.language.en` },
    ];
function ci() {
    return { vadEnabled: !0, vadThreshold: 0.5, noSpeechThreshold: 0.6, denoise: !1 };
}
function li(e) {
    return Math.min(1, Math.max(0, e));
}
function ui(e) {
    let t = ci();
    return (
        e.vadEnabled !== t.vadEnabled ||
        e.vadThreshold !== t.vadThreshold ||
        e.noSpeechThreshold !== t.noSpeechThreshold ||
        e.denoise !== t.denoise
    );
}
function di(e, t, n) {
    return { model: e, language: t, ...n };
}
function fi(e) {
    return si.find((t) => t.language === e)?.labelKey ?? `transcribe.language.auto`;
}
function pi(e) {
    switch (e.state) {
        case `queued`:
            return `queued`;
        case `running`:
            return `running`;
        case `done`:
            return `review`;
        case `error`:
            return mi(e.error) ? `missing-model` : `failed`;
    }
}
function mi(e) {
    return e !== void 0 && e.includes(`is not downloaded`);
}
function hi(e, t) {
    return e === `auto` && t === `done`;
}
function gi(e) {
    return e ? pi(e) : `pick`;
}
function _i(e, t) {
    return t && e === `pick`;
}
function vi(e) {
    return e !== null && !ir(rr(e));
}
function yi(e) {
    return `cargo run -- model:download ${e}`;
}
function bi(e) {
    switch (e?.state) {
        case `downloading`:
            return `downloading`;
        case `installed`:
            return `done`;
        case `error`:
            return `error`;
        default:
            return `idle`;
    }
}
function xi(e, t, n) {
    return e === `done` && t === n;
}
function Si(e) {
    return e === `error`;
}
function Ci(e) {
    return !e || e.bytesTotal <= 0 ? 0 : Math.min(100, Math.round((e.bytesDownloaded / e.bytesTotal) * 100));
}
function wi(e) {
    let t = Math.max(0, e) / 1e6;
    return t >= 1e3 ? `${(t / 1e3).toFixed(1)} GB` : `${t.toFixed(1)} MB`;
}
function Ti(e) {
    return `${wi(e)}/s`;
}
function Ei(e) {
    switch (e) {
        case `queued`:
        case `pick`:
        case `starting`:
            return `transcribe.stage.queued`;
        case `running`:
            return `transcribe.stage.running`;
        case `review`:
            return `transcribe.stage.done`;
        case `detecting`:
            return `transcribe.phase.detectingSpeakers`;
        case `failed`:
        case `missing-model`:
            return `transcribe.stage.error`;
    }
}
function Di(e, t) {
    switch (e?.phase) {
        case `extracting`:
            return `transcribe.phase.extracting`;
        case `transcribing`:
            return `transcribe.phase.transcribing`;
        case `parsing`:
            return `transcribe.phase.parsing`;
        default:
            return Ei(t);
    }
}
var Oi = 6e4;
function ki(e, t) {
    return t - e >= Oi;
}
function Ai(e, t) {
    let n = e.slice(-5);
    if (n.length < 2 || t >= 100) return null;
    let r = n[0],
        i = n[n.length - 1],
        a = (i.at - r.at) / 1e3,
        o = (i.progress - r.progress) / a;
    return a <= 0 || o <= 0 ? null : Math.round((100 - t) / o);
}
var ji = 1.5;
function Mi(e, t) {
    return e == null ? null : Math.max(0, (t - e) / 1e3);
}
function Ni(e, t) {
    if (t <= 0) return 0;
    let n = (e / (t * ji)) * 100;
    return Math.min(99, Math.max(0, Math.round(n)));
}
function Pi(e, t) {
    return t <= 0 ? null : Math.max(0, Math.round(t * ji - e));
}
function Fi(e, t, n, r) {
    if (!e || (e.state !== `queued` && e.state !== `running`)) return null;
    if (e.phase === `transcribing` && !ki(n, r))
        return { percent: e.progress, estimated: !1, etaSeconds: Ai(t, e.progress) };
    let i = Mi(e.startedAtMs, r);
    return i !== null && e.audioDurationSecs
        ? { percent: Ni(i, e.audioDurationSecs), estimated: !0, etaSeconds: Pi(i, e.audioDurationSecs) }
        : { percent: e.progress, estimated: !1, etaSeconds: Ai(t, e.progress) };
}
function Ii(e) {
    return e != null && e > 0 ? Li(e) : null;
}
function Li(e) {
    let t = Math.max(0, Math.round(e)),
        n = Math.floor(t / 60);
    return n >= 60
        ? `${Math.floor(n / 60)}h ${n % 60}m`
        : n > 0
          ? `${n}m ${String(t % 60).padStart(2, `0`)}s`
          : `${t % 60}s`;
}
function Ri(e) {
    return e.cues.map((e) => ({ ...e, included: !0 }));
}
function zi(e, t) {
    let n = new Map(t.map((e) => [e.id, e]));
    return {
        ...e,
        cues: e.cues
            .filter((e) => n.get(e.id)?.included ?? !1)
            .map((e) => ({ ...e, text: n.get(e.id)?.text ?? e.text })),
    };
}
async function Bi(e) {
    let t = await fetch(`/api/projects/${e}/subtitle`);
    if (!t.ok) throw Error(`subtitle load failed: ${t.status}`);
    return ce(await t.json());
}
async function Vi(e, t) {
    let n = await fetch(`/api/projects/${e}/subtitle`, {
        method: `PUT`,
        headers: { 'Content-Type': `application/json` },
        body: JSON.stringify(le(t)),
        keepalive: !0,
    });
    if (!n.ok) throw Error(`subtitle save failed: ${n.status} ${await n.text()}`);
}
function Hi(e, t) {
    let n = (0, A.useRef)(e);
    ((n.current = e),
        (0, A.useEffect)(() => {
            if (t === null) return;
            let e = window.setInterval(() => n.current(), t);
            return () => window.clearInterval(e);
        }, [t]));
}
var Ui = 1e3,
    Wi = `subyourvid.downloadIntent`;
function Gi({ projectId: e, onClose: t, onAccept: n, speakerMode: r, diarizeStatus: i }) {
    let o = a(),
        [s, c] = (0, A.useState)(`small`),
        [l, u] = (0, A.useState)(`auto`),
        [d, f] = (0, A.useState)(ci),
        [p, m] = (0, A.useState)(`pick`),
        [h, g] = (0, A.useState)(null),
        [_, v] = (0, A.useState)(null),
        [b, x] = (0, A.useState)([]),
        [S, C] = (0, A.useState)(!1),
        [ee, w] = (0, A.useState)(!1),
        [T, E] = (0, A.useState)([]),
        [D, k] = (0, A.useState)([]),
        [M, N] = (0, A.useState)(() => (typeof window > `u` ? null : window.sessionStorage.getItem(Wi))),
        P = (0, A.useRef)({ progress: -1, at: Date.now() }),
        F = (0, A.useRef)(!1),
        te = async (t) => {
            (m(`starting`), g(null));
            try {
                let n = await fetch(`/api/projects/${e}/transcribe`, {
                    method: `POST`,
                    headers: { 'Content-Type': `application/json` },
                    body: JSON.stringify(di(t ?? s, l, d)),
                });
                if (!n.ok) throw Error(`transcribe start failed: ${n.status}`);
                m(`queued`);
            } catch {
                m(`failed`);
            }
        },
        ne = async () => {
            try {
                let e = await fetch(`/api/models`);
                if (!e.ok) return;
                let t = await e.json();
                k(t);
            } catch {}
        },
        I = (e) => {
            (window.sessionStorage.setItem(Wi, e),
                N(e),
                (async () => {
                    try {
                        let t = await fetch(`/api/models/${e}/download`, { method: `POST` });
                        if (!t.ok) throw Error(`download failed: ${t.status}`);
                        await ne();
                    } catch {
                        k((t) =>
                            t.map((t) =>
                                t.name === e
                                    ? {
                                          ...t,
                                          downloading: !1,
                                          progress: {
                                              state: `error`,
                                              bytesDownloaded: 0,
                                              bytesTotal: 0,
                                              bytesPerSecond: 0,
                                              error: `request failed`,
                                          },
                                      }
                                    : t,
                            ),
                        );
                    }
                })());
        },
        re = (e) => {
            (window.sessionStorage.removeItem(Wi),
                M === e && N(null),
                (async () => {
                    try {
                        await fetch(`/api/models/${e}/download`, { method: `DELETE` });
                    } finally {
                        await ne();
                    }
                })());
        };
    ((0, A.useEffect)(() => {
        let t = !1;
        return (
            (async () => {
                try {
                    let n = await fetch(`/api/projects/${e}/transcribe`);
                    if (n.ok) {
                        let e = await n.json();
                        if (t) return;
                        (g(e), m(gi(e)));
                    }
                } catch {
                } finally {
                    t || w(!0);
                }
            })(),
            () => {
                t = !0;
            }
        );
    }, [e]),
        (0, A.useEffect)(() => {
            ne();
        }, []),
        Hi(() => void ne(), D.some((e) => e.downloading || bi(e.progress) === `downloading`) || M !== null ? Ui : null),
        (0, A.useEffect)(() => {
            let e = M;
            if (e === null) return;
            let t = D.find((t) => t.name === e);
            if (!t) return;
            let n = t.progress?.state;
            t.installed || xi(bi(t.progress), e, t.name)
                ? (window.sessionStorage.removeItem(Wi), N(null), te(e))
                : (n === `error` || n === `cancelled`) && (window.sessionStorage.removeItem(Wi), N(null));
        }, [D, M]),
        (0, A.useEffect)(() => {
            if (p !== `review` || _) return;
            let t = !1;
            return (
                Bi(e).then(
                    (e) => {
                        t || (v(e), x(Ri(e)));
                    },
                    () => {
                        t || m(`failed`);
                    },
                ),
                () => {
                    t = !0;
                }
            );
        }, [p, _, e]),
        (0, A.useEffect)(() => {
            if (p !== `queued` && p !== `running`) return;
            let t = !1,
                n = async () => {
                    if (!F.current) {
                        F.current = !0;
                        try {
                            let n = await fetch(`/api/projects/${e}/transcribe`);
                            if (n.status === 404) return;
                            if (!n.ok) throw Error(`transcribe status failed: ${n.status}`);
                            let r = await n.json();
                            if (t) return;
                            (g(r), m(pi(r)));
                        } catch {
                            t || m(`failed`);
                        } finally {
                            F.current = !1;
                        }
                    }
                };
            n();
            let r = window.setInterval(n, Ui);
            return () => {
                ((t = !0), window.clearInterval(r));
            };
        }, [p, e]),
        (0, A.useEffect)(() => {
            if (!h || (h.state !== `queued` && h.state !== `running`)) return;
            let e = Date.now();
            (h.progress !== P.current.progress && (P.current = { progress: h.progress, at: e }),
                E((t) => [...t.slice(-9), { at: e, progress: h.progress }]));
        }, [h]));
    let ie = (e, t) => x((n) => n.map((n) => (n.id === e ? { ...n, ...t } : n))),
        L = async () => {
            if (!_) return;
            let i = zi(_, b);
            C(!1);
            let a = hi(r, h?.state);
            try {
                (await Vi(e, i), n(i, a), a ? m(`detecting`) : t());
            } catch {
                C(!0);
            }
        };
    (0, A.useEffect)(() => {
        p === `detecting` && vi(i) && t();
    }, [p, i]);
    let R = () => {
            (m(`pick`), g(null), v(null), x([]), E([]), (P.current = { progress: -1, at: Date.now() }));
        },
        z = () => {
            let e = D.find((e) => e.name === s);
            e && !e.installed ? I(s) : te();
        },
        B = b.filter((e) => e.included).length,
        V = h?.model ?? s,
        H = p === `starting` || p === `queued` || p === `running`,
        ae = Date.now(),
        oe = H && h?.phase === `transcribing` && ki(P.current.at, ae),
        U = H ? Fi(h, T, P.current.at, ae) : null,
        W = Ii(h?.audioDurationSecs);
    return (0, j.jsx)(`div`, {
        className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
        children: (0, j.jsxs)(`div`, {
            role: `dialog`,
            'aria-label': o(`transcribe.title`),
            className: `flex max-h-full w-full max-w-lg flex-col rounded-md border border-line bg-panel p-6 text-ink shadow-lg`,
            children: [
                (0, j.jsxs)(`div`, {
                    className: `flex items-center justify-between`,
                    children: [
                        (0, j.jsx)(`h2`, { className: `text-sm font-medium`, children: o(`transcribe.title`) }),
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            onClick: t,
                            className: O,
                            children: o(`transcribe.close`),
                        }),
                    ],
                }),
                (p === `pick` || p === `starting`) &&
                    (0, j.jsxs)(j.Fragment, {
                        children: [
                            (0, j.jsxs)(`fieldset`, {
                                className: `mt-4 space-y-2`,
                                children: [
                                    (0, j.jsx)(`legend`, {
                                        className: `text-xs font-medium text-muted`,
                                        children: o(`transcribe.modelLabel`),
                                    }),
                                    oi.map((e) => {
                                        let t = D.find((t) => t.name === e.model),
                                            n = bi(t?.progress),
                                            r = t?.progress ?? null,
                                            i = t?.installed || n === `done`,
                                            a = Ci(r);
                                        return (0, j.jsxs)(
                                            `div`,
                                            {
                                                className: `space-y-1`,
                                                children: [
                                                    (0, j.jsxs)(`label`, {
                                                        className: `flex cursor-pointer items-start gap-2 rounded-sm border border-line px-3 py-2 hover:border-accent`,
                                                        children: [
                                                            (0, j.jsx)(`input`, {
                                                                type: `radio`,
                                                                name: `whisper-model`,
                                                                value: e.model,
                                                                checked: s === e.model,
                                                                onChange: () => c(e.model),
                                                                className: `mt-0.5`,
                                                            }),
                                                            (0, j.jsxs)(`span`, {
                                                                className: `min-w-0 flex-1`,
                                                                children: [
                                                                    (0, j.jsxs)(`span`, {
                                                                        className: `block text-sm`,
                                                                        children: [`whisper `, e.model],
                                                                    }),
                                                                    (0, j.jsx)(`span`, {
                                                                        className: `block text-[10px] text-muted`,
                                                                        children: o(e.hintKey),
                                                                    }),
                                                                ],
                                                            }),
                                                            i
                                                                ? (0, j.jsx)(`span`, {
                                                                      className: `rounded-sm border border-accent px-1.5 py-0.5 text-[10px] text-accent`,
                                                                      children: o(`transcribe.model.installed`),
                                                                  })
                                                                : n === `downloading`
                                                                  ? null
                                                                  : (0, j.jsx)(`button`, {
                                                                        type: `button`,
                                                                        onClick: () => {
                                                                            (c(e.model), I(e.model));
                                                                        },
                                                                        className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                                        children: o(`transcribe.model.download`),
                                                                    }),
                                                        ],
                                                    }),
                                                    n === `downloading` &&
                                                        r &&
                                                        (0, j.jsxs)(`div`, {
                                                            className: `space-y-1 pl-6`,
                                                            children: [
                                                                (0, j.jsxs)(`div`, {
                                                                    className: `flex items-center gap-2 text-xs text-muted`,
                                                                    children: [
                                                                        (0, j.jsx)(`span`, {
                                                                            children: o(`transcribe.progress`, {
                                                                                percent: a,
                                                                            }),
                                                                        }),
                                                                        (0, j.jsx)(`span`, {
                                                                            className: `font-mono`,
                                                                            children: o(
                                                                                `transcribe.model.downloadedOf`,
                                                                                {
                                                                                    downloaded: wi(r.bytesDownloaded),
                                                                                    total: wi(r.bytesTotal),
                                                                                },
                                                                            ),
                                                                        }),
                                                                        (0, j.jsx)(`span`, {
                                                                            children: Ti(r.bytesPerSecond),
                                                                        }),
                                                                        r.etaSeconds != null &&
                                                                            (0, j.jsx)(`span`, {
                                                                                children: o(`transcribe.eta`, {
                                                                                    time: Li(r.etaSeconds),
                                                                                }),
                                                                            }),
                                                                        (0, j.jsx)(`button`, {
                                                                            type: `button`,
                                                                            onClick: () => re(e.model),
                                                                            className: `ml-auto inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 px-2 py-1.5 text-muted hover:bg-surface hover:text-ink`,
                                                                            children: o(
                                                                                `transcribe.model.cancelDownload`,
                                                                            ),
                                                                        }),
                                                                    ],
                                                                }),
                                                                (0, j.jsx)(`div`, {
                                                                    role: `progressbar`,
                                                                    'aria-label': o(`transcribe.model.downloading`),
                                                                    'aria-valuemin': 0,
                                                                    'aria-valuemax': 100,
                                                                    'aria-valuenow': a,
                                                                    className: `h-1 w-full overflow-hidden rounded-full border border-line bg-surface`,
                                                                    children: (0, j.jsx)(`div`, {
                                                                        className: `h-full bg-accent transition-all duration-500`,
                                                                        style: { width: `${a}%` },
                                                                    }),
                                                                }),
                                                            ],
                                                        }),
                                                    n === `error` &&
                                                        (0, j.jsxs)(`div`, {
                                                            className: `space-y-1 pl-6`,
                                                            children: [
                                                                (0, j.jsxs)(`p`, {
                                                                    className: `text-xs text-accent`,
                                                                    children: [
                                                                        o(`transcribe.model.downloadFailed`),
                                                                        r?.error ? ` — ${r.error}` : ``,
                                                                    ],
                                                                }),
                                                                (0, j.jsxs)(`div`, {
                                                                    className: `flex items-center gap-2`,
                                                                    children: [
                                                                        Si(n) &&
                                                                            (0, j.jsx)(`button`, {
                                                                                type: `button`,
                                                                                onClick: () => I(e.model),
                                                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                                                children: o(`transcribe.retry`),
                                                                            }),
                                                                        (0, j.jsxs)(`details`, {
                                                                            className: `text-[10px] text-muted`,
                                                                            children: [
                                                                                (0, j.jsx)(`summary`, {
                                                                                    children: o(
                                                                                        `transcribe.model.terminalFallback`,
                                                                                    ),
                                                                                }),
                                                                                (0, j.jsx)(`code`, {
                                                                                    className: `mt-1 block rounded-sm border border-line bg-surface px-2 py-1`,
                                                                                    children: yi(e.model),
                                                                                }),
                                                                            ],
                                                                        }),
                                                                    ],
                                                                }),
                                                            ],
                                                        }),
                                                ],
                                            },
                                            e.model,
                                        );
                                    }),
                                ],
                            }),
                            (0, j.jsxs)(`fieldset`, {
                                className: `mt-3`,
                                children: [
                                    (0, j.jsx)(`legend`, {
                                        className: `text-xs font-medium text-muted`,
                                        children: o(`transcribe.languageLabel`),
                                    }),
                                    (0, j.jsx)(`div`, {
                                        className: `mt-2 flex`,
                                        children: si.map((e, t) =>
                                            (0, j.jsxs)(
                                                `label`,
                                                {
                                                    className: [
                                                        `cursor-pointer border border-line px-3 py-1.5 text-xs hover:border-accent`,
                                                        t > 0 && `-ml-px`,
                                                        l === e.language
                                                            ? `relative z-10 border-accent bg-accent/10 text-accent`
                                                            : `text-muted`,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(` `),
                                                    children: [
                                                        (0, j.jsx)(`input`, {
                                                            type: `radio`,
                                                            name: `whisper-language`,
                                                            value: e.language,
                                                            checked: l === e.language,
                                                            onChange: () => u(e.language),
                                                            className: `sr-only`,
                                                        }),
                                                        o(e.labelKey),
                                                    ],
                                                },
                                                e.language,
                                            ),
                                        ),
                                    }),
                                ],
                            }),
                            (0, j.jsxs)(`details`, {
                                className: `mt-3 rounded-sm border border-line px-3 py-2`,
                                children: [
                                    (0, j.jsxs)(`summary`, {
                                        className: `cursor-pointer text-xs font-medium text-muted`,
                                        children: [
                                            o(`transcribe.advanced`),
                                            ui(d) &&
                                                (0, j.jsx)(`span`, {
                                                    className: `ml-2 rounded-sm border border-accent px-1.5 py-0.5 text-[10px] text-accent`,
                                                    children: o(`transcribe.advanced.custom`),
                                                }),
                                        ],
                                    }),
                                    (0, j.jsxs)(`div`, {
                                        className: `mt-3 space-y-3`,
                                        children: [
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-start gap-2`,
                                                children: [
                                                    (0, j.jsx)(`input`, {
                                                        type: `checkbox`,
                                                        checked: d.vadEnabled,
                                                        onChange: (e) => f({ ...d, vadEnabled: e.target.checked }),
                                                    }),
                                                    (0, j.jsxs)(`span`, {
                                                        children: [
                                                            (0, j.jsx)(`span`, {
                                                                className: `block text-xs`,
                                                                children: o(`transcribe.noise.vad`),
                                                            }),
                                                            (0, j.jsx)(`span`, {
                                                                className: `block text-[10px] text-muted`,
                                                                title: o(`transcribe.noise.vadHint`),
                                                                children: o(`transcribe.noise.vadHint`),
                                                            }),
                                                        ],
                                                    }),
                                                ],
                                            }),
                                            (0, j.jsxs)(`label`, {
                                                className: `block ${d.vadEnabled ? `` : `opacity-50`}`,
                                                children: [
                                                    (0, j.jsxs)(`span`, {
                                                        className: `flex items-baseline justify-between text-xs`,
                                                        children: [
                                                            (0, j.jsx)(`span`, {
                                                                children: o(`transcribe.noise.vadThreshold`),
                                                            }),
                                                            (0, j.jsx)(`span`, {
                                                                className: `font-mono text-[10px] text-muted`,
                                                                children: d.vadThreshold.toFixed(2),
                                                            }),
                                                        ],
                                                    }),
                                                    (0, j.jsx)(`input`, {
                                                        type: `range`,
                                                        min: 0,
                                                        max: 1,
                                                        step: 0.05,
                                                        value: d.vadThreshold,
                                                        disabled: !d.vadEnabled,
                                                        onChange: (e) =>
                                                            f({ ...d, vadThreshold: li(Number(e.target.value)) }),
                                                        'aria-label': o(`transcribe.noise.vadThreshold`),
                                                        title: o(`transcribe.noise.vadThresholdHint`),
                                                        className: `mt-1 w-full accent-accent`,
                                                    }),
                                                    (0, j.jsx)(`span`, {
                                                        className: `block text-[10px] text-muted`,
                                                        children: o(`transcribe.noise.vadThresholdHint`),
                                                    }),
                                                ],
                                            }),
                                            (0, j.jsxs)(`label`, {
                                                className: `block`,
                                                children: [
                                                    (0, j.jsxs)(`span`, {
                                                        className: `flex items-baseline justify-between text-xs`,
                                                        children: [
                                                            (0, j.jsx)(`span`, {
                                                                children: o(`transcribe.noise.noSpeechThreshold`),
                                                            }),
                                                            (0, j.jsx)(`span`, {
                                                                className: `font-mono text-[10px] text-muted`,
                                                                children: d.noSpeechThreshold.toFixed(2),
                                                            }),
                                                        ],
                                                    }),
                                                    (0, j.jsx)(`input`, {
                                                        type: `range`,
                                                        min: 0,
                                                        max: 1,
                                                        step: 0.05,
                                                        value: d.noSpeechThreshold,
                                                        onChange: (e) =>
                                                            f({ ...d, noSpeechThreshold: li(Number(e.target.value)) }),
                                                        'aria-label': o(`transcribe.noise.noSpeechThreshold`),
                                                        title: o(`transcribe.noise.noSpeechThresholdHint`),
                                                        className: `mt-1 w-full accent-accent`,
                                                    }),
                                                    (0, j.jsx)(`span`, {
                                                        className: `block text-[10px] text-muted`,
                                                        children: o(`transcribe.noise.noSpeechThresholdHint`),
                                                    }),
                                                ],
                                            }),
                                            (0, j.jsxs)(`label`, {
                                                className: `flex items-start gap-2`,
                                                children: [
                                                    (0, j.jsx)(`input`, {
                                                        type: `checkbox`,
                                                        checked: d.denoise,
                                                        onChange: (e) => f({ ...d, denoise: e.target.checked }),
                                                    }),
                                                    (0, j.jsxs)(`span`, {
                                                        children: [
                                                            (0, j.jsx)(`span`, {
                                                                className: `block text-xs`,
                                                                children: o(`transcribe.noise.denoise`),
                                                            }),
                                                            (0, j.jsx)(`span`, {
                                                                className: `block text-[10px] text-muted`,
                                                                title: o(`transcribe.noise.denoiseHint`),
                                                                children: o(`transcribe.noise.denoiseHint`),
                                                            }),
                                                        ],
                                                    }),
                                                ],
                                            }),
                                        ],
                                    }),
                                ],
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                onClick: z,
                                disabled: !_i(p, ee),
                                className: `mt-4 self-start inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                children: o(`transcribe.start`),
                            }),
                        ],
                    }),
                H &&
                    (0, j.jsxs)(`div`, {
                        className: `mt-4 space-y-2`,
                        children: [
                            (0, j.jsxs)(`div`, {
                                className: `flex items-center gap-2`,
                                children: [
                                    (0, j.jsx)(`span`, {
                                        className: `h-3 w-3 animate-spin rounded-full border border-muted border-t-accent`,
                                        'aria-hidden': !0,
                                    }),
                                    (0, j.jsxs)(`span`, {
                                        className: `text-xs text-muted`,
                                        children: [
                                            o(Di(h, p)),
                                            U
                                                ? ` ${o(U.estimated ? `transcribe.progress.estimate` : `transcribe.progress`, { percent: U.percent })}`
                                                : ``,
                                        ],
                                    }),
                                    U?.etaSeconds != null &&
                                        (0, j.jsx)(`span`, {
                                            className: `ml-auto text-xs text-muted`,
                                            children: o(U.estimated ? `transcribe.eta.estimate` : `transcribe.eta`, {
                                                time: Li(U.etaSeconds),
                                            }),
                                        }),
                                ],
                            }),
                            W &&
                                (0, j.jsx)(`p`, {
                                    className: `text-[10px] text-muted`,
                                    children: o(`transcribe.audioDuration`, { duration: W }),
                                }),
                            (0, j.jsx)(`div`, {
                                role: `progressbar`,
                                'aria-label': o(`transcribe.title`),
                                'aria-valuemin': 0,
                                'aria-valuemax': 100,
                                'aria-valuenow': U?.percent ?? 0,
                                className: `h-1 w-full overflow-hidden rounded-full border border-line bg-surface`,
                                children: (0, j.jsx)(`div`, {
                                    className: `h-full bg-accent transition-all duration-500`,
                                    style: { width: `${U?.percent ?? 0}%` },
                                }),
                            }),
                            oe &&
                                (0, j.jsx)(`p`, {
                                    className: `text-[10px] text-muted`,
                                    children: o(`transcribe.frozenNotice`),
                                }),
                        ],
                    }),
                p === `detecting` &&
                    (0, j.jsxs)(`div`, {
                        className: `mt-4 space-y-2`,
                        'data-transcribe-detecting': !0,
                        children: [
                            (0, j.jsxs)(`div`, {
                                className: `flex items-center gap-2`,
                                children: [
                                    (0, j.jsx)(`span`, {
                                        className: `h-3 w-3 animate-spin rounded-full border border-muted border-t-accent`,
                                        'aria-hidden': !0,
                                    }),
                                    (0, j.jsx)(`span`, {
                                        className: `text-xs text-muted`,
                                        children: o(`transcribe.phase.detectingSpeakers`),
                                    }),
                                ],
                            }),
                            (0, j.jsx)(`div`, {
                                role: `progressbar`,
                                'aria-label': o(`transcribe.phase.detectingSpeakers`),
                                'aria-valuemin': 0,
                                'aria-valuemax': 100,
                                'aria-valuenow': i?.progress ?? 0,
                                className: `h-1 w-full overflow-hidden rounded-full border border-line bg-surface`,
                                children: (0, j.jsx)(`div`, {
                                    className: `h-full bg-accent transition-all duration-500`,
                                    style: { width: `${i?.progress ?? 0}%` },
                                }),
                            }),
                        ],
                    }),
                p === `review` &&
                    _ &&
                    (0, j.jsxs)(j.Fragment, {
                        children: [
                            (0, j.jsx)(`h3`, {
                                className: `mt-3 text-xs font-medium`,
                                children: o(`transcribe.reviewTitle`),
                            }),
                            (0, j.jsx)(`p`, {
                                className: `mt-1 text-xs text-muted`,
                                children: o(`transcribe.reviewHint`),
                            }),
                            (0, j.jsxs)(`p`, {
                                className: `mt-1 text-xs text-muted`,
                                children: [o(`transcribe.languageLabel`), `: `, o(fi(h?.language ?? l))],
                            }),
                            (0, j.jsx)(`ul`, {
                                className: `mt-2 min-h-0 grow overflow-y-auto border-y border-line`,
                                children: b.map((e, t) =>
                                    (0, j.jsxs)(
                                        `li`,
                                        {
                                            className: `flex items-center gap-2 border-b border-line py-1.5 last:border-b-0`,
                                            children: [
                                                (0, j.jsx)(`input`, {
                                                    type: `checkbox`,
                                                    checked: e.included,
                                                    onChange: (t) => ie(e.id, { included: t.target.checked }),
                                                    'aria-label': o(`transcribe.include`, { index: t + 1 }),
                                                }),
                                                (0, j.jsxs)(`span`, {
                                                    className: `w-24 shrink-0 font-mono text-[10px] text-muted`,
                                                    children: [y(_.fps, e.startFrame), `–`, y(_.fps, e.endFrame)],
                                                }),
                                                (0, j.jsx)(`input`, {
                                                    type: `text`,
                                                    value: e.text,
                                                    disabled: !e.included,
                                                    onChange: (t) => ie(e.id, { text: t.target.value }),
                                                    className: `min-w-0 grow rounded-sm border border-line bg-surface px-2 py-1 text-xs disabled:opacity-50`,
                                                }),
                                            ],
                                        },
                                        e.id,
                                    ),
                                ),
                            }),
                            (0, j.jsxs)(`div`, {
                                className: `mt-3 flex items-center gap-2`,
                                children: [
                                    (0, j.jsx)(`span`, {
                                        className: `text-xs text-muted`,
                                        children: o(`transcribe.includedCount`, { included: B, total: b.length }),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        onClick: R,
                                        className: `ml-auto inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 px-2 py-1.5 text-muted hover:bg-surface hover:text-ink`,
                                        children: o(`transcribe.startOver`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        onClick: t,
                                        className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                        children: o(`transcribe.cancel`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        onClick: L,
                                        className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                        children: o(`transcribe.acceptAll`),
                                    }),
                                ],
                            }),
                            S &&
                                (0, j.jsx)(`p`, {
                                    className: `mt-1 text-xs text-accent`,
                                    children: o(`cues.saveError`),
                                }),
                        ],
                    }),
                p === `failed` &&
                    (0, j.jsxs)(`div`, {
                        className: `mt-4 space-y-2`,
                        children: [
                            (0, j.jsx)(`p`, {
                                className: `text-sm font-medium text-ink`,
                                children: o(`transcribe.stage.error`),
                            }),
                            (0, j.jsx)(`p`, { className: `text-xs text-muted`, children: o(`error.transcribeFailed`) }),
                            h?.error &&
                                (0, j.jsxs)(`p`, {
                                    className: `font-mono text-[10px] text-muted`,
                                    children: [o(`error.detail`), `: `, h.error],
                                }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                onClick: z,
                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                children: o(`transcribe.retry`),
                            }),
                        ],
                    }),
                p === `missing-model` &&
                    (0, j.jsxs)(`div`, {
                        className: `mt-4 space-y-2`,
                        children: [
                            (0, j.jsx)(`p`, {
                                className: `text-xs text-muted`,
                                children: o(`transcribe.missingModel`, { model: V }),
                            }),
                            (0, j.jsx)(`p`, {
                                className: `text-xs text-muted`,
                                children: o(`transcribe.missingModelHint`),
                            }),
                            (0, j.jsx)(`button`, {
                                type: `button`,
                                onClick: () => {
                                    (I(V), m(`pick`));
                                },
                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                children: o(`transcribe.model.download`),
                            }),
                            (0, j.jsxs)(`details`, {
                                className: `text-[10px] text-muted`,
                                children: [
                                    (0, j.jsx)(`summary`, { children: o(`transcribe.model.terminalFallback`) }),
                                    (0, j.jsx)(`code`, {
                                        className: `mt-1 block rounded-sm border border-line bg-surface px-2 py-1`,
                                        children: yi(V),
                                    }),
                                ],
                            }),
                        ],
                    }),
            ],
        }),
    });
}
function Ki(e, t) {
    let n = c(e);
    if (!n) return !1;
    switch ((e.preventDefault?.(), n.id)) {
        case `help.toggle-cheatsheet`:
            t.toggleCheatSheet();
            break;
        case `help.command-palette`:
            t.openPalette();
            break;
        case `theme.cycle`:
            break;
        case `project.save`:
            t.snapshot();
            break;
        case `project.export`:
            t.openExport();
            break;
        case `edit.undo`:
            t.undo();
            break;
        case `edit.redo`:
            t.redo();
            break;
        case `cue.split`:
            t.splitSelected();
            break;
        case `cue.delete`:
            t.deleteSelected();
            break;
        case `cue.set-in`:
            t.trimSelected(`in`);
            break;
        case `cue.set-out`:
            t.trimSelected(`out`);
            break;
        case `cue.move-in`:
            t.moveSelected(`in`);
            break;
        case `cue.move-out`:
            t.moveSelected(`out`);
            break;
        case `cue.next`:
            t.selectNextCue();
            break;
        case `cue.prev`:
            t.selectPrevCue();
            break;
        case `cue.insert-before`:
            t.insertCue(`before`);
            break;
        case `cue.insert-after`:
            t.insertCue(`after`);
            break;
        case `cue.speaker-cycle`:
            t.cycleSpeaker();
            break;
        case `speaker.menu`:
            t.openSpeakers();
            break;
        case `playback.toggle`:
            t.player.togglePlay();
            break;
        case `playback.shuttle-back`:
            t.player.shuttle(`back`);
            break;
        case `playback.shuttle-pause`:
            t.player.shuttle(`pause`);
            break;
        case `playback.shuttle-forward`:
            t.player.shuttle(`forward`);
            break;
        case `playback.frame-back`:
            t.player.stepFrames(-1);
            break;
        case `playback.frame-forward`:
            t.player.stepFrames(1);
            break;
        case `playback.frame-back-10`:
            t.player.stepFrames(-10);
            break;
        case `playback.frame-forward-10`:
            t.player.stepFrames(10);
            break;
        case `playback.to-start`:
            t.player.seekToFrame(0);
            break;
        case `playback.to-end`:
            t.player.seekToEnd();
            break;
        case `timeline.zoom-in`:
            t.zoomBy(1.5);
            break;
        case `timeline.zoom-out`:
            t.zoomBy(1 / 1.5);
            break;
        case `tool.select`:
            t.setTool(`select`);
            break;
        case `tool.pan`:
            t.setTool(`pan`);
            break;
        case `tool.zoom`:
            t.setTool(`zoom`);
    }
    return !0;
}
var qi = `subyourvid.hintDismissed`;
function Ji() {
    return typeof window > `u` ? null : window.localStorage;
}
function Yi(e = Ji()) {
    return e?.getItem(qi) === `1`;
}
function Xi(e = Ji()) {
    e?.setItem(qi, `1`);
}
var Zi = { cueWidth: 260, propertiesWidth: 300, previewHeight: 320 },
    Qi = `subyourvid.panels`;
function $i(e, t, n) {
    return Math.min(n, Math.max(t, e));
}
function ea() {
    if (typeof window > `u`) return { ...Zi };
    try {
        let e = JSON.parse(window.localStorage.getItem(Qi) ?? `{}`);
        return {
            cueWidth: $i(e.cueWidth ?? Zi.cueWidth, 180, 480),
            propertiesWidth: $i(e.propertiesWidth ?? Zi.propertiesWidth, 220, 520),
            previewHeight: $i(e.previewHeight ?? Zi.previewHeight, 160, 720),
        };
    } catch {
        return { ...Zi };
    }
}
function ta(e) {
    typeof window < `u` && window.localStorage.setItem(Qi, JSON.stringify(e));
}
async function na(e) {
    let t = await fetch(`/api/projects/${e}/diarize`, { method: `POST` });
    if (!t.ok) throw Error(`diarize start failed: ${t.status}`);
}
async function ra(e) {
    let t = await fetch(`/api/projects/${e}/diarize`);
    if (t.status === 404) return null;
    if (!t.ok) throw Error(`diarize status failed: ${t.status}`);
    return await t.json();
}
async function ia(e) {
    let t = await fetch(`/api/projects/${e}/diarize`, { method: `DELETE` });
    if (!t.ok) throw Error(`diarize cancel failed: ${t.status}`);
}
async function aa(e) {
    let t = await fetch(`/api/projects/${e}/timeline`);
    if (!t.ok) throw Error(`timeline load failed: ${t.status}`);
    return br((await t.json()).segments);
}
async function oa(e, t) {
    let n = await fetch(`/api/projects/${e}/timeline`, {
        method: `PUT`,
        headers: { 'Content-Type': `application/json` },
        body: JSON.stringify({ segments: t.segments }),
    });
    if (!n.ok) throw Error(`timeline save failed: ${n.status} ${await n.text()}`);
}
function sa(e) {
    return e ? `cue` : `base`;
}
function ca(e, t, n) {
    return e === `speaker` || t === n ? e : sa(n);
}
function la(e) {
    return e.flatMap((e, t) => (oe(e.style) ? [] : [t + 1]));
}
function ua() {
    return { past: [], future: [] };
}
function da(e, t) {
    return { past: [...e.past, { ...t, at: t.at ?? Date.now() }], future: [] };
}
function fa(e, t) {
    let n = e.past[e.past.length - 1];
    return n
        ? { stack: { past: e.past.slice(0, -1), future: [...e.future, { ...n, after: t }] }, state: n.before }
        : null;
}
function pa(e, t) {
    let n = e.future[e.future.length - 1];
    return n
        ? { stack: { past: [...e.past, { ...n, before: t }], future: e.future.slice(0, -1) }, state: n.after }
        : null;
}
var ma = class extends Error {};
function ha(e, t) {
    return new Promise((n, r) => {
        let i = setTimeout(() => r(new ma(`timed out after ${t}ms`)), t);
        e.then(
            (e) => {
                (clearTimeout(i), n(e));
            },
            (e) => {
                (clearTimeout(i), r(e));
            },
        );
    });
}
var ga = 800,
    _a = 15e3;
function va({ project: e }) {
    let t = a(),
        [r, s] = (0, A.useState)(Zi),
        [c, m] = (0, A.useState)({ kind: `cue`, id: 1 }),
        [g, _] = (0, A.useState)(!1),
        [b, x] = (0, A.useState)(!1),
        [w, T] = (0, A.useState)(!1),
        [E, D] = (0, A.useState)(!1),
        [k, F] = (0, A.useState)(null),
        [te, ne] = (0, A.useState)(0),
        [I, re] = (0, A.useState)(`select`),
        [ie, L] = (0, A.useState)(!0),
        [R, z] = (0, A.useState)(!1),
        [V, ae] = (0, A.useState)(0),
        [oe, U] = (0, A.useState)(() => sa(!0)),
        [W, se] = (0, A.useState)(null),
        [G, ce] = (0, A.useState)(null),
        [_e, be] = (0, A.useState)(!1),
        [xe, Se] = (0, A.useState)(!1),
        [Ce, we] = (0, A.useState)(!1),
        [J, Y] = (0, A.useState)(() => Mr(e.durationFrames)),
        [Te, Ee] = (0, A.useState)(ua),
        X = (0, A.useRef)(J);
    X.current = J;
    let De = (0, A.useRef)(V);
    De.current = V;
    let Oe = (0, A.useRef)(null),
        ke = (0, A.useRef)(null),
        Ae = (0, A.useRef)(null),
        je = (0, A.useRef)(null),
        Ne = (0, A.useRef)(1),
        Pe = (0, A.useRef)(null),
        Fe = (0, A.useRef)(null),
        Ie = (0, A.useRef)(0),
        Le = (0, A.useRef)(null),
        Re = (0, A.useRef)(0),
        ze = (0, A.useRef)(0),
        [Be, Ve] = (0, A.useState)(`idle`),
        [He, Ue] = (0, A.useState)(null),
        [We, Ke] = (0, A.useState)(null),
        [qe, Je] = (0, A.useState)(null),
        [Ye, Xe] = (0, A.useState)(!1),
        [Ze, Qe] = (0, A.useState)(() => mr(e.id)),
        [$e, et] = (0, A.useState)(!1),
        tt = (0, A.useRef)(!1),
        nt = (0, A.useRef)(!1),
        rt = (0, A.useRef)(!1),
        { fps: Z } = e,
        it = (0, A.useMemo)(() => new Set(ve(J).flat()), [J]),
        st = (0, A.useMemo)(() => dr(J.cues).length, [J]),
        ut = (0, A.useMemo)(() => {
            let e = {};
            for (let t of J.cues) t.style && (e[t.id] = t.style);
            return e;
        }, [J]),
        dt = (0, A.useMemo)(
            () =>
                J.cues.map((e) => ({
                    id: e.id,
                    start: C(Z, e.startFrame),
                    end: C(Z, e.endFrame),
                    text: e.text,
                    speakerId: e.speakerId,
                    placement: e.placement,
                })),
            [J, Z],
        ),
        Q = c?.kind === `cue` ? c.id : null,
        ft = (0, A.useRef)(Q !== null);
    (0, A.useEffect)(() => {
        let e = Q !== null;
        (U((t) => ca(t, ft.current, e)), (ft.current = e));
    }, [Q]);
    let pt = (0, A.useMemo)(() => la(J.cues), [J]),
        mt = (0, A.useMemo)(() => {
            if (c?.kind !== `segment`) return;
            let e = J.timeline.segments.find((e) => e.id === c.id);
            if (!e) return;
            let t = Pr(J.timeline, e.id);
            return {
                sourceIn: y(Z, e.sourceIn),
                sourceOut: y(Z, e.sourceOut),
                duration: y(Z, e.sourceOut - e.sourceIn),
                outputRange: `${y(Z, t.start)} – ${y(Z, t.end)}`,
            };
        }, [c, J, Z]),
        ht = (e, t) => {
            (Ee((n) => da(n, { label: e, before: X.current, after: t })), Y(t));
        },
        gt = () => {
            let e = fa(Te, J);
            e && (Ee(e.stack), Y(e.state));
        },
        _t = () => {
            let e = pa(Te, J);
            e && (Ee(e.stack), Y(e.state));
        },
        vt = (0, A.useCallback)((e, t, n) => {
            n !== ke.current &&
                ((ke.current = n),
                (Oe.current ??= X.current),
                Y((r) => {
                    try {
                        return Rr(r, e, t, n);
                    } catch {
                        return r;
                    }
                }));
        }, []),
        yt = (0, A.useCallback)(() => {
            ke.current = null;
            let e = Oe.current;
            ((Oe.current = null),
                e && e !== X.current && Ee((t) => da(t, { label: `trim segment`, before: e, after: X.current })));
        }, []),
        bt = (0, A.useCallback)((e, t) => {
            let n = X.current;
            try {
                let r = Lr(n, e, t);
                (Ee((e) => da(e, { label: `reorder segment`, before: n, after: r })), Y(r));
            } catch {}
        }, []),
        $ = (e, t, n = !1) => {
            let r = X.current,
                i = {
                    version: We?.version ?? 1,
                    fps: Z,
                    speakers: r.speakers,
                    cues: r.cues.map((e) => ({ ...e })),
                    nextId: Ne.current,
                },
                a;
            try {
                a = t(i);
            } catch {
                return;
            }
            Ne.current = i.nextId;
            let o = { ...r, cues: i.cues };
            return (
                n && Date.now() - ze.current < ga
                    ? Ee((t) => {
                          let n = t.past[t.past.length - 1];
                          return !n || n.label !== e
                              ? da(t, { label: e, before: r, after: o })
                              : { ...t, past: [...t.past.slice(0, -1), { ...n, after: o }] };
                      })
                    : Ee((t) => da(t, { label: e, before: r, after: o })),
                (ze.current = Date.now()),
                Y(o),
                a
            );
        },
        xt = (e) => {
            m({ kind: `cue`, id: e });
            let t = K(X.current, e),
                n = Ae.current;
            t && n && ((n.currentTime = C(Z, t.startFrame)), ae(n.currentTime));
        },
        St = (e, t) => $(`edit cue text`, (n) => q(n, e, t), !0),
        Ct = (e, t, n) => $(`set cue timing`, (r) => pe(r, e, t, n)),
        wt = () => {
            let e = p(Z, De.current),
                t = $(`add cue`, (t) => ue(t, e, e + 30, ``));
            t !== void 0 && m({ kind: `cue`, id: t });
        },
        Et = (e, t = Q) => {
            let n = tn(),
                r = $(`insert cue`, (r) => {
                    let { startFrame: i, endFrame: a } = Hr(r.cues, e, t, n);
                    return ue(r, i, a, ``);
                });
            r !== void 0 && (m({ kind: `cue`, id: r }), Ue(r));
        },
        Dt = (e) => {
            let t = $(`duplicate cue`, (t) => {
                let n = K(t, e);
                if (!n) throw Error(`cue ${e} not found`);
                let r = ue(t, n.startFrame, n.endFrame, n.text);
                return (n.style && fe(t, r, n.style), r);
            });
            t !== void 0 && m({ kind: `cue`, id: t });
        },
        Ot = (e) => {
            $(`delete cue`, (t) => de(t, e)) && c?.kind === `cue` && c.id === e && m(null);
        },
        kt = (e) => $(`clear cue style`, (t) => fe(t, e, void 0)),
        At = (e) => {
            if (oe === `cue` && Q !== null) {
                let t = Q;
                $(`apply style to cue`, (n) => {
                    let r = K(n, t);
                    if (!r) throw Error(`cue ${t} not found`);
                    fe(n, t, { ...r.style, ...e });
                });
            } else if (oe === `speaker` && W !== null) {
                let t = X.current,
                    n = t.speakers ?? [],
                    r = n.find((e) => e.id === W);
                r && ht(`apply style to speaker`, { ...t, speakers: ct(n, W, { theme: { ...r.theme, ...e } }) });
            } else ce(e);
        },
        jt = (e) => {
            (se(e), U(`speaker`));
        },
        Nt = (e) => {
            W !== null &&
                ht(`set speaker theme`, { ...X.current, speakers: ct(X.current.speakers ?? [], W, { theme: e }) });
        },
        Pt = () => {
            G && (ht(`apply theme to all`, Nr(X.current, G)), ce(null));
        },
        Ft = (e) => {
            let t = p(Z, De.current);
            $(`split cue`, (n) => me(n, e, t));
        },
        It = (e) => $(`merge cue`, (t) => he(t, e)),
        Lt = (e) => $(`shift cues`, (t) => ge(t, e)),
        Rt = (e, t) => {
            let n = X.current,
                r = { ...n, cues: e.cues.map((e) => ({ ...e })) };
            (Ee((e) => da(e, { label: `accept transcript`, before: n, after: r })),
                Ke({ version: e.version, fps: e.fps }),
                (Pe.current = JSON.stringify(le(e))),
                Y(r),
                t && Yt(!1));
        },
        zt = (e) => {
            $(`import subtitles`, (t) => {
                ((t.cues = Mt(e, Z).map((e, t) => ({ id: t + 1, ...e }))), (t.nextId = e.length + 1));
            });
        },
        Bt = (e, t) =>
            $(`set cue speaker`, (n) => {
                n.cues = lt(n.cues, [e], t);
            }),
        Vt = (e, t, n, r) =>
            $(`move cue`, (i) => {
                let a = K(i, e);
                if (!a) throw Error(`cue ${e} not found`);
                ((t !== a.startFrame || n !== a.endFrame) && pe(i, e, t, n),
                    r !== a.speakerId && (i.cues = lt(i.cues, [e], r)));
            }),
        Ht = (e, t) =>
            $(`set cue placement`, (n) => {
                n.cues = n.cues.map((n) => (n.id === e ? { ...n, placement: t } : n));
            }),
        Ut = (e) => ht(`update speakers`, { ...X.current, speakers: e }),
        Wt = (e) => {
            Q !== null && Bt(Q, e);
        },
        Gt = (e) =>
            $(`bulk assign speaker`, (t) => {
                t.cues = lt(
                    t.cues,
                    t.cues.map((e) => e.id),
                    e,
                );
            }),
        Kt = () => {
            if (Q === null) return;
            let e = K(X.current, Q),
                t = [void 0, ...(X.current.speakers ?? []).map((e) => e.id)],
                n = t.findIndex((t) => t === e?.speakerId);
            Bt(Q, t[(n + 1) % t.length]);
        },
        qt = (t, n) => {
            let r = X.current,
                i = r.speakers ?? [],
                a = sr(t);
            for (; i.length < a && i.length < 8;) i = ot(i);
            let o = lr(r.cues, t, Z, i, { force: n });
            ht(`apply speaker suggestions`, { ...r, speakers: i, cues: o });
            try {
                window.localStorage.setItem(`subyourvid.diarize-applied.${e.id}`, JSON.stringify(t));
            } catch {}
        },
        Jt = (t) => {
            (Qe(t), hr(e.id, t));
        },
        Yt = (t) => {
            ((nt.current = t),
                (tt.current = !0),
                Je({ state: `queued`, progress: 0 }),
                na(e.id).catch(() => {
                    ((tt.current = !1), Je({ state: `error`, progress: 100 }));
                }));
        },
        Xt = () => {
            ia(e.id)
                .then(() => ra(e.id))
                .then((e) => Je(e))
                .catch(() => {});
        },
        Zt = () =>
            $(`accept speaker suggestions`, (e) => {
                e.cues = ur(e.cues);
            }),
        Qt = async () => {
            try {
                let t = await ra(e.id),
                    n = tt.current;
                if ((t && !ir(rr(t)) && (tt.current = !1), Je(t), t && t.state === `done` && n)) {
                    rt.current = !0;
                    let e = t.segments ?? [];
                    e.length > 0 && qt(e, nt.current);
                }
            } catch {}
        },
        $t = (0, A.useCallback)((e) => ae(C(Z, e)), [Z]),
        en = (0, A.useCallback)(
            (t) => {
                let n = Math.min(Math.max(0, p(Z, t)), Math.max(0, e.durationFrames - 1));
                (je.current?.seekToFrame(n), ae(C(Z, n)));
            },
            [Z, e.durationFrames],
        );
    ((0, A.useEffect)(() => {
        s(ea());
    }, []),
        (0, A.useEffect)(() => {
            Se(!Yi());
        }, []),
        (0, A.useEffect)(() => {
            v() && !f() && we(!0);
        }, []),
        (0, A.useEffect)(() => {
            r !== Zi && ta(r);
        }, [r]),
        (0, A.useEffect)(() => {
            if (!g && !b && !w && !E && G === null) return;
            let e = (e) => {
                e.key === `Escape` && (_(!1), x(!1), T(!1), D(!1), ce(null));
            };
            return (window.addEventListener(`keydown`, e), () => window.removeEventListener(`keydown`, e));
        }, [g, b, w, E, G]));
    let tn = () => p(Z, De.current),
        nn = () => {
            let e = Ae.current;
            e && ae(e.currentTime);
        },
        rn = {
            togglePlay: () => je.current?.togglePlay(),
            stepFrames: (e) => {
                (je.current?.stepFrames(e), nn());
            },
            seekToFrame: (e) => {
                (je.current?.seekToFrame(e), nn());
            },
            seekToEnd: () => {
                (je.current?.seekToEnd(), nn());
            },
            shuttle: (e) => je.current?.shuttle(e),
        },
        an = (e) => {
            let t = [...X.current.cues].sort((e, t) => e.startFrame - t.startFrame || e.id - t.id);
            if (t.length === 0) return;
            let n = c?.kind === `cue` ? c.id : null,
                r = t.findIndex((e) => e.id === n),
                i = Math.min(t.length - 1, Math.max(0, (r === -1 ? 0 : r) + e));
            xt(t[i].id);
        },
        on = () => {
            let e = tn();
            if (c?.kind === `segment`) {
                let t = Pr(J.timeline, c.id);
                t.start < e && e < t.end && ht(`split segment`, Fr(J, e));
            } else c?.kind === `cue` && Ft(c.id);
        },
        sn = () => {
            if (c?.kind === `segment`)
                try {
                    (ht(`delete segment`, Ir(J, c.id)), m(null));
                } catch {}
            else c?.kind === `cue` && Ot(c.id);
        },
        cn = (e) => {
            let t = tn();
            if (c?.kind === `cue`) {
                let n = K(J, c.id);
                if (!n) return;
                e === `in`
                    ? Ct(n.id, Math.min(Math.max(0, t), n.endFrame - 1), n.endFrame)
                    : Ct(n.id, n.startFrame, Math.max(n.startFrame + 1, t));
            } else if (c?.kind === `segment`) {
                let n = Pr(J.timeline, c.id);
                if (!(n.start < t && t < n.end)) return;
                try {
                    let n = Sr(J.timeline, t);
                    ht(`trim segment`, Rr(J, c.id, e, n));
                } catch {}
            }
        },
        ln = (e) => {
            let t = tn();
            if (c?.kind === `cue`) {
                let n = K(J, c.id);
                if (!n) return;
                let r = n.endFrame - n.startFrame;
                e === `in` ? Ct(n.id, t, t + r) : Ct(n.id, t - r, t);
            } else if (c?.kind === `segment`) {
                let n = J.timeline.segments.find((e) => e.id === c.id);
                if (!n) return;
                let r = e === `in` ? t : t - (n.sourceOut - n.sourceIn),
                    i = 0,
                    a = 0;
                for (let e of J.timeline.segments) {
                    if (e.id === c.id) continue;
                    let t = a + (e.sourceOut - e.sourceIn);
                    (t <= r && i++, (a = t));
                }
                try {
                    ht(`move segment`, Lr(J, c.id, i));
                } catch {}
            }
        },
        un = () => {
            try {
                (window.localStorage.setItem(
                    `subyourvid.snapshot`,
                    JSON.stringify({
                        version: We?.version ?? 1,
                        fps: Z,
                        speakers: X.current.speakers,
                        cues: X.current.cues,
                        timeline: X.current.timeline,
                    }),
                ),
                    F(t(`editor.snapshotSaved`)),
                    window.setTimeout(() => F(null), 2e3));
            } catch {}
        };
    ((0, A.useEffect)(() => {
        let e = (e) => {
            Ki(e, {
                player: rn,
                undo: gt,
                redo: _t,
                snapshot: un,
                openExport: () => x(!0),
                openPalette: () => T(!0),
                toggleCheatSheet: () => _((e) => !e),
                zoomBy: (e) => ne((t) => $i((t > 0 ? t : 16) * e, 2, 400)),
                setTool: re,
                selectNextCue: () => an(1),
                selectPrevCue: () => an(-1),
                insertCue: Et,
                splitSelected: on,
                deleteSelected: sn,
                trimSelected: cn,
                moveSelected: ln,
                cycleSpeaker: Kt,
                openSpeakers: () => D(!0),
            });
        };
        return (window.addEventListener(`keydown`, e), () => window.removeEventListener(`keydown`, e));
    }),
        (0, A.useEffect)(() => {
            let t = !1;
            return (
                Bi(e.id)
                    .then((e) => {
                        if (t) return;
                        let n = e.baseStyle ?? H();
                        ((Pe.current = JSON.stringify(le({ ...e, baseStyle: n }))),
                            Ke({ version: e.version, fps: e.fps }),
                            Y((t) => ({ ...t, cues: e.cues, baseStyle: n, speakers: e.speakers })),
                            Ve(`idle`),
                            et(!0));
                    })
                    .catch(() => {
                        t || Ve(`error`);
                    }),
                () => {
                    t = !0;
                }
            );
        }, []),
        (0, A.useEffect)(() => {
            let t = !1;
            return (
                ra(e.id)
                    .then((e) => {
                        t || (e && ir(rr(e)) && (tt.current = !0), Je(e), Xe(!0));
                    })
                    .catch(() => {
                        t || Xe(!0);
                    }),
                () => {
                    t = !0;
                }
            );
        }, [e.id]),
        Hi(() => void Qt(), qe && ir(rr(qe)) ? 1500 : null),
        (0, A.useEffect)(() => {
            if (!$e || !Ye || rt.current || tt.current) return;
            let t = qe;
            if (t && t.state === `done` && t.segments?.length) {
                rt.current = !0;
                try {
                    let n = `subyourvid.diarize-applied.${e.id}`;
                    if (window.localStorage.getItem(n) === JSON.stringify(t.segments)) return;
                } catch {}
                qt(t.segments, !1);
            }
        }, [$e, Ye, qe, e.id]),
        (0, A.useEffect)(() => {
            if (Pe.current === null) return;
            let t = {
                    version: We?.version ?? 1,
                    fps: Z,
                    baseStyle: J.baseStyle,
                    speakers: J.speakers,
                    cues: J.cues,
                    nextId: Ne.current,
                },
                n = JSON.stringify(le(t));
            if (n === Pe.current) {
                Fe.current = null;
                return;
            }
            Fe.current = t;
            let r = ++Ie.current;
            Ve(`saving`);
            let i = window.setTimeout(() => {
                Vi(e.id, t)
                    .then(() => {
                        r === Ie.current && ((Pe.current = n), (Fe.current = null), Ve(`saved`));
                    })
                    .catch(() => {
                        r === Ie.current && Ve(`error`);
                    });
            }, 800);
            return () => window.clearTimeout(i);
        }, [J, We, Z]),
        (0, A.useEffect)(() => {
            let t = () => {
                let t = Fe.current;
                t && ((Fe.current = null), Vi(e.id, t).catch(() => {}));
            };
            return (window.addEventListener(`pagehide`, t), () => window.removeEventListener(`pagehide`, t));
        }, [e.id]),
        (0, A.useEffect)(() => {
            let t = !1;
            return (
                aa(e.id)
                    .then((e) => {
                        t || ((Le.current = JSON.stringify(e.segments)), Y((t) => ({ ...t, timeline: e })));
                    })
                    .catch(() => {}),
                () => {
                    t = !0;
                }
            );
        }, []),
        (0, A.useEffect)(() => {
            if (Le.current === null) return;
            let t = JSON.stringify(J.timeline.segments);
            if (t === Le.current) return;
            let n = ++Re.current;
            Ve(`saving`);
            let r = window.setTimeout(() => {
                oa(e.id, J.timeline)
                    .then(() => {
                        n === Re.current && ((Le.current = t), Ve(`saved`));
                    })
                    .catch(() => {
                        n === Re.current && Ve(`error`);
                    });
            }, 800);
            return () => window.clearTimeout(r);
        }, [J]));
    let dn = () => {
        if (Pe.current === null) return;
        let t = {
                version: We?.version ?? 1,
                fps: Z,
                baseStyle: X.current.baseStyle,
                speakers: X.current.speakers,
                cues: X.current.cues,
                nextId: Ne.current,
            },
            n = JSON.stringify(le(t)),
            r = ++Ie.current;
        (Ve(`saving`),
            Vi(e.id, t)
                .then(() => {
                    r === Ie.current && ((Pe.current = n), (Fe.current = null), Ve(`saved`));
                })
                .catch(() => {
                    r === Ie.current && Ve(`error`);
                }));
    };
    return (0, j.jsxs)(j.Fragment, {
        children: [
            (0, j.jsx)(i, { title: e.name }),
            (0, j.jsxs)(`div`, {
                className: `flex h-screen flex-col overflow-hidden bg-surface text-ink`,
                children: [
                    (0, j.jsxs)(`header`, {
                        className: `flex items-center justify-between border-b border-line bg-panel px-4 py-2`,
                        children: [
                            (0, j.jsxs)(`div`, {
                                className: `flex items-center gap-3`,
                                children: [
                                    (0, j.jsx)(n, {
                                        href: `/dashboard`,
                                        'data-tour': `project-home`,
                                        className: `text-xs text-muted hover:text-ink`,
                                        children: t(`editor.back`),
                                    }),
                                    (0, j.jsx)(`h1`, { className: `text-sm font-medium`, children: e.name }),
                                    (0, j.jsx)(nr, { state: Be, onRetry: dn }),
                                    (0, j.jsxs)(`span`, {
                                        className: `text-xs text-muted`,
                                        children: [
                                            e.width,
                                            `×`,
                                            e.height,
                                            ` · `,
                                            h(Z),
                                            ` ·`,
                                            ` `,
                                            y(Z, e.durationFrames),
                                        ],
                                    }),
                                ],
                            }),
                            (0, j.jsxs)(`div`, {
                                className: `flex items-center gap-2`,
                                children: [
                                    k && (0, j.jsx)(`span`, { className: `text-xs text-accent`, children: k }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-speakers-open': !0,
                                        onClick: () => {
                                            (X.current.speakers || Ut(at()), D(!0));
                                        },
                                        className: o,
                                        children: t(`speakers.title`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-tour': `auto-subtitle`,
                                        onClick: () => be(!0),
                                        className: o,
                                        children: t(`editor.autoSubtitle`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-tour': `export`,
                                        onClick: () => x(!0),
                                        className: u,
                                        children: t(`export.title`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-tour': `shortcuts`,
                                        onClick: () => _(!0),
                                        className: O,
                                        children: t(`editor.shortcuts`),
                                    }),
                                    (0, j.jsx)(l, {}),
                                    (0, j.jsx)(d, {}),
                                ],
                            }),
                        ],
                    }),
                    xe &&
                        (0, j.jsx)(N, {
                            onDismiss: () => {
                                (Xi(), Se(!1));
                            },
                        }),
                    (0, j.jsxs)(`div`, {
                        className: `flex min-h-0 flex-1 overflow-hidden p-1`,
                        children: [
                            (0, j.jsxs)(`div`, {
                                'data-tour': `cue-list`,
                                className: `flex shrink-0 flex-col gap-1`,
                                style: { width: r.cueWidth },
                                children: [
                                    (0, j.jsx)(Me, {
                                        cues: J.cues,
                                        speakers: J.speakers ?? [],
                                        speakerMode: Ze,
                                        fps: Z,
                                        playheadFrame: p(Z, V),
                                        selectedCueId: Q,
                                        activeCueId: ye(J, p(Z, V))?.id ?? null,
                                        overlapIds: it,
                                        cueStyles: ut,
                                        saveState: Be,
                                        onRetrySave: dn,
                                        onSelect: xt,
                                        onEditText: St,
                                        onAdd: wt,
                                        onClearStyle: kt,
                                        onInsertBefore: (e) => Et(`before`, e),
                                        onInsertAfter: (e) => Et(`after`, e),
                                        autoEditId: He,
                                        onDuplicate: Dt,
                                        onDelete: Ot,
                                        onSplit: Ft,
                                        onMerge: It,
                                        onShiftAll: Lt,
                                        className: `min-h-0 flex-1`,
                                    }),
                                    (0, j.jsx)(ii, {
                                        cue: Q === null ? void 0 : K(J, Q),
                                        fps: Z,
                                        playheadFrame: p(Z, V),
                                        onSetTiming: Ct,
                                        className: `shrink-0`,
                                    }),
                                ],
                            }),
                            (0, j.jsx)(P, {
                                orientation: `vertical`,
                                label: t(`resize.cueList`),
                                onDelta: (e) => s((t) => ({ ...t, cueWidth: $i(t.cueWidth + e, 180, 480) })),
                            }),
                            (0, j.jsxs)(`div`, {
                                className: `flex min-h-0 min-w-0 flex-1 flex-col gap-1`,
                                children: [
                                    (0, j.jsx)(Tt, {
                                        ref: je,
                                        project: e,
                                        cues: dt,
                                        onFrame: $t,
                                        videoRef: Ae,
                                        baseStyle: J.baseStyle,
                                        cueStyles: ut,
                                        speakers: J.speakers,
                                        style: { height: r.previewHeight },
                                        className: `shrink-0`,
                                    }),
                                    (0, j.jsx)(P, {
                                        orientation: `horizontal`,
                                        label: t(`resize.preview`),
                                        onDelta: (e) =>
                                            s((t) => ({ ...t, previewHeight: $i(t.previewHeight + e, 160, 720) })),
                                    }),
                                    (0, j.jsx)(Xr, {
                                        segments: J.timeline.segments,
                                        cues: dt,
                                        speakers: J.speakers ?? [],
                                        fps: Z,
                                        durationFrames: xr(J.timeline),
                                        currentTime: V,
                                        selection: c,
                                        zoom: te,
                                        onZoom: ne,
                                        tool: I,
                                        snap: ie,
                                        onSnap: L,
                                        frameGrid: R,
                                        onFrameGrid: z,
                                        onSelect: m,
                                        onSeek: en,
                                        onTrim: vt,
                                        onReorder: bt,
                                        onDragEnd: yt,
                                        onCueTimes: Ct,
                                        onCueMove: Vt,
                                        onInsertCue: Et,
                                        onAddCue: wt,
                                        onDuplicate: Dt,
                                        onDelete: Ot,
                                        cueStyles: ut,
                                        className: `min-h-0 flex-1`,
                                    }),
                                ],
                            }),
                            (0, j.jsx)(P, {
                                orientation: `vertical`,
                                label: t(`resize.properties`),
                                onDelta: (e) =>
                                    s((t) => ({ ...t, propertiesWidth: $i(t.propertiesWidth - e, 220, 520) })),
                            }),
                            (0, j.jsx)(er, {
                                scope: oe,
                                onScopeChange: U,
                                baseStyle: J.baseStyle,
                                onBaseChange: (e) => ht(`set base style`, { ...X.current, baseStyle: e }),
                                cueStyle: Q === null ? void 0 : ut[Q],
                                onCueChange: (e) => {
                                    Q !== null && $(`set cue style`, (t) => fe(t, Q, e));
                                },
                                onApplyTheme: At,
                                onImportCues: zt,
                                speakers: J.speakers ?? [],
                                selectedCue: Q === null ? void 0 : K(J, Q),
                                onCueSpeaker: (e) => Q !== null && Bt(Q, e),
                                onCuePlacement: (e) => Q !== null && Ht(Q, e),
                                editingSpeakerId: W,
                                onEditSpeaker: jt,
                                onSpeakerThemeChange: Nt,
                                segmentReadout: mt,
                                style: { width: r.propertiesWidth },
                                className: `shrink-0`,
                            }),
                        ],
                    }),
                ],
            }),
            _e &&
                (0, j.jsx)(Gi, {
                    projectId: e.id,
                    onClose: () => be(!1),
                    onAccept: Rt,
                    speakerMode: Ze,
                    diarizeStatus: qe,
                }),
            b &&
                (0, j.jsx)(Ge, { projectId: e.id, sourceWidth: e.width, sourceHeight: e.height, onClose: () => x(!1) }),
            E &&
                (0, j.jsx)(vr, {
                    speakers: J.speakers ?? at(),
                    onChange: Ut,
                    onAssignCue: Wt,
                    onAssignAll: Gt,
                    selectedCueId: Q,
                    onClose: () => D(!1),
                    onEditStyle: (e) => {
                        (jt(e), D(!1));
                    },
                    mode: Ze,
                    onModeChange: Jt,
                    diarizeStatus: qe,
                    suggestedCount: st,
                    onRunAuto: Yt,
                    onCancelAuto: Xt,
                    onAcceptAll: Zt,
                }),
            w &&
                (0, j.jsx)(B, {
                    onClose: () => T(!1),
                    commands: [
                        { id: `undo`, label: t(`palette.cmd.undo`), run: gt },
                        { id: `redo`, label: t(`palette.cmd.redo`), run: _t },
                        { id: `export`, label: t(`palette.cmd.export`), run: () => x(!0) },
                        { id: `transcribe`, label: t(`palette.cmd.transcribe`), run: () => be(!0) },
                        { id: `speakers`, label: t(`palette.cmd.speakers`), run: () => D(!0) },
                        {
                            id: `templates`,
                            label: t(`palette.cmd.templates`),
                            run: () => {
                                let e = document.querySelector(`[data-section="templates"]`);
                                (e?.scrollIntoView({ block: `center` }), e && (e.open = !0));
                            },
                        },
                        {
                            id: `import`,
                            label: t(`palette.cmd.import`),
                            run: () => {
                                let e = document.querySelector(`[data-section="templates"]`);
                                (e && (e.open = !0), document.querySelector(`[data-template-import-button]`)?.click());
                            },
                        },
                        {
                            id: `theme`,
                            label: t(`palette.cmd.theme`),
                            run: () =>
                                window.dispatchEvent(
                                    new KeyboardEvent(`keydown`, { key: `L`, ctrlKey: !0, shiftKey: !0 }),
                                ),
                        },
                        { id: `shortcuts`, label: t(`palette.cmd.shortcuts`), run: () => _(!0) },
                    ],
                }),
            G &&
                (0, j.jsx)(`div`, {
                    className: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6`,
                    children: (0, j.jsxs)(`div`, {
                        role: `dialog`,
                        'aria-label': t(`confirm.themeAll.title`),
                        'data-confirm-apply-all': !0,
                        className: `w-full max-w-sm rounded-md border border-red-500/60 bg-panel p-6 text-ink shadow-lg`,
                        children: [
                            (0, j.jsx)(`h2`, {
                                className: `text-sm font-semibold text-red-500`,
                                children: t(`confirm.themeAll.title`),
                            }),
                            (0, j.jsx)(`p`, {
                                'data-confirm-affected': !0,
                                className: `mt-2 text-xs text-muted`,
                                children: t(`confirm.themeAll.affected`, { count: J.cues.length }),
                            }),
                            (0, j.jsx)(`p`, {
                                className: `mt-2 rounded-sm border border-red-500/40 bg-red-500/10 px-2 py-1.5 text-xs text-red-500`,
                                children: t(`confirm.themeAll.warning`),
                            }),
                            (0, j.jsxs)(`p`, {
                                'data-confirm-overrides': !0,
                                className: `mt-2 text-xs text-muted`,
                                children: [
                                    t(`confirm.themeAll.overrides`, { count: pt.length }),
                                    pt.length > 0 &&
                                        (0, j.jsxs)(`span`, {
                                            className: `ml-1 text-ink`,
                                            children: [`#`, pt.slice(0, 8).join(`, #`), pt.length > 8 ? ` …` : ``],
                                        }),
                                ],
                            }),
                            (0, j.jsxs)(`div`, {
                                className: `mt-4 flex gap-2`,
                                children: [
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        autoFocus: !0,
                                        'data-confirm-cancel': !0,
                                        onClick: () => ce(null),
                                        className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
                                        children: t(`confirm.themeAll.cancel`),
                                    }),
                                    (0, j.jsx)(`button`, {
                                        type: `button`,
                                        'data-confirm-apply': !0,
                                        onClick: Pt,
                                        className: `rounded-sm border border-red-500/60 px-3 py-1.5 text-xs text-red-500 hover:bg-red-500/10`,
                                        children: t(`confirm.themeAll.confirm`),
                                    }),
                                ],
                            }),
                        ],
                    }),
                }),
            (0, j.jsx)(M, {
                open: g,
                onClose: () => _(!1),
                onStartTour: () => {
                    (_(!1), S(), we(!0));
                },
            }),
            Ce && (0, j.jsx)(ee, { onClose: () => we(!1) }),
        ],
    });
}
function ya() {
    let e = a(),
        [t, n] = (0, A.useState)(null),
        [i, o] = (0, A.useState)(!1),
        [s, c] = (0, A.useState)(!1),
        [l, u] = (0, A.useState)(0),
        d = Number(new URLSearchParams(r().url.split(`?`)[1] ?? ``).get(`project`));
    return (
        (0, A.useEffect)(() => {
            if (!Number.isInteger(d) || d <= 0) {
                o(!0);
                return;
            }
            let e = !1;
            return (
                c(!1),
                ha(T(d), _a)
                    .then((t) => {
                        e || n(t);
                    })
                    .catch((t) => {
                        e || (t instanceof ma ? c(!0) : o(!0));
                    }),
                () => {
                    e = !0;
                }
            );
        }, [d, l]),
        i
            ? (0, j.jsx)(xa, { message: e(`editor.notFound`) })
            : s
              ? (0, j.jsx)(xa, { message: e(`editor.loadTimeout`), onRetry: () => u((e) => e + 1) })
              : t
                ? (0, j.jsx)(va, { project: t }, t.id)
                : (0, j.jsx)(ba, {})
    );
}
function ba() {
    let e = a();
    return (0, j.jsxs)(`div`, {
        className: `flex h-screen flex-col overflow-hidden bg-surface text-ink`,
        'aria-busy': !0,
        children: [
            (0, j.jsx)(`div`, { className: `h-10 shrink-0 border-b border-line bg-panel` }),
            (0, j.jsxs)(`div`, {
                className: `flex min-h-0 flex-1 gap-1 p-1`,
                children: [
                    (0, j.jsx)(`div`, {
                        className: `h-full w-72 shrink-0 animate-pulse rounded-sm border border-line bg-panel/60`,
                    }),
                    (0, j.jsxs)(`div`, {
                        className: `flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1`,
                        children: [
                            (0, j.jsx)(`p`, { className: `text-sm text-muted`, children: e(`editor.loading`) }),
                            (0, j.jsx)(`div`, {
                                className: `h-1/2 w-full animate-pulse rounded-sm border border-line bg-panel/60`,
                            }),
                            (0, j.jsx)(`div`, {
                                className: `h-1/2 w-full animate-pulse rounded-sm border border-line bg-panel/60`,
                            }),
                        ],
                    }),
                    (0, j.jsx)(`div`, {
                        className: `h-full w-72 shrink-0 animate-pulse rounded-sm border border-line bg-panel/60`,
                    }),
                ],
            }),
        ],
    });
}
function xa({ message: e, onRetry: t }) {
    let r = a();
    return (0, j.jsxs)(`div`, {
        className: `flex h-screen flex-col items-center justify-center gap-3 bg-surface text-ink`,
        children: [
            (0, j.jsx)(`p`, { className: `text-sm text-muted`, children: e }),
            (0, j.jsxs)(`div`, {
                className: `flex items-center gap-3`,
                children: [
                    t &&
                        (0, j.jsx)(`button`, {
                            type: `button`,
                            'data-boot-retry': !0,
                            onClick: t,
                            className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                            children: r(`error.retry`),
                        }),
                    (0, j.jsx)(n, {
                        href: `/dashboard`,
                        className: `text-xs text-muted hover:text-ink`,
                        children: r(`editor.back`),
                    }),
                ],
            }),
        ],
    });
}
export { xa as EditorNotice, ya as default };
