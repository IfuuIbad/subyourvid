import { i as e, n as t, r as n, t as r } from './index.DNcttN5a-NK2c3WIt.js';
import { ProjectThumbnail as i } from './Dashboard-CWe04VI_.js';
import { t as a } from './jsx-runtime-BZi9cxqW.js';
var o = e(),
    s = a();
function c(e = {}) {
    return {
        id: 1,
        name: `Clip`,
        fps: { numerator: 30, denominator: 1 },
        width: 1920,
        height: 1080,
        durationFrames: 300,
        videoSrc: `/api/projects/1/video`,
        thumbnailSrc: `/api/projects/1/thumbnail`,
        createdAt: `2026-12-12`,
        ...e,
    };
}
t(`<ProjectThumbnail>`, () => {
    (n(`renders the thumbnail image when the project has one`, () => {
        let e = (0, o.renderToString)((0, s.jsx)(i, { project: c() }));
        (r(e).toContain(`<img`), r(e).toContain(`/api/projects/1/thumbnail`));
    }),
        n(`renders a placeholder when the project has no thumbnail`, () => {
            let e = (0, o.renderToString)((0, s.jsx)(i, { project: c({ thumbnailSrc: null }) }));
            (r(e).not.toContain(`<img`), r(e).toContain(`<svg`));
        }));
});
