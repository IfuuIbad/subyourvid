import { i as e, n as t, r as n, t as r } from './index.DNcttN5a-NK2c3WIt.js';
import { EditorNotice as i } from './EditorPage-Ci2PQppw.js';
import { t as a } from './jsx-runtime-BZi9cxqW.js';
var o = e(),
    s = a();
t(`<EditorNotice>`, () => {
    (n(`shows only the message and a back link with no onRetry`, () => {
        let e = (0, o.renderToString)((0, s.jsx)(i, { message: `Project not found.` }));
        (r(e).toContain(`Project not found.`), r(e).not.toContain(`data-boot-retry`));
    }),
        n(`shows a retry button when onRetry is given`, () => {
            let e = (0, o.renderToString)(
                (0, s.jsx)(i, { message: `This is taking longer than expected.`, onRetry: () => {} }),
            );
            (r(e).toContain(`This is taking longer than expected.`),
                r(e).toContain(`data-boot-retry`),
                r(e).toContain(`Try again`));
        }));
});
