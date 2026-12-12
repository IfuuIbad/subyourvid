import { n as e } from './rolldown-runtime-WkwZ5CU-.js';
import { a as t, n, o as r, t as i } from './app-BruFbVYY.js';
import {
    A as a,
    C as o,
    O as s,
    S as c,
    T as l,
    d as u,
    f as d,
    g as f,
    k as p,
    l as m,
    m as h,
    n as g,
    o as _,
    p as v,
    s as y,
    v as b,
    x,
    y as S,
} from './projectApi-CkmHwC9b.js';
import { t as C } from './jsx-runtime-BZi9cxqW.js';
var w = e(t(), 1),
    T = C();
function E({ hasProject: e, onUpload: t, onStartTour: n, onOpenLast: r, onSkip: i }) {
    let s = a();
    return (
        (0, w.useEffect)(() => {
            let e = (e) => {
                e.key === `Escape` && i();
            };
            return (window.addEventListener(`keydown`, e), () => window.removeEventListener(`keydown`, e));
        }),
        (0, T.jsxs)(`div`, {
            'data-welcome-splash': !0,
            role: `dialog`,
            'aria-label': `SubYourVid`,
            className: `fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-surface px-6 text-center text-ink`,
            children: [
                (0, T.jsx)(`button`, {
                    type: `button`,
                    'data-welcome-skip': !0,
                    onClick: i,
                    className: `absolute top-4 right-4 ${x}`,
                    children: s(`tour.skip`),
                }),
                (0, T.jsxs)(`div`, {
                    children: [
                        (0, T.jsx)(`h1`, { className: `text-3xl font-semibold`, children: `SubYourVid` }),
                        (0, T.jsx)(`p`, {
                            className: `mt-2 max-w-md text-sm text-muted`,
                            children: s(`welcome.tagline`),
                        }),
                    ],
                }),
                (0, T.jsxs)(`div`, {
                    className: `flex flex-col items-stretch gap-2`,
                    children: [
                        (0, T.jsx)(`button`, {
                            type: `button`,
                            'data-welcome-upload': !0,
                            onClick: t,
                            className: c,
                            children: s(`welcome.uploadFirst`),
                        }),
                        (0, T.jsx)(`button`, {
                            type: `button`,
                            'data-welcome-tour': !0,
                            onClick: n,
                            className: o,
                            children: s(`welcome.startTour`),
                        }),
                        e &&
                            (0, T.jsx)(`button`, {
                                type: `button`,
                                'data-welcome-last': !0,
                                onClick: r,
                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                children: s(`welcome.openLast`),
                            }),
                    ],
                }),
            ],
        })
    );
}
function D() {
    let e = a(),
        [t, n] = (0, w.useState)(!1),
        [i, o] = (0, w.useState)(null),
        [s, c] = (0, w.useState)(void 0),
        l = (0, w.useRef)(null),
        u = (e) => {
            ((l.current = e), c(void 0));
            let t = new XMLHttpRequest();
            (t.open(`POST`, `/api/projects`),
                (t.upload.onprogress = (e) => {
                    e.lengthComputable && o(Math.round((e.loaded / e.total) * 100));
                }),
                (t.onload = () => {
                    let e = {};
                    try {
                        e = JSON.parse(t.responseText);
                    } catch {}
                    t.status !== 201 || typeof e.id != `number`
                        ? (o(null), c(t.status))
                        : (f(), r.visit(`/editor?project=${e.id}`));
                }),
                (t.onerror = () => {
                    (o(null), c(null));
                }));
            let n = new FormData();
            (n.append(`video`, e), o(0), t.send(n));
        };
    return (0, T.jsxs)(`div`, {
        className: `space-y-2`,
        children: [
            (0, T.jsxs)(`label`, {
                'data-tour': `dropzone`,
                className: `flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-6 py-10 text-center transition-colors ${t ? `border-accent bg-accent/5` : `border-line hover:border-muted`}`,
                onDragOver: (e) => {
                    (e.preventDefault(), n(!0));
                },
                onDragLeave: () => n(!1),
                onDrop: (e) => {
                    (e.preventDefault(), n(!1));
                    let t = e.dataTransfer.files?.[0];
                    t && u(t);
                },
                children: [
                    (0, T.jsx)(`input`, {
                        type: `file`,
                        accept: `video/*`,
                        'data-upload-input': !0,
                        className: `sr-only`,
                        onChange: (e) => {
                            let t = e.target.files?.[0];
                            t && u(t);
                        },
                    }),
                    i === null
                        ? (0, T.jsxs)(T.Fragment, {
                              children: [
                                  (0, T.jsx)(`p`, {
                                      className: `text-sm font-medium text-ink`,
                                      children: e(`dashboard.dropTitle`),
                                  }),
                                  (0, T.jsx)(`p`, {
                                      className: `text-xs text-muted`,
                                      children: e(`dashboard.dropHint`),
                                  }),
                              ],
                          })
                        : (0, T.jsxs)(T.Fragment, {
                              children: [
                                  (0, T.jsx)(`p`, {
                                      className: `text-sm font-medium text-ink`,
                                      children: e(`dashboard.uploading`, { percent: i }),
                                  }),
                                  (0, T.jsx)(`div`, {
                                      className: `mt-1 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line`,
                                      children: (0, T.jsx)(`div`, {
                                          className: `h-full rounded-full bg-accent`,
                                          style: { width: `${i}%` },
                                      }),
                                  }),
                              ],
                          }),
                ],
            }),
            i === null &&
                s !== void 0 &&
                (0, T.jsxs)(`div`, {
                    className: `space-y-1 rounded-md border border-line bg-panel px-4 py-3 text-center`,
                    children: [
                        (0, T.jsx)(`p`, {
                            className: `text-xs font-medium text-red-500`,
                            children: e(`dashboard.uploadError`),
                        }),
                        (0, T.jsx)(`p`, { className: `text-xs text-muted`, children: e(d(s)) }),
                        l.current &&
                            (0, T.jsx)(`button`, {
                                type: `button`,
                                onClick: () => u(l.current),
                                className: `rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10`,
                                children: e(`dashboard.uploadRetry`),
                            }),
                    ],
                }),
        ],
    });
}
function O({ project: e }) {
    let [t, n] = (0, w.useState)(!1);
    return !e.thumbnailSrc || t
        ? (0, T.jsx)(`div`, {
              className: `flex aspect-video items-center justify-center rounded-sm bg-line/40 text-muted`,
              children: (0, T.jsxs)(`svg`, {
                  viewBox: `0 0 24 24`,
                  className: `h-6 w-6`,
                  fill: `none`,
                  stroke: `currentColor`,
                  strokeWidth: `1.5`,
                  children: [
                      (0, T.jsx)(`rect`, { x: `3`, y: `5`, width: `18`, height: `14`, rx: `1.5` }),
                      (0, T.jsx)(`path`, { d: `M8 9.5v5l4.5-2.5z`, fill: `currentColor`, stroke: `none` }),
                  ],
              }),
          })
        : (0, T.jsx)(`img`, {
              src: e.thumbnailSrc,
              alt: ``,
              loading: `lazy`,
              className: `aspect-video w-full rounded-sm object-cover`,
              onError: () => n(!0),
          });
}
function k({ onShowWelcome: e }) {
    let t = a(),
        [n, r] = (0, w.useState)(!1);
    return (0, T.jsxs)(`div`, {
        className: `relative`,
        children: [
            (0, T.jsx)(`button`, {
                type: `button`,
                'data-header-menu': !0,
                'aria-haspopup': `menu`,
                'aria-expanded': n,
                onClick: () => r((e) => !e),
                className: x,
                children: t(`header.menu`),
            }),
            n &&
                (0, T.jsx)(`div`, {
                    role: `menu`,
                    className: `absolute right-0 z-10 mt-1 min-w-max rounded-md border border-line bg-panel p-1 shadow-lg`,
                    children: (0, T.jsx)(`button`, {
                        type: `button`,
                        role: `menuitem`,
                        'data-welcome-show': !0,
                        onClick: () => {
                            (r(!1), e());
                        },
                        className: `block w-full rounded-sm px-2 py-1 text-left text-xs text-ink hover:bg-surface`,
                        children: t(`welcome.show`),
                    }),
                }),
        ],
    });
}
function A() {
    let e = a(),
        [t, o] = (0, w.useState)([]),
        [c, d] = (0, w.useState)(`loading`),
        [f, x] = (0, w.useState)(0),
        [C, A] = (0, w.useState)(!1),
        [j, M] = (0, w.useState)(!1);
    return (
        (0, w.useEffect)(() => {
            b() || A(!0);
        }, []),
        (0, w.useEffect)(() => {
            let e = !1;
            return (
                d(`loading`),
                g()
                    .then((t) => {
                        e || (o(t), d(`ready`));
                    })
                    .catch(() => {
                        e || (o([]), d(`error`));
                    }),
                () => {
                    e = !0;
                }
            );
        }, [f]),
        (0, T.jsxs)(T.Fragment, {
            children: [
                (0, T.jsx)(i, { title: e(`dashboard.title`) }),
                (0, T.jsxs)(`div`, {
                    className: `min-h-screen bg-surface text-ink`,
                    children: [
                        (0, T.jsxs)(`header`, {
                            className: `flex items-center justify-between border-b border-line bg-panel px-6 py-3`,
                            children: [
                                (0, T.jsx)(n, {
                                    href: `/`,
                                    className: `text-sm font-medium hover:text-accent`,
                                    children: `SubYourVid`,
                                }),
                                (0, T.jsxs)(`div`, {
                                    className: `flex items-center gap-2`,
                                    children: [
                                        (0, T.jsx)(s, {}),
                                        (0, T.jsx)(l, {}),
                                        (0, T.jsx)(k, { onShowWelcome: () => A(!0) }),
                                    ],
                                }),
                            ],
                        }),
                        (0, T.jsxs)(`main`, {
                            className: `mx-auto max-w-5xl space-y-6 px-6 py-8`,
                            children: [
                                (0, T.jsxs)(`div`, {
                                    className: `flex items-baseline justify-between`,
                                    children: [
                                        (0, T.jsx)(`h1`, {
                                            className: `text-xl font-medium`,
                                            children: e(`dashboard.title`),
                                        }),
                                        (0, T.jsx)(`p`, {
                                            className: `text-xs text-muted`,
                                            children:
                                                c === `loading`
                                                    ? e(`dashboard.loading`)
                                                    : c === `ready`
                                                      ? e(`dashboard.count`, { count: m(t.length, p()) })
                                                      : ``,
                                        }),
                                    ],
                                }),
                                (0, T.jsx)(D, {}),
                                c === `loading` &&
                                    (0, T.jsx)(`div`, {
                                        className: `grid gap-3 sm:grid-cols-2 lg:grid-cols-3`,
                                        'aria-hidden': !0,
                                        children: [0, 1, 2].map((e) =>
                                            (0, T.jsx)(
                                                `div`,
                                                {
                                                    className: `h-20 animate-pulse rounded-md border border-line bg-panel/60`,
                                                },
                                                e,
                                            ),
                                        ),
                                    }),
                                c === `error` &&
                                    (0, T.jsxs)(`div`, {
                                        className: `space-y-2 rounded-md border border-line px-6 py-8 text-center`,
                                        children: [
                                            (0, T.jsx)(`p`, {
                                                className: `text-sm font-medium text-ink`,
                                                children: e(`dashboard.loadError`),
                                            }),
                                            (0, T.jsx)(`button`, {
                                                type: `button`,
                                                onClick: () => x((e) => e + 1),
                                                className: `rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10`,
                                                children: e(`error.retry`),
                                            }),
                                        ],
                                    }),
                                c === `ready` &&
                                    t.length === 0 &&
                                    (0, T.jsxs)(`div`, {
                                        className: `rounded-md border border-dashed border-line px-6 py-10 text-center`,
                                        children: [
                                            (0, T.jsx)(`p`, {
                                                className: `text-sm font-medium text-ink`,
                                                children: e(`dashboard.emptyTitle`),
                                            }),
                                            (0, T.jsx)(`p`, {
                                                className: `mt-1 text-xs text-muted`,
                                                children: e(`dashboard.emptyHint`),
                                            }),
                                            (0, T.jsx)(`button`, {
                                                type: `button`,
                                                'data-tour-start': !0,
                                                onClick: () => {
                                                    (h(), M(!0));
                                                },
                                                className: `mt-3 inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                children: e(`tour.start`),
                                            }),
                                        ],
                                    }),
                                c === `ready` &&
                                    t.length > 0 &&
                                    (0, T.jsx)(`div`, {
                                        className: `grid gap-3 sm:grid-cols-2 lg:grid-cols-3`,
                                        children: t.map((e) =>
                                            (0, T.jsxs)(
                                                n,
                                                {
                                                    href: `/editor?project=${e.id}`,
                                                    className: `group rounded-md border border-line bg-panel p-4 hover:border-accent`,
                                                    children: [
                                                        (0, T.jsx)(O, { project: e }),
                                                        (0, T.jsx)(`h2`, {
                                                            className: `mt-3 text-sm font-medium group-hover:text-accent`,
                                                            children: e.name,
                                                        }),
                                                        (0, T.jsxs)(`p`, {
                                                            className: `mt-2 text-xs text-muted`,
                                                            children: [
                                                                u(_(e.fps, e.durationFrames)),
                                                                ` ·`,
                                                                ` `,
                                                                e.width,
                                                                `×`,
                                                                e.height,
                                                            ],
                                                        }),
                                                        (0, T.jsx)(`p`, {
                                                            className: `mt-1 text-xs text-muted`,
                                                            children: y(e.createdAt, p()),
                                                        }),
                                                    ],
                                                },
                                                e.id,
                                            ),
                                        ),
                                    }),
                            ],
                        }),
                    ],
                }),
                C &&
                    (0, T.jsx)(E, {
                        hasProject: t.length > 0,
                        onUpload: () => {
                            (S(), A(!1), document.querySelector(`[data-upload-input]`)?.click());
                        },
                        onStartTour: () => {
                            (S(), A(!1), h(), M(!0));
                        },
                        onOpenLast: () => {
                            (S(), A(!1), t[0] && r.visit(`/editor?project=${t[0].id}`));
                        },
                        onSkip: () => {
                            (S(), A(!1));
                        },
                    }),
                j && (0, T.jsx)(v, { onClose: () => M(!1) }),
            ],
        })
    );
}
export { O as ProjectThumbnail, A as default };
