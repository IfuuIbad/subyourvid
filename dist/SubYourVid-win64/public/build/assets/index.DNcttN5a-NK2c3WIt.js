import { t as e } from './rolldown-runtime-WkwZ5CU-.js';
import { a as t, i as n, s as r } from './app-BruFbVYY.js';
var i = e((e) => {
        var r = t(),
            i = n();
        function a(e) {
            var t = `https://react.dev/errors/` + e;
            if (1 < arguments.length) {
                t += `?args[]=` + encodeURIComponent(arguments[1]);
                for (var n = 2; n < arguments.length; n++) t += `&args[]=` + encodeURIComponent(arguments[n]);
            }
            return (
                `Minified React error #` +
                e +
                `; visit ` +
                t +
                ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
            );
        }
        var o = Symbol.for(`react.transitional.element`),
            s = Symbol.for(`react.portal`),
            c = Symbol.for(`react.fragment`),
            l = Symbol.for(`react.strict_mode`),
            u = Symbol.for(`react.profiler`),
            d = Symbol.for(`react.consumer`),
            f = Symbol.for(`react.context`),
            p = Symbol.for(`react.forward_ref`),
            m = Symbol.for(`react.suspense`),
            h = Symbol.for(`react.suspense_list`),
            g = Symbol.for(`react.memo`),
            _ = Symbol.for(`react.lazy`),
            v = Symbol.for(`react.scope`),
            y = Symbol.for(`react.activity`),
            b = Symbol.for(`react.legacy_hidden`),
            x = Symbol.for(`react.memo_cache_sentinel`),
            S = Symbol.for(`react.view_transition`),
            C = Symbol.for(`react.recoverable`),
            w = Symbol.iterator;
        function T(e) {
            return typeof e != `object` || !e
                ? null
                : ((e = (w && e[w]) || e[`@@iterator`]), typeof e == `function` ? e : null);
        }
        var ee = Symbol.for(`react.optimistic_key`),
            te = Array.isArray;
        function ne(e, t) {
            var n = e.length & 3,
                r = e.length - n,
                i = t;
            for (t = 0; t < r;) {
                var a =
                    (e.charCodeAt(t) & 255) |
                    ((e.charCodeAt(++t) & 255) << 8) |
                    ((e.charCodeAt(++t) & 255) << 16) |
                    ((e.charCodeAt(++t) & 255) << 24);
                (++t,
                    (a = (3432918353 * (a & 65535) + (((3432918353 * (a >>> 16)) & 65535) << 16)) | 0),
                    (a = (a << 15) | (a >>> 17)),
                    (a = (461845907 * (a & 65535) + (((461845907 * (a >>> 16)) & 65535) << 16)) | 0),
                    (i ^= a),
                    (i = (i << 13) | (i >>> 19)),
                    (i = (5 * (i & 65535) + (((5 * (i >>> 16)) & 65535) << 16)) | 0),
                    (i = (i & 65535) + 27492 + ((((i >>> 16) + 58964) & 65535) << 16)));
            }
            switch (((a = 0), n)) {
                case 3:
                    a ^= (e.charCodeAt(t + 2) & 255) << 16;
                case 2:
                    a ^= (e.charCodeAt(t + 1) & 255) << 8;
                case 1:
                    ((a ^= e.charCodeAt(t) & 255),
                        (a = (3432918353 * (a & 65535) + (((3432918353 * (a >>> 16)) & 65535) << 16)) | 0),
                        (a = (a << 15) | (a >>> 17)),
                        (i ^= (461845907 * (a & 65535) + (((461845907 * (a >>> 16)) & 65535) << 16)) | 0));
            }
            return (
                (i ^= e.length),
                (i ^= i >>> 16),
                (i = (2246822507 * (i & 65535) + (((2246822507 * (i >>> 16)) & 65535) << 16)) | 0),
                (i ^= i >>> 13),
                (i = (3266489909 * (i & 65535) + (((3266489909 * (i >>> 16)) & 65535) << 16)) | 0),
                (i ^ (i >>> 16)) >>> 0
            );
        }
        var E = Object.assign,
            D = Object.prototype.hasOwnProperty,
            O = RegExp(
                `^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`,
            ),
            re = {},
            k = {};
        function ie(e) {
            return D.call(k, e) ? !0 : D.call(re, e) ? !1 : O.test(e) ? (k[e] = !0) : ((re[e] = !0), !1);
        }
        var ae = new Set(
                `animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(
                    ` `,
                ),
            ),
            A = new Map([
                [`acceptCharset`, `accept-charset`],
                [`htmlFor`, `for`],
                [`httpEquiv`, `http-equiv`],
                [`crossOrigin`, `crossorigin`],
                [`accentHeight`, `accent-height`],
                [`alignmentBaseline`, `alignment-baseline`],
                [`arabicForm`, `arabic-form`],
                [`baselineShift`, `baseline-shift`],
                [`capHeight`, `cap-height`],
                [`clipPath`, `clip-path`],
                [`clipRule`, `clip-rule`],
                [`colorInterpolation`, `color-interpolation`],
                [`colorInterpolationFilters`, `color-interpolation-filters`],
                [`colorProfile`, `color-profile`],
                [`colorRendering`, `color-rendering`],
                [`dominantBaseline`, `dominant-baseline`],
                [`enableBackground`, `enable-background`],
                [`fillOpacity`, `fill-opacity`],
                [`fillRule`, `fill-rule`],
                [`floodColor`, `flood-color`],
                [`floodOpacity`, `flood-opacity`],
                [`fontFamily`, `font-family`],
                [`fontSize`, `font-size`],
                [`fontSizeAdjust`, `font-size-adjust`],
                [`fontStretch`, `font-stretch`],
                [`fontStyle`, `font-style`],
                [`fontVariant`, `font-variant`],
                [`fontWeight`, `font-weight`],
                [`glyphName`, `glyph-name`],
                [`glyphOrientationHorizontal`, `glyph-orientation-horizontal`],
                [`glyphOrientationVertical`, `glyph-orientation-vertical`],
                [`horizAdvX`, `horiz-adv-x`],
                [`horizOriginX`, `horiz-origin-x`],
                [`imageRendering`, `image-rendering`],
                [`letterSpacing`, `letter-spacing`],
                [`lightingColor`, `lighting-color`],
                [`markerEnd`, `marker-end`],
                [`markerMid`, `marker-mid`],
                [`markerStart`, `marker-start`],
                [`maskType`, `mask-type`],
                [`overlinePosition`, `overline-position`],
                [`overlineThickness`, `overline-thickness`],
                [`paintOrder`, `paint-order`],
                [`panose-1`, `panose-1`],
                [`pointerEvents`, `pointer-events`],
                [`renderingIntent`, `rendering-intent`],
                [`shapeRendering`, `shape-rendering`],
                [`stopColor`, `stop-color`],
                [`stopOpacity`, `stop-opacity`],
                [`strikethroughPosition`, `strikethrough-position`],
                [`strikethroughThickness`, `strikethrough-thickness`],
                [`strokeDasharray`, `stroke-dasharray`],
                [`strokeDashoffset`, `stroke-dashoffset`],
                [`strokeLinecap`, `stroke-linecap`],
                [`strokeLinejoin`, `stroke-linejoin`],
                [`strokeMiterlimit`, `stroke-miterlimit`],
                [`strokeOpacity`, `stroke-opacity`],
                [`strokeWidth`, `stroke-width`],
                [`textAnchor`, `text-anchor`],
                [`textDecoration`, `text-decoration`],
                [`textRendering`, `text-rendering`],
                [`transformOrigin`, `transform-origin`],
                [`underlinePosition`, `underline-position`],
                [`underlineThickness`, `underline-thickness`],
                [`unicodeBidi`, `unicode-bidi`],
                [`unicodeRange`, `unicode-range`],
                [`unitsPerEm`, `units-per-em`],
                [`vAlphabetic`, `v-alphabetic`],
                [`vHanging`, `v-hanging`],
                [`vIdeographic`, `v-ideographic`],
                [`vMathematical`, `v-mathematical`],
                [`vectorEffect`, `vector-effect`],
                [`vertAdvY`, `vert-adv-y`],
                [`vertOriginX`, `vert-origin-x`],
                [`vertOriginY`, `vert-origin-y`],
                [`wordSpacing`, `word-spacing`],
                [`writingMode`, `writing-mode`],
                [`xmlnsXlink`, `xmlns:xlink`],
                [`xHeight`, `x-height`],
            ]),
            j = /["'&<>]/;
        function M(e) {
            if (typeof e == `boolean` || typeof e == `number` || typeof e == `bigint`) return `` + e;
            e = `` + e;
            var t = j.exec(e);
            if (t) {
                var n = ``,
                    r,
                    i = 0;
                for (r = t.index; r < e.length; r++) {
                    switch (e.charCodeAt(r)) {
                        case 34:
                            t = `&quot;`;
                            break;
                        case 38:
                            t = `&amp;`;
                            break;
                        case 39:
                            t = `&#x27;`;
                            break;
                        case 60:
                            t = `&lt;`;
                            break;
                        case 62:
                            t = `&gt;`;
                            break;
                        default:
                            continue;
                    }
                    (i !== r && (n += e.slice(i, r)), (i = r + 1), (n += t));
                }
                e = i === r ? n : n + e.slice(i, r);
            }
            return e;
        }
        var oe = /([A-Z])/g,
            se = /^ms-/,
            N =
                /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
        function P(e) {
            return N.test(`` + e)
                ? `javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`
                : e;
        }
        var F = r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            ce = i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            le = { pending: !1, data: null, method: null, action: null },
            I = ce.d;
        ce.d = { f: I.f, r: I.r, D: ut, C: dt, L: ft, m: pt, X: ht, S: mt, M: gt };
        var ue = [],
            de = null,
            fe = /(<\/|<)(s)(cript)/gi;
        function pe(e, t, n, r) {
            return `` + t + (n === `s` ? `\\u0073` : `\\u0053`) + r;
        }
        function me(e, t, n, r, i) {
            return {
                idPrefix: e === void 0 ? `` : e,
                nextFormID: 0,
                streamingFormat: 0,
                bootstrapScriptContent: n,
                bootstrapScripts: r,
                bootstrapModules: i,
                instructions: 0,
                hasBody: !1,
                hasHtml: !1,
                unknownResources: {},
                dnsResources: {},
                connectResources: { default: {}, anonymous: {}, credentials: {} },
                imageResources: {},
                styleResources: {},
                scriptResources: {},
                moduleUnknownResources: {},
                moduleScriptResources: {},
            };
        }
        function he(e, t, n, r) {
            return { insertionMode: e, selectedValue: t, tagScope: n, viewTransition: r };
        }
        function ge(e, t, n) {
            var r = e.tagScope & -25;
            switch (t) {
                case `noscript`:
                    return he(2, null, r | 1, null);
                case `select`:
                    return he(2, n.value == null ? n.defaultValue : n.value, r, null);
                case `svg`:
                    return he(4, null, r, null);
                case `picture`:
                    return he(2, null, r | 2, null);
                case `math`:
                    return he(5, null, r, null);
                case `foreignObject`:
                    return he(2, null, r, null);
                case `table`:
                    return he(6, null, r, null);
                case `thead`:
                case `tbody`:
                case `tfoot`:
                    return he(7, null, r, null);
                case `colgroup`:
                    return he(9, null, r, null);
                case `tr`:
                    return he(8, null, r, null);
                case `head`:
                    if (2 > e.insertionMode) return he(3, null, r, null);
                    break;
                case `html`:
                    if (e.insertionMode === 0) return he(1, null, r, null);
            }
            return 6 <= e.insertionMode || 2 > e.insertionMode
                ? he(2, null, r, null)
                : e.viewTransition !== null || e.tagScope !== r
                  ? he(e.insertionMode, e.selectedValue, r, null)
                  : e;
        }
        function L(e) {
            return e === null
                ? null
                : {
                      update: e.update,
                      enter: `none`,
                      exit: `none`,
                      share: e.update,
                      parentEnter: `none`,
                      parentExit: `none`,
                      name: e.autoName,
                      autoName: e.autoName,
                      nameIdx: 0,
                  };
        }
        function _e(e, t) {
            return (
                t.tagScope & 32 && (e.instructions |= 128),
                he(t.insertionMode, t.selectedValue, t.tagScope | 12, L(t.viewTransition))
            );
        }
        function ve(e, t) {
            e = L(t.viewTransition);
            var n = t.tagScope | 16;
            return (e !== null && e.share !== `none` && (n |= 64), he(t.insertionMode, t.selectedValue, n, e));
        }
        function ye(e, t, n) {
            return ((e = `_` + e.idPrefix + `R_` + t), 0 < n && (e += `H` + n.toString(32)), e + `_`);
        }
        function be(e, t) {
            ((t = t.viewTransition),
                t !== null &&
                    (t.name !== `auto` &&
                        (R(e, `vt-name`, t.nameIdx === 0 ? t.name : t.name + `_` + t.nameIdx), t.nameIdx++),
                    R(e, `vt-update`, t.update),
                    t.enter !== `none` && R(e, `vt-enter`, t.enter),
                    t.exit !== `none` && R(e, `vt-exit`, t.exit),
                    t.share !== `none` && R(e, `vt-share`, t.share)));
        }
        var xe = new Map();
        function Se(e, t) {
            if (typeof t != `object`) throw Error(a(62));
            var n = !0,
                r;
            for (r in t)
                if (D.call(t, r)) {
                    var i = t[r];
                    if (i != null && typeof i != `boolean` && i !== ``) {
                        if (r.indexOf(`--`) === 0) {
                            var o = M(r);
                            i = M((`` + i).trim());
                        } else
                            ((o = xe.get(r)),
                                o === void 0 &&
                                    ((o = M(r.replace(oe, `-$1`).toLowerCase().replace(se, `-ms-`))), xe.set(r, o)),
                                (i =
                                    typeof i == `number`
                                        ? i === 0 || ae.has(r)
                                            ? `` + i
                                            : i + `px`
                                        : M((`` + i).trim())));
                        n ? ((n = !1), e.push(` style="`, o, `:`, i)) : e.push(`;`, o, `:`, i);
                    }
                }
            n || e.push(`"`);
        }
        function Ce(e, t, n) {
            n && typeof n != `function` && typeof n != `symbol` && e.push(` `, t, `=""`);
        }
        function R(e, t, n) {
            typeof n != `function` && typeof n != `symbol` && typeof n != `boolean` && e.push(` `, t, `="`, M(n), `"`);
        }
        var we = M(`javascript:throw new Error('React form unexpectedly submitted.')`);
        function Te(e, t) {
            (this.push(`<input type="hidden"`), Ee(e), R(this, `name`, t), R(this, `value`, e), this.push(`/>`));
        }
        function Ee(e) {
            if (typeof e != `string`) throw Error(a(480));
        }
        function De(e, t) {
            if (typeof t.$$FORM_ACTION == `function`) {
                var n = e.nextFormID++;
                e = e.idPrefix + n;
                try {
                    var r = t.$$FORM_ACTION(e);
                    return (r && r.data?.forEach(Ee), r);
                } catch (e) {
                    if (typeof e == `object` && e && typeof e.then == `function`) throw e;
                }
            }
            return null;
        }
        function Oe(e, t, n, r, i, a, o, s) {
            var c = null;
            if (typeof r == `function`) {
                var l = De(t, r);
                l === null
                    ? (e.push(` `, `formAction`, `="`, we, `"`), (o = a = i = r = s = null), je(t, n))
                    : ((s = l.name),
                      (r = l.action || ``),
                      (i = l.encType),
                      (a = l.method),
                      (o = l.target),
                      (c = l.data));
            }
            return (
                s != null && z(e, `name`, s),
                r != null && z(e, `formAction`, r),
                i != null && z(e, `formEncType`, i),
                a != null && z(e, `formMethod`, a),
                o != null && z(e, `formTarget`, o),
                c
            );
        }
        function z(e, t, n) {
            switch (t) {
                case `className`:
                    R(e, `class`, n);
                    break;
                case `tabIndex`:
                    R(e, `tabindex`, n);
                    break;
                case `dir`:
                case `role`:
                case `viewBox`:
                case `width`:
                case `height`:
                    R(e, t, n);
                    break;
                case `style`:
                    Se(e, n);
                    break;
                case `src`:
                case `href`:
                    if (n === ``) break;
                case `action`:
                case `formAction`:
                    if (n == null || typeof n == `function` || typeof n == `symbol` || typeof n == `boolean`) break;
                    ((n = P(`` + n)), e.push(` `, t, `="`, M(n), `"`));
                    break;
                case `defaultValue`:
                case `defaultChecked`:
                case `innerHTML`:
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `ref`:
                    break;
                case `autoFocus`:
                case `multiple`:
                case `muted`:
                    Ce(e, t.toLowerCase(), n);
                    break;
                case `xlinkHref`:
                    if (typeof n == `function` || typeof n == `symbol` || typeof n == `boolean`) break;
                    ((n = P(`` + n)), e.push(` `, `xlink:href`, `="`, M(n), `"`));
                    break;
                case `contentEditable`:
                case `spellCheck`:
                case `draggable`:
                case `value`:
                case `autoReverse`:
                case `externalResourcesRequired`:
                case `focusable`:
                case `preserveAlpha`:
                    typeof n != `function` && typeof n != `symbol` && e.push(` `, t, `="`, M(n), `"`);
                    break;
                case `inert`:
                case `allowFullScreen`:
                case `async`:
                case `autoPlay`:
                case `controls`:
                case `credentialless`:
                case `default`:
                case `defer`:
                case `disabled`:
                case `disablePictureInPicture`:
                case `disableRemotePlayback`:
                case `formNoValidate`:
                case `hidden`:
                case `loop`:
                case `noModule`:
                case `noValidate`:
                case `open`:
                case `playsInline`:
                case `readOnly`:
                case `required`:
                case `reversed`:
                case `scoped`:
                case `seamless`:
                case `itemScope`:
                    n && typeof n != `function` && typeof n != `symbol` && e.push(` `, t, `=""`);
                    break;
                case `capture`:
                case `download`:
                    !0 === n
                        ? e.push(` `, t, `=""`)
                        : !1 !== n && typeof n != `function` && typeof n != `symbol` && e.push(` `, t, `="`, M(n), `"`);
                    break;
                case `cols`:
                case `rows`:
                case `size`:
                case `span`:
                    typeof n != `function` &&
                        typeof n != `symbol` &&
                        !isNaN(n) &&
                        1 <= n &&
                        e.push(` `, t, `="`, M(n), `"`);
                    break;
                case `rowSpan`:
                case `start`:
                    typeof n == `function` || typeof n == `symbol` || isNaN(n) || e.push(` `, t, `="`, M(n), `"`);
                    break;
                case `xlinkActuate`:
                    R(e, `xlink:actuate`, n);
                    break;
                case `xlinkArcrole`:
                    R(e, `xlink:arcrole`, n);
                    break;
                case `xlinkRole`:
                    R(e, `xlink:role`, n);
                    break;
                case `xlinkShow`:
                    R(e, `xlink:show`, n);
                    break;
                case `xlinkTitle`:
                    R(e, `xlink:title`, n);
                    break;
                case `xlinkType`:
                    R(e, `xlink:type`, n);
                    break;
                case `xmlBase`:
                    R(e, `xml:base`, n);
                    break;
                case `xmlLang`:
                    R(e, `xml:lang`, n);
                    break;
                case `xmlSpace`:
                    R(e, `xml:space`, n);
                    break;
                default:
                    if (
                        (!(2 < t.length) || (t[0] !== `o` && t[0] !== `O`) || (t[1] !== `n` && t[1] !== `N`)) &&
                        ((t = A.get(t) || t), ie(t))
                    ) {
                        switch (typeof n) {
                            case `function`:
                            case `symbol`:
                                return;
                            case `boolean`:
                                var r = t.toLowerCase().slice(0, 5);
                                if (r !== `data-` && r !== `aria-`) return;
                        }
                        e.push(` `, t, `="`, M(n), `"`);
                    }
            }
        }
        function ke(e, t, n) {
            if (t != null) {
                if (n != null) throw Error(a(60));
                if (typeof t != `object` || !(`__html` in t)) throw Error(a(61));
                ((t = t.__html), t != null && e.push(`` + t));
            }
        }
        function Ae(e) {
            var t = ``;
            return (
                r.Children.forEach(e, function (e) {
                    e != null && (t += e);
                }),
                t
            );
        }
        function je(e, t) {
            if (!(e.instructions & 16)) {
                e.instructions |= 16;
                var n = t.preamble,
                    r = t.bootstrapChunks;
                (n.htmlChunks || n.headChunks) && r.length === 0
                    ? (r.push(t.startInlineScript),
                      ct(r, e),
                      r.push(
                          `>`,
                          `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`,
                          `<\/script>`,
                      ))
                    : r.unshift(
                          t.startInlineScript,
                          `>`,
                          `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`,
                          `<\/script>`,
                      );
            }
        }
        function Me(e, t) {
            for (var n in (e.push(He(`link`)), t))
                if (D.call(t, n)) {
                    var r = t[n];
                    if (r != null)
                        switch (n) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                throw Error(a(399, `link`));
                            default:
                                z(e, n, r);
                        }
                }
            return (e.push(`/>`), null);
        }
        var Ne = /(<\/|<)(s)(tyle)/gi;
        function Pe(e, t, n, r) {
            return `` + t + (n === `s` ? `\\73 ` : `\\53 `) + r;
        }
        function Fe(e, t, n, r) {
            for (var i in (e.push(He(n)), t))
                if (D.call(t, i)) {
                    var o = t[i];
                    if (o != null)
                        switch (i) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                throw Error(a(399, n));
                            default:
                                z(e, i, o);
                        }
                }
            return (be(e, r), e.push(`/>`), null);
        }
        function Ie(e, t) {
            e.push(He(`title`));
            var n = null,
                r = null,
                i;
            for (i in t)
                if (D.call(t, i)) {
                    var a = t[i];
                    if (a != null)
                        switch (i) {
                            case `children`:
                                n = a;
                                break;
                            case `dangerouslySetInnerHTML`:
                                r = a;
                                break;
                            default:
                                z(e, i, a);
                        }
                }
            return (
                e.push(`>`),
                (t = Array.isArray(n) ? (2 > n.length ? n[0] : null) : n),
                typeof t != `function` && typeof t != `symbol` && t != null && e.push(M(`` + t)),
                ke(e, r, n),
                e.push(Ge(`title`)),
                null
            );
        }
        function Le(e, t) {
            e.push(He(`script`));
            var n = null,
                r = null,
                i;
            for (i in t)
                if (D.call(t, i)) {
                    var a = t[i];
                    if (a != null)
                        switch (i) {
                            case `children`:
                                n = a;
                                break;
                            case `dangerouslySetInnerHTML`:
                                r = a;
                                break;
                            default:
                                z(e, i, a);
                        }
                }
            return (
                e.push(`>`),
                ke(e, r, n),
                typeof n == `string` && e.push((`` + n).replace(fe, pe)),
                e.push(Ge(`script`)),
                null
            );
        }
        function Re(e, t, n, r) {
            e.push(He(n));
            var i = (n = null),
                a;
            for (a in t)
                if (D.call(t, a)) {
                    var o = t[a];
                    if (o != null)
                        switch (a) {
                            case `children`:
                                n = o;
                                break;
                            case `dangerouslySetInnerHTML`:
                                i = o;
                                break;
                            default:
                                z(e, a, o);
                        }
                }
            return (be(e, r), e.push(`>`), ke(e, i, n), n);
        }
        function ze(e, t, n, r) {
            e.push(He(n));
            var i = (n = null),
                a;
            for (a in t)
                if (D.call(t, a)) {
                    var o = t[a];
                    if (o != null)
                        switch (a) {
                            case `children`:
                                n = o;
                                break;
                            case `dangerouslySetInnerHTML`:
                                i = o;
                                break;
                            default:
                                z(e, a, o);
                        }
                }
            return (be(e, r), e.push(`>`), ke(e, i, n), typeof n == `string` ? (e.push(M(n)), null) : n);
        }
        var Be = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/,
            Ve = new Map();
        function He(e) {
            var t = Ve.get(e);
            if (t === void 0) {
                if (!Be.test(e)) throw Error(a(65, e));
                ((t = `<` + e), Ve.set(e, t));
            }
            return t;
        }
        function Ue(e, t, n, r, i, o, s, c, l) {
            switch (t) {
                case `div`:
                case `span`:
                case `svg`:
                case `path`:
                    break;
                case `a`:
                    e.push(He(`a`));
                    var u = null,
                        d = null,
                        f;
                    for (f in n)
                        if (D.call(n, f)) {
                            var p = n[f];
                            if (p != null)
                                switch (f) {
                                    case `children`:
                                        u = p;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        d = p;
                                        break;
                                    case `href`:
                                        p === `` ? R(e, `href`, ``) : z(e, f, p);
                                        break;
                                    default:
                                        z(e, f, p);
                                }
                        }
                    if ((be(e, c), e.push(`>`), ke(e, d, u), typeof u == `string`)) {
                        e.push(M(u));
                        var m = null;
                    } else m = u;
                    return m;
                case `g`:
                case `p`:
                case `li`:
                    break;
                case `select`:
                    e.push(He(`select`));
                    var h = null,
                        g = null,
                        _;
                    for (_ in n)
                        if (D.call(n, _)) {
                            var v = n[_];
                            if (v != null)
                                switch (_) {
                                    case `children`:
                                        h = v;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        g = v;
                                        break;
                                    case `defaultValue`:
                                    case `value`:
                                        break;
                                    default:
                                        z(e, _, v);
                                }
                        }
                    return (be(e, c), e.push(`>`), ke(e, g, h), h);
                case `option`:
                    var y = c.selectedValue;
                    e.push(He(`option`));
                    var b = null,
                        x = null,
                        S = null,
                        C = null,
                        w;
                    for (w in n)
                        if (D.call(n, w)) {
                            var T = n[w];
                            if (T != null)
                                switch (w) {
                                    case `children`:
                                        b = T;
                                        break;
                                    case `selected`:
                                        S = T;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        C = T;
                                        break;
                                    case `value`:
                                        x = T;
                                    default:
                                        z(e, w, T);
                                }
                        }
                    if (y != null) {
                        var ee = x === null ? Ae(b) : `` + x;
                        if (te(y)) {
                            for (var ne = 0; ne < y.length; ne++)
                                if (`` + y[ne] === ee) {
                                    e.push(` selected=""`);
                                    break;
                                }
                        } else `` + y === ee && e.push(` selected=""`);
                    } else S && e.push(` selected=""`);
                    return (e.push(`>`), ke(e, C, b), b);
                case `textarea`:
                    e.push(He(`textarea`));
                    var O = null,
                        re = null,
                        k = null,
                        ae;
                    for (ae in n)
                        if (D.call(n, ae)) {
                            var A = n[ae];
                            if (A != null)
                                switch (ae) {
                                    case `children`:
                                        k = A;
                                        break;
                                    case `value`:
                                        O = A;
                                        break;
                                    case `defaultValue`:
                                        re = A;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(91));
                                    default:
                                        z(e, ae, A);
                                }
                        }
                    if ((O === null && re !== null && (O = re), be(e, c), e.push(`>`), k != null)) {
                        if (O != null) throw Error(a(92));
                        if (te(k)) {
                            if (1 < k.length) throw Error(a(93));
                            O = `` + k[0];
                        }
                        O = `` + k;
                    }
                    return (
                        typeof O == `string` &&
                            O[0] ===
                                `
` &&
                            e.push(`
`),
                        O !== null && e.push(M(`` + O)),
                        null
                    );
                case `input`:
                    e.push(He(`input`));
                    var j = null,
                        oe = null,
                        se = null,
                        N = null,
                        F = null,
                        ce = null,
                        le = null,
                        I = null,
                        de = null,
                        fe;
                    for (fe in n)
                        if (D.call(n, fe)) {
                            var pe = n[fe];
                            if (pe != null)
                                switch (fe) {
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(399, `input`));
                                    case `name`:
                                        j = pe;
                                        break;
                                    case `formAction`:
                                        oe = pe;
                                        break;
                                    case `formEncType`:
                                        se = pe;
                                        break;
                                    case `formMethod`:
                                        N = pe;
                                        break;
                                    case `formTarget`:
                                        F = pe;
                                        break;
                                    case `defaultChecked`:
                                        de = pe;
                                        break;
                                    case `defaultValue`:
                                        le = pe;
                                        break;
                                    case `checked`:
                                        I = pe;
                                        break;
                                    case `value`:
                                        ce = pe;
                                        break;
                                    default:
                                        z(e, fe, pe);
                                }
                        }
                    var me = Oe(e, r, i, oe, se, N, F, j);
                    return (
                        I === null ? de !== null && Ce(e, `checked`, de) : Ce(e, `checked`, I),
                        ce === null ? le !== null && z(e, `value`, le) : z(e, `value`, ce),
                        be(e, c),
                        e.push(`/>`),
                        me?.forEach(Te, e),
                        null
                    );
                case `button`:
                    e.push(He(`button`));
                    var he = null,
                        ge = null,
                        L = null,
                        _e = null,
                        ve = null,
                        ye = null,
                        xe = null,
                        Ee;
                    for (Ee in n)
                        if (D.call(n, Ee)) {
                            var Be = n[Ee];
                            if (Be != null)
                                switch (Ee) {
                                    case `children`:
                                        he = Be;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        ge = Be;
                                        break;
                                    case `name`:
                                        L = Be;
                                        break;
                                    case `formAction`:
                                        _e = Be;
                                        break;
                                    case `formEncType`:
                                        ve = Be;
                                        break;
                                    case `formMethod`:
                                        ye = Be;
                                        break;
                                    case `formTarget`:
                                        xe = Be;
                                        break;
                                    default:
                                        z(e, Ee, Be);
                                }
                        }
                    var Ve = Oe(e, r, i, _e, ve, ye, xe, L);
                    if ((be(e, c), e.push(`>`), Ve?.forEach(Te, e), ke(e, ge, he), typeof he == `string`)) {
                        e.push(M(he));
                        var Ue = null;
                    } else Ue = he;
                    return Ue;
                case `form`:
                    e.push(He(`form`));
                    var We = null,
                        Ke = null,
                        qe = null,
                        Je = null,
                        Ye = null,
                        Xe = null,
                        B;
                    for (B in n)
                        if (D.call(n, B)) {
                            var Ze = n[B];
                            if (Ze != null)
                                switch (B) {
                                    case `children`:
                                        We = Ze;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        Ke = Ze;
                                        break;
                                    case `action`:
                                        qe = Ze;
                                        break;
                                    case `encType`:
                                        Je = Ze;
                                        break;
                                    case `method`:
                                        Ye = Ze;
                                        break;
                                    case `target`:
                                        Xe = Ze;
                                        break;
                                    default:
                                        z(e, B, Ze);
                                }
                        }
                    var Qe = null,
                        $e = null;
                    if (typeof qe == `function`) {
                        var V = De(r, qe);
                        V === null
                            ? (e.push(` `, `action`, `="`, we, `"`), (Xe = Ye = Je = qe = null), je(r, i))
                            : ((qe = V.action || ``),
                              (Je = V.encType),
                              (Ye = V.method),
                              (Xe = V.target),
                              (Qe = V.data),
                              ($e = V.name));
                    }
                    if (
                        (qe != null && z(e, `action`, qe),
                        Je != null && z(e, `encType`, Je),
                        Ye != null && z(e, `method`, Ye),
                        Xe != null && z(e, `target`, Xe),
                        be(e, c),
                        e.push(`>`),
                        $e !== null &&
                            (e.push(`<input type="hidden"`), R(e, `name`, $e), e.push(`/>`), Qe?.forEach(Te, e)),
                        ke(e, Ke, We),
                        typeof We == `string`)
                    ) {
                        e.push(M(We));
                        var et = null;
                    } else et = We;
                    return et;
                case `menuitem`:
                    for (var tt in (e.push(He(`menuitem`)), n))
                        if (D.call(n, tt)) {
                            var H = n[tt];
                            if (H != null)
                                switch (tt) {
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(400));
                                    default:
                                        z(e, tt, H);
                                }
                        }
                    return (be(e, c), e.push(`>`), null);
                case `object`:
                    e.push(He(`object`));
                    var nt = null,
                        rt = null,
                        U;
                    for (U in n)
                        if (D.call(n, U)) {
                            var it = n[U];
                            if (it != null)
                                switch (U) {
                                    case `children`:
                                        nt = it;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        rt = it;
                                        break;
                                    case `data`:
                                        var at = P(`` + it);
                                        if (at === ``) break;
                                        e.push(` `, `data`, `="`, M(at), `"`);
                                        break;
                                    default:
                                        z(e, U, it);
                                }
                        }
                    if ((be(e, c), e.push(`>`), ke(e, rt, nt), typeof nt == `string`)) {
                        e.push(M(nt));
                        var ot = null;
                    } else ot = nt;
                    return ot;
                case `title`:
                    var st = c.tagScope & 1,
                        ct = c.tagScope & 4;
                    if (c.insertionMode === 4 || st || n.itemProp != null) var lt = Ie(e, n);
                    else ct ? (lt = null) : (Ie(i.hoistableChunks, n), (lt = void 0));
                    return lt;
                case `link`:
                    var W = c.tagScope & 1,
                        G = c.tagScope & 4,
                        ut = n.rel,
                        dt = n.href,
                        ft = n.precedence;
                    if (
                        c.insertionMode === 4 ||
                        W ||
                        n.itemProp != null ||
                        typeof ut != `string` ||
                        typeof dt != `string` ||
                        dt === ``
                    ) {
                        Me(e, n);
                        var pt = null;
                    } else if (n.rel === `stylesheet`) {
                        if (typeof ft != `string` || n.disabled != null || n.onLoad || n.onError) pt = Me(e, n);
                        else {
                            var mt = i.styles.get(ft),
                                ht = r.styleResources.hasOwnProperty(dt) ? r.styleResources[dt] : void 0;
                            if (ht !== null) {
                                ((r.styleResources[dt] = null),
                                    mt ||
                                        ((mt = { precedence: M(ft), rules: [], hrefs: [], sheets: new Map() }),
                                        i.styles.set(ft, mt)));
                                var gt = {
                                    state: 0,
                                    props: E({}, n, { 'data-precedence': n.precedence, precedence: null }),
                                };
                                if (ht) {
                                    ht.length === 2 && _t(gt.props, ht);
                                    var yt = i.preloads.stylesheets.get(dt);
                                    yt && 0 < yt.length ? (yt.length = 0) : (gt.state = 1);
                                }
                                (mt.sheets.set(dt, gt), s && s.stylesheets.add(gt));
                            } else if (mt) {
                                var bt = mt.sheets.get(dt);
                                bt && s && s.stylesheets.add(bt);
                            }
                            (l && e.push(`<!-- -->`), (pt = null));
                        }
                    } else
                        n.onLoad || n.onError
                            ? (pt = Me(e, n))
                            : (l && e.push(`<!-- -->`), (pt = G ? null : Me(i.hoistableChunks, n)));
                    return pt;
                case `script`:
                    var xt = c.tagScope & 1,
                        St = n.async;
                    if (
                        typeof n.src != `string` ||
                        !n.src ||
                        !St ||
                        typeof St == `function` ||
                        typeof St == `symbol` ||
                        n.onLoad ||
                        n.onError ||
                        c.insertionMode === 4 ||
                        xt ||
                        n.itemProp != null
                    )
                        var Ct = Le(e, n);
                    else {
                        var wt = n.src;
                        if (n.type === `module`)
                            var Tt = r.moduleScriptResources,
                                Et = i.preloads.moduleScripts;
                        else ((Tt = r.scriptResources), (Et = i.preloads.scripts));
                        var Dt = Tt.hasOwnProperty(wt) ? Tt[wt] : void 0;
                        if (Dt !== null) {
                            Tt[wt] = null;
                            var Ot = n;
                            if (Dt) {
                                Dt.length === 2 && ((Ot = E({}, n)), _t(Ot, Dt));
                                var kt = Et.get(wt);
                                kt && (kt.length = 0);
                            }
                            var At = [];
                            (i.scripts.add(At), Le(At, Ot));
                        }
                        (l && e.push(`<!-- -->`), (Ct = null));
                    }
                    return Ct;
                case `style`:
                    var jt = c.tagScope & 1,
                        Mt = n.precedence,
                        Nt = n.href,
                        Pt = n.nonce;
                    if (
                        c.insertionMode === 4 ||
                        jt ||
                        n.itemProp != null ||
                        typeof Mt != `string` ||
                        typeof Nt != `string` ||
                        Nt === ``
                    ) {
                        e.push(He(`style`));
                        var Ft = null,
                            It = null,
                            Lt;
                        for (Lt in n)
                            if (D.call(n, Lt)) {
                                var Rt = n[Lt];
                                if (Rt != null)
                                    switch (Lt) {
                                        case `children`:
                                            Ft = Rt;
                                            break;
                                        case `dangerouslySetInnerHTML`:
                                            It = Rt;
                                            break;
                                        default:
                                            z(e, Lt, Rt);
                                    }
                            }
                        e.push(`>`);
                        var zt = Array.isArray(Ft) ? (2 > Ft.length ? Ft[0] : null) : Ft;
                        (typeof zt != `function` &&
                            typeof zt != `symbol` &&
                            zt != null &&
                            e.push((`` + zt).replace(Ne, Pe)),
                            ke(e, It, Ft),
                            e.push(Ge(`style`)));
                        var Bt = null;
                    } else {
                        var Vt = i.styles.get(Mt);
                        if ((r.styleResources.hasOwnProperty(Nt) ? r.styleResources[Nt] : void 0) !== null) {
                            ((r.styleResources[Nt] = null),
                                Vt ||
                                    ((Vt = { precedence: M(Mt), rules: [], hrefs: [], sheets: new Map() }),
                                    i.styles.set(Mt, Vt)));
                            var Ht = i.nonce.style;
                            if (!Ht || Ht === Pt) {
                                Vt.hrefs.push(M(Nt));
                                var Ut = Vt.rules,
                                    Wt = null,
                                    Gt = null,
                                    Kt;
                                for (Kt in n)
                                    if (D.call(n, Kt)) {
                                        var qt = n[Kt];
                                        if (qt != null)
                                            switch (Kt) {
                                                case `children`:
                                                    Wt = qt;
                                                    break;
                                                case `dangerouslySetInnerHTML`:
                                                    Gt = qt;
                                            }
                                    }
                                var K = Array.isArray(Wt) ? (2 > Wt.length ? Wt[0] : null) : Wt;
                                (typeof K != `function` &&
                                    typeof K != `symbol` &&
                                    K != null &&
                                    Ut.push((`` + K).replace(Ne, Pe)),
                                    ke(Ut, Gt, Wt));
                            }
                        }
                        (Vt && s && s.styles.add(Vt), l && e.push(`<!-- -->`), (Bt = void 0));
                    }
                    return Bt;
                case `meta`:
                    var Jt = c.tagScope & 1,
                        Yt = c.tagScope & 4;
                    if (c.insertionMode === 4 || Jt || n.itemProp != null) var Xt = Fe(e, n, `meta`, c);
                    else
                        (l && e.push(`<!-- -->`),
                            (Xt = Yt
                                ? null
                                : typeof n.charSet == `string`
                                  ? Fe(i.charsetChunks, n, `meta`, c)
                                  : n.name === `viewport`
                                    ? Fe(i.viewportChunks, n, `meta`, c)
                                    : Fe(i.hoistableChunks, n, `meta`, c)));
                    return Xt;
                case `listing`:
                case `pre`:
                    e.push(He(t));
                    var Zt = null,
                        Qt = null,
                        $t;
                    for ($t in n)
                        if (D.call(n, $t)) {
                            var en = n[$t];
                            if (en != null)
                                switch ($t) {
                                    case `children`:
                                        Zt = en;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        Qt = en;
                                        break;
                                    default:
                                        z(e, $t, en);
                                }
                        }
                    if ((be(e, c), e.push(`>`), Qt != null)) {
                        if (Zt != null) throw Error(a(60));
                        if (typeof Qt != `object` || !(`__html` in Qt)) throw Error(a(61));
                        var tn = Qt.__html;
                        tn != null &&
                            (typeof tn == `string` &&
                            0 < tn.length &&
                            tn[0] ===
                                `
`
                                ? e.push(
                                      `
`,
                                      tn,
                                  )
                                : e.push(`` + tn));
                    }
                    return (
                        typeof Zt == `string` &&
                            Zt[0] ===
                                `
` &&
                            e.push(`
`),
                        Zt
                    );
                case `img`:
                    var nn = c.tagScope & 3,
                        rn = n.src,
                        q = n.srcSet;
                    if (
                        !(
                            n.loading === `lazy` ||
                            (!rn && !q) ||
                            (typeof rn != `string` && rn != null) ||
                            (typeof q != `string` && q != null) ||
                            n.fetchPriority === `low` ||
                            nn
                        ) &&
                        (typeof rn != `string` ||
                            rn[4] !== `:` ||
                            (rn[0] !== `d` && rn[0] !== `D`) ||
                            (rn[1] !== `a` && rn[1] !== `A`) ||
                            (rn[2] !== `t` && rn[2] !== `T`) ||
                            (rn[3] !== `a` && rn[3] !== `A`)) &&
                        (typeof q != `string` ||
                            q[4] !== `:` ||
                            (q[0] !== `d` && q[0] !== `D`) ||
                            (q[1] !== `a` && q[1] !== `A`) ||
                            (q[2] !== `t` && q[2] !== `T`) ||
                            (q[3] !== `a` && q[3] !== `A`))
                    ) {
                        s !== null && c.tagScope & 64 && (s.suspenseyImages = !0);
                        var an = typeof n.sizes == `string` ? n.sizes : void 0,
                            on = q
                                ? q +
                                  `
` +
                                  (an || ``)
                                : rn,
                            sn = i.preloads.images,
                            cn = sn.get(on);
                        if (cn)
                            (n.fetchPriority === `high` || 10 > i.highImagePreloads.size) &&
                                (sn.delete(on), i.highImagePreloads.add(cn));
                        else if (!r.imageResources.hasOwnProperty(on)) {
                            r.imageResources[on] = ue;
                            var ln = n.crossOrigin,
                                un = typeof ln == `string` ? (ln === `use-credentials` ? ln : ``) : void 0,
                                dn = i.headers,
                                fn;
                            dn &&
                            0 < dn.remainingCapacity &&
                            typeof n.srcSet != `string` &&
                            (n.fetchPriority === `high` || 500 > dn.highImagePreloads.length) &&
                            ((fn = vt(rn, `image`, {
                                imageSrcSet: n.srcSet,
                                imageSizes: n.sizes,
                                crossOrigin: un,
                                integrity: n.integrity,
                                nonce: n.nonce,
                                type: n.type,
                                fetchPriority: n.fetchPriority,
                                referrerPolicy: n.referrerPolicy,
                            })),
                            0 <= (dn.remainingCapacity -= fn.length + 2))
                                ? ((i.resets.image[on] = ue),
                                  dn.highImagePreloads && (dn.highImagePreloads += `, `),
                                  (dn.highImagePreloads += fn))
                                : ((cn = []),
                                  Me(cn, {
                                      rel: `preload`,
                                      as: `image`,
                                      href: q ? void 0 : rn,
                                      imageSrcSet: q,
                                      imageSizes: an,
                                      crossOrigin: un,
                                      integrity: n.integrity,
                                      type: n.type,
                                      fetchPriority: n.fetchPriority,
                                      referrerPolicy: n.referrerPolicy,
                                  }),
                                  n.fetchPriority === `high` || 10 > i.highImagePreloads.size
                                      ? i.highImagePreloads.add(cn)
                                      : (i.bulkPreloads.add(cn), sn.set(on, cn)));
                        }
                    }
                    return Fe(e, n, `img`, c);
                case `base`:
                case `area`:
                case `br`:
                case `col`:
                case `embed`:
                case `hr`:
                case `keygen`:
                case `param`:
                case `source`:
                case `track`:
                case `wbr`:
                    return Fe(e, n, t, c);
                case `annotation-xml`:
                case `color-profile`:
                case `font-face`:
                case `font-face-src`:
                case `font-face-uri`:
                case `font-face-format`:
                case `font-face-name`:
                case `missing-glyph`:
                    break;
                case `head`:
                    if (2 > c.insertionMode) {
                        var pn = o || i.preamble;
                        if (pn.headChunks) throw Error(a(545, '`<head>`'));
                        (o !== null && e.push(`<!--head-->`), (pn.headChunks = []));
                        var mn = Re(pn.headChunks, n, `head`, c);
                    } else mn = ze(e, n, `head`, c);
                    return mn;
                case `body`:
                    if (2 > c.insertionMode) {
                        var hn = o || i.preamble;
                        if (hn.bodyChunks) throw Error(a(545, '`<body>`'));
                        (o !== null && e.push(`<!--body-->`), (hn.bodyChunks = []));
                        var gn = Re(hn.bodyChunks, n, `body`, c);
                    } else gn = ze(e, n, `body`, c);
                    return gn;
                case `html`:
                    if (c.insertionMode === 0) {
                        var _n = o || i.preamble;
                        if (_n.htmlChunks) throw Error(a(545, '`<html>`'));
                        (o !== null && e.push(`<!--html-->`), (_n.htmlChunks = [``]));
                        var vn = Re(_n.htmlChunks, n, `html`, c);
                    } else vn = ze(e, n, `html`, c);
                    return vn;
                default:
                    if (t.indexOf(`-`) !== -1) {
                        e.push(He(t));
                        var yn = null,
                            bn = null,
                            xn;
                        for (xn in n)
                            if (D.call(n, xn)) {
                                var Sn = n[xn];
                                if (Sn != null) {
                                    var Cn = xn;
                                    switch (xn) {
                                        case `children`:
                                            yn = Sn;
                                            break;
                                        case `dangerouslySetInnerHTML`:
                                            bn = Sn;
                                            break;
                                        case `style`:
                                            Se(e, Sn);
                                            break;
                                        case `suppressContentEditableWarning`:
                                        case `suppressHydrationWarning`:
                                        case `ref`:
                                            break;
                                        case `className`:
                                            Cn = `class`;
                                        default:
                                            if (
                                                ie(xn) &&
                                                typeof Sn != `function` &&
                                                typeof Sn != `symbol` &&
                                                !1 !== Sn
                                            ) {
                                                if (!0 === Sn) Sn = ``;
                                                else if (typeof Sn == `object`) continue;
                                                e.push(` `, Cn, `="`, M(Sn), `"`);
                                            }
                                    }
                                }
                            }
                        return (be(e, c), e.push(`>`), ke(e, bn, yn), yn);
                    }
            }
            return ze(e, n, t, c);
        }
        var We = new Map();
        function Ge(e) {
            var t = We.get(e);
            return (t === void 0 && ((t = `</` + e + `>`), We.set(e, t)), t);
        }
        function Ke(e, t) {
            ((e = e.preamble),
                e.htmlChunks === null && t.htmlChunks && (e.htmlChunks = t.htmlChunks),
                e.headChunks === null && t.headChunks && (e.headChunks = t.headChunks),
                e.bodyChunks === null && t.bodyChunks && (e.bodyChunks = t.bodyChunks));
        }
        function qe(e, t) {
            t = t.bootstrapChunks;
            for (var n = 0; n < t.length - 1; n++) e.push(t[n]);
            return n < t.length ? ((n = t[n]), (t.length = 0), e.push(n)) : !0;
        }
        function Je(e, t, n) {
            if ((e.push(`<!--$?--><template id="`), n === null)) throw Error(a(395));
            return (e.push(t.boundaryPrefix), (t = n.toString(16)), e.push(t), e.push(`"></template>`));
        }
        function Ye(e, t, n, r) {
            switch (n.insertionMode) {
                case 0:
                case 1:
                case 3:
                case 2:
                    return (
                        e.push(`<div hidden id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 4:
                    return (
                        e.push(`<svg aria-hidden="true" style="display:none" id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 5:
                    return (
                        e.push(`<math aria-hidden="true" style="display:none" id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 6:
                    return (
                        e.push(`<table hidden id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 7:
                    return (
                        e.push(`<table hidden><tbody id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 8:
                    return (
                        e.push(`<table hidden><tr id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                case 9:
                    return (
                        e.push(`<table hidden><colgroup id="`),
                        e.push(t.segmentPrefix),
                        (t = r.toString(16)),
                        e.push(t),
                        e.push(`">`)
                    );
                default:
                    throw Error(a(397));
            }
        }
        function Xe(e, t) {
            switch (t.insertionMode) {
                case 0:
                case 1:
                case 3:
                case 2:
                    return e.push(`</div>`);
                case 4:
                    return e.push(`</svg>`);
                case 5:
                    return e.push(`</math>`);
                case 6:
                    return e.push(`</table>`);
                case 7:
                    return e.push(`</tbody></table>`);
                case 8:
                    return e.push(`</tr></table>`);
                case 9:
                    return e.push(`</colgroup></table>`);
                default:
                    throw Error(a(397));
            }
        }
        var B = /[<\u2028\u2029]/g;
        function Ze(e) {
            return JSON.stringify(e).replace(B, function (e) {
                switch (e) {
                    case `<`:
                        return `\\u003c`;
                    case `\u2028`:
                        return `\\u2028`;
                    case `\u2029`:
                        return `\\u2029`;
                    default:
                        throw Error(
                            `escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                        );
                }
            });
        }
        var Qe = /[&><\u2028\u2029]/g;
        function $e(e) {
            return JSON.stringify(e).replace(Qe, function (e) {
                switch (e) {
                    case `&`:
                        return `\\u0026`;
                    case `>`:
                        return `\\u003e`;
                    case `<`:
                        return `\\u003c`;
                    case `\u2028`:
                        return `\\u2028`;
                    case `\u2029`:
                        return `\\u2029`;
                    default:
                        throw Error(
                            `escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                        );
                }
            });
        }
        var V = !1,
            et = !0;
        function tt(e) {
            var t = e.rules,
                n = e.hrefs,
                r = 0;
            if (n.length) {
                for (
                    this.push(de.startInlineStyle),
                        this.push(` media="not all" data-precedence="`),
                        this.push(e.precedence),
                        this.push(`" data-href="`);
                    r < n.length - 1;
                    r++
                )
                    (this.push(n[r]), this.push(` `));
                for (this.push(n[r]), this.push(`">`), r = 0; r < t.length; r++) this.push(t[r]);
                ((et = this.push(`</style>`)), (V = !0), (t.length = 0), (n.length = 0));
            }
        }
        function H(e) {
            return e.state === 2 ? !1 : (V = !0);
        }
        function nt(e, t, n) {
            return (
                (V = !1),
                (et = !0),
                (de = n),
                t.styles.forEach(tt, e),
                (de = null),
                t.stylesheets.forEach(H),
                V && (n.stylesToHoist = !0),
                et
            );
        }
        function rt(e) {
            for (var t = 0; t < e.length; t++) this.push(e[t]);
            e.length = 0;
        }
        var U = [];
        function it(e) {
            Me(U, e.props);
            for (var t = 0; t < U.length; t++) this.push(U[t]);
            ((U.length = 0), (e.state = 2));
        }
        function at(e) {
            var t = 0 < e.sheets.size;
            (e.sheets.forEach(it, this), e.sheets.clear());
            var n = e.rules,
                r = e.hrefs;
            if (!t || r.length) {
                if (
                    (this.push(de.startInlineStyle),
                    this.push(` data-precedence="`),
                    this.push(e.precedence),
                    (e = 0),
                    r.length)
                ) {
                    for (this.push(`" data-href="`); e < r.length - 1; e++) (this.push(r[e]), this.push(` `));
                    this.push(r[e]);
                }
                for (this.push(`">`), e = 0; e < n.length; e++) this.push(n[e]);
                (this.push(`</style>`), (n.length = 0), (r.length = 0));
            }
        }
        function ot(e) {
            if (e.state === 0) {
                e.state = 1;
                var t = e.props;
                for (
                    Me(U, {
                        rel: `preload`,
                        as: `style`,
                        href: e.props.href,
                        crossOrigin: t.crossOrigin,
                        fetchPriority: t.fetchPriority,
                        integrity: t.integrity,
                        media: t.media,
                        hrefLang: t.hrefLang,
                        referrerPolicy: t.referrerPolicy,
                    }),
                        e = 0;
                    e < U.length;
                    e++
                )
                    this.push(U[e]);
                U.length = 0;
            }
        }
        function st(e) {
            (e.sheets.forEach(ot, this), e.sheets.clear());
        }
        function ct(e, t) {
            !(t.instructions & 32) && ((t.instructions |= 32), e.push(` id="`, M(`_` + t.idPrefix + `R_`), `"`));
        }
        function lt(e, t) {
            e.push(`[`);
            var n = `[`;
            (t.stylesheets.forEach(function (t) {
                if (t.state !== 2) {
                    if (t.state === 3) (e.push(n), (t = $e(`` + t.props.href)), e.push(t), e.push(`]`), (n = `,[`));
                    else {
                        e.push(n);
                        var r = t.props[`data-precedence`],
                            i = t.props,
                            o = P(`` + t.props.href);
                        for (var s in ((o = $e(o)), e.push(o), (r = `` + r), e.push(`,`), (r = $e(r)), e.push(r), i))
                            if (D.call(i, s) && ((r = i[s]), r != null))
                                switch (s) {
                                    case `href`:
                                    case `rel`:
                                    case `precedence`:
                                    case `data-precedence`:
                                        break;
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(399, `link`));
                                    default:
                                        W(e, s, r);
                                }
                        (e.push(`]`), (n = `,[`), (t.state = 3));
                    }
                }
            }),
                e.push(`]`));
        }
        function W(e, t, n) {
            var r = t.toLowerCase();
            switch (typeof n) {
                case `function`:
                case `symbol`:
                    return;
            }
            switch (t) {
                case `innerHTML`:
                case `dangerouslySetInnerHTML`:
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `style`:
                case `ref`:
                    return;
                case `className`:
                    ((r = `class`), (t = `` + n));
                    break;
                case `hidden`:
                    if (!1 === n) return;
                    t = ``;
                    break;
                case `src`:
                case `href`:
                    ((n = P(n)), (t = `` + n));
                    break;
                default:
                    if ((2 < t.length && (t[0] === `o` || t[0] === `O`) && (t[1] === `n` || t[1] === `N`)) || !ie(t))
                        return;
                    t = `` + n;
            }
            (e.push(`,`), (r = $e(r)), e.push(r), e.push(`,`), (r = $e(t)), e.push(r));
        }
        function G() {
            return { styles: new Set(), stylesheets: new Set(), suspenseyImages: !1 };
        }
        function ut(e) {
            var t = Kn || null;
            if (t) {
                var n = t.resumableState,
                    r = t.renderState;
                if (typeof e == `string` && e) {
                    if (!n.dnsResources.hasOwnProperty(e)) {
                        ((n.dnsResources[e] = null), (n = r.headers));
                        var i, a;
                        ((a = n && 0 < n.remainingCapacity) &&
                            (a =
                                ((i = `<` + (`` + e).replace(yt, bt) + `>; rel=dns-prefetch`),
                                0 <= (n.remainingCapacity -= i.length + 2))),
                            a
                                ? ((r.resets.dns[e] = null),
                                  n.preconnects && (n.preconnects += `, `),
                                  (n.preconnects += i))
                                : ((i = []), Me(i, { href: e, rel: `dns-prefetch` }), r.preconnects.add(i)));
                    }
                    Hr(t);
                }
            } else I.D(e);
        }
        function dt(e, t) {
            var n = Kn || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (typeof e == `string` && e) {
                    var a = t === `use-credentials` ? `credentials` : typeof t == `string` ? `anonymous` : `default`;
                    if (!r.connectResources[a].hasOwnProperty(e)) {
                        ((r.connectResources[a][e] = null), (r = i.headers));
                        var o, s;
                        if ((s = r && 0 < r.remainingCapacity)) {
                            if (((s = `<` + (`` + e).replace(yt, bt) + `>; rel=preconnect`), typeof t == `string`)) {
                                var c = (`` + t).replace(xt, St);
                                s += `; crossorigin="` + c + `"`;
                            }
                            s = ((o = s), 0 <= (r.remainingCapacity -= o.length + 2));
                        }
                        s
                            ? ((i.resets.connect[a][e] = null),
                              r.preconnects && (r.preconnects += `, `),
                              (r.preconnects += o))
                            : ((a = []), Me(a, { rel: `preconnect`, href: e, crossOrigin: t }), i.preconnects.add(a));
                    }
                    Hr(n);
                }
            } else I.C(e, t);
        }
        function ft(e, t, n) {
            var r = Kn || null;
            if (r) {
                var i = r.resumableState,
                    a = r.renderState;
                if (t && e) {
                    switch (t) {
                        case `image`:
                            if (n)
                                var o = n.imageSrcSet,
                                    s = n.imageSizes,
                                    c = n.fetchPriority;
                            var l = o
                                ? o +
                                  `
` +
                                  (s || ``)
                                : e;
                            if (i.imageResources.hasOwnProperty(l)) return;
                            ((i.imageResources[l] = ue), (i = a.headers));
                            var u;
                            i &&
                            0 < i.remainingCapacity &&
                            typeof o != `string` &&
                            c === `high` &&
                            ((u = vt(e, t, n)), 0 <= (i.remainingCapacity -= u.length + 2))
                                ? ((a.resets.image[l] = ue),
                                  i.highImagePreloads && (i.highImagePreloads += `, `),
                                  (i.highImagePreloads += u))
                                : ((i = []),
                                  Me(i, E({ rel: `preload`, href: o ? void 0 : e, as: t }, n)),
                                  c === `high`
                                      ? a.highImagePreloads.add(i)
                                      : (a.bulkPreloads.add(i), a.preloads.images.set(l, i)));
                            break;
                        case `style`:
                            if (i.styleResources.hasOwnProperty(e)) return;
                            ((o = []),
                                Me(o, E({ rel: `preload`, href: e, as: t }, n)),
                                (i.styleResources[e] =
                                    !n || (typeof n.crossOrigin != `string` && typeof n.integrity != `string`)
                                        ? ue
                                        : [n.crossOrigin, n.integrity]),
                                a.preloads.stylesheets.set(e, o),
                                a.bulkPreloads.add(o));
                            break;
                        case `script`:
                            if (i.scriptResources.hasOwnProperty(e)) return;
                            ((o = []),
                                a.preloads.scripts.set(e, o),
                                a.bulkPreloads.add(o),
                                Me(o, E({ rel: `preload`, href: e, as: t }, n)),
                                (i.scriptResources[e] =
                                    !n || (typeof n.crossOrigin != `string` && typeof n.integrity != `string`)
                                        ? ue
                                        : [n.crossOrigin, n.integrity]));
                            break;
                        default:
                            if (i.unknownResources.hasOwnProperty(t)) {
                                if (((o = i.unknownResources[t]), o.hasOwnProperty(e))) return;
                            } else ((o = {}), (i.unknownResources[t] = o));
                            if (
                                ((o[e] = ue),
                                (i = a.headers) &&
                                    0 < i.remainingCapacity &&
                                    t === `font` &&
                                    ((l = vt(e, t, n)), 0 <= (i.remainingCapacity -= l.length + 2)))
                            )
                                ((a.resets.font[e] = ue),
                                    i.fontPreloads && (i.fontPreloads += `, `),
                                    (i.fontPreloads += l));
                            else
                                switch (((i = []), (e = E({ rel: `preload`, href: e, as: t }, n)), Me(i, e), t)) {
                                    case `font`:
                                        a.fontPreloads.add(i);
                                        break;
                                    default:
                                        a.bulkPreloads.add(i);
                                }
                    }
                    Hr(r);
                }
            } else I.L(e, t, n);
        }
        function pt(e, t) {
            var n = Kn || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = t && typeof t.as == `string` ? t.as : `script`;
                    switch (a) {
                        case `script`:
                            if (r.moduleScriptResources.hasOwnProperty(e)) return;
                            ((a = []),
                                (r.moduleScriptResources[e] =
                                    !t || (typeof t.crossOrigin != `string` && typeof t.integrity != `string`)
                                        ? ue
                                        : [t.crossOrigin, t.integrity]),
                                i.preloads.moduleScripts.set(e, a));
                            break;
                        default:
                            if (r.moduleUnknownResources.hasOwnProperty(a)) {
                                var o = r.moduleUnknownResources[a];
                                if (o.hasOwnProperty(e)) return;
                            } else ((o = {}), (r.moduleUnknownResources[a] = o));
                            ((a = []), (o[e] = ue));
                    }
                    (Me(a, E({ rel: `modulepreload`, href: e }, t)), i.bulkPreloads.add(a), Hr(n));
                }
            } else I.m(e, t);
        }
        function mt(e, t, n) {
            var r = Kn || null;
            if (r) {
                var i = r.resumableState,
                    a = r.renderState;
                if (e) {
                    t ||= `default`;
                    var o = a.styles.get(t),
                        s = i.styleResources.hasOwnProperty(e) ? i.styleResources[e] : void 0;
                    s !== null &&
                        ((i.styleResources[e] = null),
                        o || ((o = { precedence: M(t), rules: [], hrefs: [], sheets: new Map() }), a.styles.set(t, o)),
                        (t = { state: 0, props: E({ rel: `stylesheet`, href: e, 'data-precedence': t }, n) }),
                        s &&
                            (s.length === 2 && _t(t.props, s),
                            (a = a.preloads.stylesheets.get(e)) && 0 < a.length ? (a.length = 0) : (t.state = 1)),
                        o.sheets.set(e, t),
                        Hr(r));
                }
            } else I.S(e, t, n);
        }
        function ht(e, t) {
            var n = Kn || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = r.scriptResources.hasOwnProperty(e) ? r.scriptResources[e] : void 0;
                    a !== null &&
                        ((r.scriptResources[e] = null),
                        (t = E({ src: e, async: !0 }, t)),
                        a && (a.length === 2 && _t(t, a), (e = i.preloads.scripts.get(e))) && (e.length = 0),
                        (e = []),
                        i.scripts.add(e),
                        Le(e, t),
                        Hr(n));
                }
            } else I.X(e, t);
        }
        function gt(e, t) {
            var n = Kn || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = r.moduleScriptResources.hasOwnProperty(e) ? r.moduleScriptResources[e] : void 0;
                    a !== null &&
                        ((r.moduleScriptResources[e] = null),
                        (t = E({ src: e, type: `module`, async: !0 }, t)),
                        a && (a.length === 2 && _t(t, a), (e = i.preloads.moduleScripts.get(e))) && (e.length = 0),
                        (e = []),
                        i.scripts.add(e),
                        Le(e, t),
                        Hr(n));
                }
            } else I.M(e, t);
        }
        function _t(e, t) {
            ((e.crossOrigin ??= t[0]), (e.integrity ??= t[1]));
        }
        function vt(e, t, n) {
            for (var r in ((e = (`` + e).replace(yt, bt)),
            (t = (`` + t).replace(xt, St)),
            (t = `<` + e + `>; rel=preload; as="` + t + `"`),
            n))
                D.call(n, r) &&
                    ((e = n[r]),
                    typeof e == `string` && (t += `; ` + r.toLowerCase() + `="` + (`` + e).replace(xt, St) + `"`));
            return t;
        }
        var yt = /[<>\r\n]/g;
        function bt(e) {
            switch (e) {
                case `<`:
                    return `%3C`;
                case `>`:
                    return `%3E`;
                case `
`:
                    return `%0A`;
                case `\r`:
                    return `%0D`;
                default:
                    throw Error(
                        `escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                    );
            }
        }
        var xt = /["';,\r\n]/g;
        function St(e) {
            switch (e) {
                case `"`:
                    return `%22`;
                case `'`:
                    return `%27`;
                case `;`:
                    return `%3B`;
                case `,`:
                    return `%2C`;
                case `
`:
                    return `%0A`;
                case `\r`:
                    return `%0D`;
                default:
                    throw Error(
                        `escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                    );
            }
        }
        function Ct(e) {
            this.styles.add(e);
        }
        function wt(e) {
            this.stylesheets.add(e);
        }
        function Tt(e, t) {
            (t.styles.forEach(Ct, e), t.stylesheets.forEach(wt, e), t.suspenseyImages && (e.suspenseyImages = !0));
        }
        function Et(e, t) {
            var n = e.idPrefix,
                r = [],
                i = e.bootstrapScriptContent,
                a = e.bootstrapScripts,
                o = e.bootstrapModules;
            (i !== void 0 && (r.push(`<script`), ct(r, e), r.push(`>`, (`` + i).replace(fe, pe), `<\/script>`)),
                (i = n + `P:`));
            var s = n + `S:`;
            n += `B:`;
            var c = new Set(),
                l = new Set(),
                u = new Set(),
                d = new Map(),
                f = new Set(),
                p = new Set(),
                m = new Set(),
                h = { images: new Map(), stylesheets: new Map(), scripts: new Map(), moduleScripts: new Map() };
            if (a !== void 0)
                for (var g = 0; g < a.length; g++) {
                    var _ = a[g],
                        v,
                        y = void 0,
                        b = void 0,
                        x = { rel: `preload`, as: `script`, fetchPriority: `low`, nonce: void 0 };
                    (typeof _ == `string`
                        ? (x.href = v = _)
                        : ((x.href = v = _.src),
                          (x.integrity = b = typeof _.integrity == `string` ? _.integrity : void 0),
                          (x.crossOrigin = y =
                              typeof _ == `string` || _.crossOrigin == null
                                  ? void 0
                                  : _.crossOrigin === `use-credentials`
                                    ? `use-credentials`
                                    : ``)),
                        (_ = e));
                    var S = v;
                    ((_.scriptResources[S] = null),
                        (_.moduleScriptResources[S] = null),
                        (_ = []),
                        Me(_, x),
                        f.add(_),
                        r.push(`<script src="`, M(v), `"`),
                        typeof b == `string` && r.push(` integrity="`, M(b), `"`),
                        typeof y == `string` && r.push(` crossorigin="`, M(y), `"`),
                        ct(r, e),
                        r.push(` async=""><\/script>`));
                }
            if (o !== void 0)
                for (a = 0; a < o.length; a++)
                    ((x = o[a]),
                        (y = v = void 0),
                        (b = { rel: `modulepreload`, fetchPriority: `low`, nonce: void 0 }),
                        typeof x == `string`
                            ? (b.href = g = x)
                            : ((b.href = g = x.src),
                              (b.integrity = y = typeof x.integrity == `string` ? x.integrity : void 0),
                              (b.crossOrigin = v =
                                  typeof x == `string` || x.crossOrigin == null
                                      ? void 0
                                      : x.crossOrigin === `use-credentials`
                                        ? `use-credentials`
                                        : ``)),
                        (x = e),
                        (_ = g),
                        (x.scriptResources[_] = null),
                        (x.moduleScriptResources[_] = null),
                        (x = []),
                        Me(x, b),
                        f.add(x),
                        r.push(`<script type="module" src="`, M(g), `"`),
                        typeof y == `string` && r.push(` integrity="`, M(y), `"`),
                        typeof v == `string` && r.push(` crossorigin="`, M(v), `"`),
                        ct(r, e),
                        r.push(` async=""><\/script>`));
            return {
                placeholderPrefix: i,
                segmentPrefix: s,
                boundaryPrefix: n,
                startInlineScript: `<script`,
                startInlineStyle: `<style`,
                preamble: { htmlChunks: null, headChunks: null, bodyChunks: null },
                externalRuntimeScript: null,
                bootstrapChunks: r,
                importMapChunks: [],
                onHeaders: void 0,
                headers: null,
                resets: {
                    font: {},
                    dns: {},
                    connect: { default: {}, anonymous: {}, credentials: {} },
                    image: {},
                    style: {},
                },
                charsetChunks: [],
                viewportChunks: [],
                hoistableChunks: [],
                preconnects: c,
                fontPreloads: l,
                highImagePreloads: u,
                styles: d,
                bootstrapScripts: f,
                scripts: p,
                bulkPreloads: m,
                preloads: h,
                nonce: { script: void 0, style: void 0 },
                stylesToHoist: !1,
                generateStaticMarkup: t,
            };
        }
        function Dt(e, t, n, r) {
            return n.generateStaticMarkup
                ? (e.push(M(t)), !1)
                : (t === `` ? (e = r) : (r && e.push(`<!-- -->`), e.push(M(t)), (e = !0)), e);
        }
        function Ot(e, t, n, r) {
            t.generateStaticMarkup || (n && r && e.push(`<!-- -->`));
        }
        var kt = Function.prototype.bind,
            At = Symbol.for(`react.client.reference`);
        function jt(e) {
            if (e == null) return null;
            if (typeof e == `function`) return e.$$typeof === At ? null : e.displayName || e.name || null;
            if (typeof e == `string`) return e;
            switch (e) {
                case c:
                    return `Fragment`;
                case u:
                    return `Profiler`;
                case l:
                    return `StrictMode`;
                case m:
                    return `Suspense`;
                case h:
                    return `SuspenseList`;
                case y:
                    return `Activity`;
                case S:
                    return `ViewTransition`;
            }
            if (typeof e == `object`)
                switch (e.$$typeof) {
                    case s:
                        return `Portal`;
                    case f:
                        return e.displayName || `Context`;
                    case d:
                        return (e._context.displayName || `Context`) + `.Consumer`;
                    case p:
                        var t = e.render;
                        return (
                            (e = e.displayName),
                            (e ||=
                                ((e = t.displayName || t.name || ``),
                                e === `` ? `ForwardRef` : `ForwardRef(` + e + `)`)),
                            e
                        );
                    case g:
                        return ((t = e.displayName || null), t === null ? jt(e.type) || `Memo` : t);
                    case _:
                        ((t = e._payload), (e = e._init));
                        try {
                            return jt(e(t));
                        } catch {}
                }
            return null;
        }
        var Mt = {},
            Nt = null;
        function Pt(e, t) {
            if (e !== t) {
                ((e.context._currentValue2 = e.parentValue), (e = e.parent));
                var n = t.parent;
                if (e === null) {
                    if (n !== null) throw Error(a(401));
                } else {
                    if (n === null) throw Error(a(401));
                    Pt(e, n);
                }
                t.context._currentValue2 = t.value;
            }
        }
        function Ft(e) {
            ((e.context._currentValue2 = e.parentValue), (e = e.parent), e !== null && Ft(e));
        }
        function It(e) {
            var t = e.parent;
            (t !== null && It(t), (e.context._currentValue2 = e.value));
        }
        function Lt(e, t) {
            if (((e.context._currentValue2 = e.parentValue), (e = e.parent), e === null)) throw Error(a(402));
            e.depth === t.depth ? Pt(e, t) : Lt(e, t);
        }
        function Rt(e, t) {
            var n = t.parent;
            if (n === null) throw Error(a(402));
            (e.depth === n.depth ? Pt(e, n) : Rt(e, n), (t.context._currentValue2 = t.value));
        }
        function zt(e) {
            var t = Nt;
            t !== e &&
                (t === null
                    ? It(e)
                    : e === null
                      ? Ft(t)
                      : t.depth === e.depth
                        ? Pt(t, e)
                        : t.depth > e.depth
                          ? Lt(t, e)
                          : Rt(t, e),
                (Nt = e));
        }
        var Bt = {
                enqueueSetState: function (e, t) {
                    ((e = e._reactInternals), e.queue !== null && e.queue.push(t));
                },
                enqueueReplaceState: function (e, t) {
                    ((e = e._reactInternals), (e.replace = !0), (e.queue = [t]));
                },
                enqueueForceUpdate: function () {},
            },
            Vt = { id: 1, overflow: `` };
        function Ht(e) {
            var t = e.overflow;
            return ((e = e.id), (e & ~(1 << (32 - Wt(e) - 1))).toString(32) + t);
        }
        function Ut(e, t, n) {
            var r = e.id;
            e = e.overflow;
            var i = 32 - Wt(r) - 1;
            ((r &= ~(1 << i)), (n += 1));
            var a = 32 - Wt(t) + i;
            if (30 < a) {
                var o = i - (i % 5);
                return (
                    (a = (r & ((1 << o) - 1)).toString(32)),
                    (r >>= o),
                    (i -= o),
                    { id: (1 << (32 - Wt(t) + i)) | (n << i) | r, overflow: a + e }
                );
            }
            return { id: (1 << a) | (n << i) | r, overflow: e };
        }
        var Wt = Math.clz32 ? Math.clz32 : qt,
            Gt = Math.log,
            Kt = Math.LN2;
        function qt(e) {
            return ((e >>>= 0), e === 0 ? 32 : (31 - ((Gt(e) / Kt) | 0)) | 0);
        }
        function K() {}
        var Jt = Error(a(460));
        function Yt(e, t, n) {
            switch (((n = e[n]), n === void 0 ? e.push(t) : n !== t && (t.then(K, K), (t = n)), t.status)) {
                case `fulfilled`:
                    return t.value;
                case `rejected`:
                    throw ((e = t.reason), e === void 0 && !(`reason` in t) ? Error(a(600)) : e);
                default:
                    switch (
                        (typeof t.status == `string`
                            ? t.then(K, K)
                            : ((e = t),
                              (e.status = `pending`),
                              e.then(
                                  function (e) {
                                      if (t.status === `pending`) {
                                          var n = t;
                                          ((n.status = `fulfilled`), (n.value = e));
                                      }
                                  },
                                  function (e) {
                                      if (t.status === `pending`) {
                                          var n = t;
                                          ((n.status = `rejected`), (n.reason = e));
                                      }
                                  },
                              )),
                        t.status)
                    ) {
                        case `fulfilled`:
                            return t.value;
                        case `rejected`:
                            throw t.reason;
                    }
                    throw ((Xt = t), Jt);
            }
        }
        var Xt = null;
        function Zt() {
            if (Xt === null) throw Error(a(459));
            var e = Xt;
            return ((Xt = null), e);
        }
        function Qt(e, t) {
            return (e === t && (e !== 0 || 1 / e == 1 / t)) || (e !== e && t !== t);
        }
        var $t = typeof Object.is == `function` ? Object.is : Qt,
            en = null,
            tn = null,
            nn = null,
            rn = null,
            q = null,
            an = null,
            on = !1,
            sn = !1,
            cn = 0,
            ln = 0,
            un = -1,
            dn = 0,
            fn = null;
        function pn(e) {
            if (((e = e._reason), typeof e == `function`))
                try {
                    var t = e();
                } catch {
                    t = `The reason for browser-only rendering could not be determined because its initializer threw.`;
                }
            else t = e;
            return (
                (t = Error(a(603), e === void 0 ? void 0 : { cause: t })), Object.defineProperty(t, C, { value: !0 }), t
            );
        }
        function mn(e) {
            return typeof e != `object` || !e ? !1 : !0 === e[C];
        }
        function hn(e) {
            var t = Error(a(604), D.call(e, `cause`) ? { cause: e.cause } : void 0);
            if (((e = e.stack), e !== void 0)) {
                var n = e.indexOf(`
`);
                t.stack = t.name + `: ` + t.message + (n === -1 ? `` : e.slice(n));
            } else t.stack = void 0;
            return t;
        }
        var gn = null,
            _n = 0;
        function vn() {
            if (en === null) throw Error(a(321));
            return en;
        }
        function yn() {
            if (0 < _n) throw Error(a(312));
            return { memoizedState: null, queue: null, next: null };
        }
        function bn() {
            return (
                an === null
                    ? q === null
                        ? ((on = !1), (q = an = yn()))
                        : ((on = !0), (an = q))
                    : an.next === null
                      ? ((on = !1), (an = an.next = yn()))
                      : ((on = !0), (an = an.next)),
                an
            );
        }
        function xn() {
            var e = fn;
            return ((fn = null), e);
        }
        function Sn() {
            ((rn = nn = tn = en = null), (sn = !1), (q = null), (_n = 0), (an = gn = null));
        }
        function Cn(e, t) {
            return typeof t == `function` ? t(e) : t;
        }
        function wn(e, t, n) {
            if (((en = vn()), (an = bn()), on)) {
                var r = an.queue;
                if (((t = r.dispatch), gn !== null && ((n = gn.get(r)), n !== void 0))) {
                    (gn.delete(r), (r = an.memoizedState));
                    do ((r = e(r, n.action)), (n = n.next));
                    while (n !== null);
                    return ((an.memoizedState = r), [r, t]);
                }
                return [an.memoizedState, t];
            }
            return (
                (e = e === Cn ? (typeof t == `function` ? t() : t) : n === void 0 ? t : n(t)),
                (an.memoizedState = e),
                (e = an.queue = { last: null, dispatch: null }),
                (e = e.dispatch = En.bind(null, en, e)),
                [an.memoizedState, e]
            );
        }
        function Tn(e, t) {
            if (((en = vn()), (an = bn()), (t = t === void 0 ? null : t), an !== null)) {
                var n = an.memoizedState;
                if (n !== null && t !== null) {
                    var r = n[1];
                    a: if (r === null) r = !1;
                    else {
                        for (var i = 0; i < r.length && i < t.length; i++)
                            if (!$t(t[i], r[i])) {
                                r = !1;
                                break a;
                            }
                        r = !0;
                    }
                    if (r) return n[0];
                }
            }
            return ((e = e()), (an.memoizedState = [e, t]), e);
        }
        function En(e, t, n) {
            if (25 <= _n) throw Error(a(301));
            if (e === en) {
                if (
                    ((sn = !0),
                    (e = { action: n, next: null }),
                    gn === null && (gn = new Map()),
                    (n = gn.get(t)),
                    n === void 0)
                )
                    gn.set(t, e);
                else {
                    for (t = n; t.next !== null;) t = t.next;
                    t.next = e;
                }
            }
        }
        function Dn() {
            throw Error(a(440));
        }
        function On() {
            throw Error(a(394));
        }
        function kn() {
            throw Error(a(479));
        }
        function An(e, t, n) {
            vn();
            var r = ln++,
                i = nn;
            if (typeof e.$$FORM_ACTION == `function`) {
                var a = null,
                    o = rn;
                i = i.formState;
                var s = e.$$IS_SIGNATURE_EQUAL;
                if (i !== null && typeof s == `function`) {
                    var c = i[1];
                    s.call(e, i[2], i[3]) &&
                        ((a = n === void 0 ? `k` + ne(JSON.stringify([o, null, r]), 0) : `p` + n),
                        c === a && ((un = r), (t = i[0])));
                }
                var l = e.bind(null, t);
                return (
                    (e = function (e) {
                        l(e);
                    }),
                    typeof l.$$FORM_ACTION == `function` &&
                        (e.$$FORM_ACTION = function (e) {
                            ((e = l.$$FORM_ACTION(e)), n !== void 0 && ((n += ``), (e.action = n)));
                            var t = e.data;
                            return (
                                t &&
                                    (a === null &&
                                        (a = n === void 0 ? `k` + ne(JSON.stringify([o, null, r]), 0) : `p` + n),
                                    t.append(`$ACTION_KEY`, a)),
                                e
                            );
                        }),
                    [t, e, !1]
                );
            }
            var u = e.bind(null, t);
            return [
                t,
                function (e) {
                    u(e);
                },
                !1,
            ];
        }
        function jn(e) {
            var t = dn;
            return ((dn += 1), fn === null && (fn = []), Yt(fn, e, t));
        }
        function Mn() {
            throw Error(a(393));
        }
        var Nn = {
                readContext: function (e) {
                    return e._currentValue2;
                },
                use: function (e) {
                    if (typeof e == `object` && e) {
                        if (typeof e.then == `function`) return jn(e);
                        if (e.$$typeof === C) throw pn(e);
                        if (e.$$typeof === f) return e._currentValue2;
                    }
                    throw Error(a(438, String(e)));
                },
                useContext: function (e) {
                    return (vn(), e._currentValue2);
                },
                useMemo: Tn,
                useReducer: wn,
                useRef: function (e) {
                    ((en = vn()), (an = bn()));
                    var t = an.memoizedState;
                    return t === null ? ((e = { current: e }), (an.memoizedState = e)) : t;
                },
                useState: function (e) {
                    return wn(Cn, e);
                },
                useInsertionEffect: K,
                useLayoutEffect: K,
                useCallback: function (e, t) {
                    return Tn(function () {
                        return e;
                    }, t);
                },
                useImperativeHandle: K,
                useEffect: K,
                useDebugValue: K,
                useDeferredValue: function (e, t) {
                    return (vn(), t === void 0 ? e : t);
                },
                useTransition: function () {
                    return (vn(), [!1, On]);
                },
                useId: function () {
                    var e = Ht(tn.treeContext),
                        t = Pn;
                    if (t === null) throw Error(a(404));
                    return ye(t, e, cn++);
                },
                useSyncExternalStore: function (e, t, n) {
                    if (n === void 0) throw Error(a(407));
                    return n();
                },
                useOptimistic: function (e) {
                    return (vn(), [e, kn]);
                },
                useActionState: An,
                useFormState: An,
                useHostTransitionStatus: function () {
                    return (vn(), le);
                },
                useMemoCache: function (e) {
                    for (var t = Array(e), n = 0; n < e; n++) t[n] = x;
                    return t;
                },
                useCacheRefresh: function () {
                    return Mn;
                },
                useEffectEvent: function () {
                    return Dn;
                },
            },
            Pn = null,
            Fn = {
                getCacheForType: function () {
                    throw Error(a(248));
                },
                cacheSignal: function () {
                    throw Error(a(248));
                },
            },
            In,
            Ln;
        function Rn(e) {
            if (In === void 0)
                try {
                    throw Error();
                } catch (e) {
                    var t = e.stack.trim().match(/\n( *(at )?)/);
                    ((In = (t && t[1]) || ``),
                        (Ln =
                            -1 <
                            e.stack.indexOf(`
    at`)
                                ? ` (<anonymous>)`
                                : -1 < e.stack.indexOf(`@`)
                                  ? `@unknown:0:0`
                                  : ``));
                }
            return (
                `
` +
                In +
                e +
                Ln
            );
        }
        var zn = !1;
        function Bn(e, t) {
            if (!e || zn) return ``;
            zn = !0;
            var n = Error.prepareStackTrace;
            Error.prepareStackTrace = void 0;
            try {
                var r = {
                    DetermineComponentFrameRoot: function () {
                        try {
                            if (t) {
                                var n = function () {
                                    throw Error();
                                };
                                if (
                                    (Object.defineProperty(n.prototype, 'props', {
                                        set: function () {
                                            throw Error();
                                        },
                                    }),
                                    typeof Reflect == `object` && Reflect.construct)
                                ) {
                                    try {
                                        Reflect.construct(n, []);
                                    } catch (e) {
                                        var r = e;
                                    }
                                    Reflect.construct(e, [], n);
                                } else {
                                    try {
                                        n.call();
                                    } catch (e) {
                                        r = e;
                                    }
                                    n = !1;
                                    try {
                                        var i = Object.getOwnPropertyDescriptor(e.prototype, `props`);
                                        (Object.defineProperty(e.prototype, 'props', {
                                            configurable: !0,
                                            set: function () {
                                                throw Error();
                                            },
                                        }),
                                            (n = !0),
                                            new e());
                                    } finally {
                                        n &&
                                            (i === void 0
                                                ? delete e.prototype.props
                                                : Object.defineProperty(e.prototype, 'props', i));
                                    }
                                }
                            } else {
                                try {
                                    throw Error();
                                } catch (e) {
                                    r = e;
                                }
                                (n = e()) && typeof n.catch == `function` && n.catch(function () {});
                            }
                        } catch (e) {
                            if (e && r && typeof e.stack == `string`) return [e.stack, r.stack];
                        }
                        return [null, null];
                    },
                };
                r.DetermineComponentFrameRoot.displayName = `DetermineComponentFrameRoot`;
                var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, `name`);
                i &&
                    i.configurable &&
                    Object.defineProperty(r.DetermineComponentFrameRoot, 'name', {
                        value: `DetermineComponentFrameRoot`,
                    });
                var a = r.DetermineComponentFrameRoot(),
                    o = a[0],
                    s = a[1];
                if (o && s) {
                    var c = o.split(`
`),
                        l = s.split(`
`);
                    for (i = r = 0; r < c.length && !c[r].includes(`DetermineComponentFrameRoot`);) r++;
                    for (; i < l.length && !l[i].includes(`DetermineComponentFrameRoot`);) i++;
                    if (r === c.length || i === l.length)
                        for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
                    for (; 1 <= r && 0 <= i; r--, i--)
                        if (c[r] !== l[i]) {
                            if (r !== 1 || i !== 1)
                                do
                                    if ((r--, i--, 0 > i || c[r] !== l[i])) {
                                        var u =
                                            `
` + c[r].replace(` at new `, ` at `);
                                        return (
                                            e.displayName &&
                                                u.includes(`<anonymous>`) &&
                                                (u = u.replace(`<anonymous>`, e.displayName)),
                                            u
                                        );
                                    }
                                while (1 <= r && 0 <= i);
                            break;
                        }
                }
            } finally {
                ((zn = !1), (Error.prepareStackTrace = n));
            }
            return (n = e ? e.displayName || e.name : ``) ? Rn(n) : ``;
        }
        function Vn(e) {
            if (typeof e == `string`) return Rn(e);
            if (typeof e == `function`) return e.prototype && e.prototype.isReactComponent ? Bn(e, !0) : Bn(e, !1);
            if (typeof e == `object` && e) {
                switch (e.$$typeof) {
                    case p:
                        return Bn(e.render, !1);
                    case g:
                        return Bn(e.type, !1);
                    case _:
                        var t = e,
                            n = t._payload;
                        t = t._init;
                        try {
                            e = t(n);
                        } catch {
                            return Rn(`Lazy`);
                        }
                        return Vn(e);
                }
                if (typeof e.name == `string`) {
                    a: {
                        ((n = e.name), (t = e.env));
                        var r = e.debugLocation;
                        if (
                            r != null &&
                            ((e = Error.prepareStackTrace),
                            (Error.prepareStackTrace = void 0),
                            (r = r.stack),
                            (Error.prepareStackTrace = e),
                            r.startsWith(`Error: react-stack-top-frame
`) && (r = r.slice(29)),
                            (e = r.indexOf(`
`)),
                            e !== -1 && (r = r.slice(e + 1)),
                            (e = r.indexOf(`react_stack_bottom_frame`)),
                            e !== -1 &&
                                (e = r.lastIndexOf(
                                    `
`,
                                    e,
                                )),
                            (e = e === -1 ? `` : (r = r.slice(0, e))),
                            (r = e.lastIndexOf(`
`)),
                            (e = r === -1 ? e : e.slice(r + 1)),
                            e.indexOf(n) !== -1)
                        ) {
                            n =
                                `
` + e;
                            break a;
                        }
                        n = Rn(n + (t ? ` [` + t + `]` : ``));
                    }
                    return n;
                }
            }
            switch (e) {
                case h:
                    return Rn(`SuspenseList`);
                case m:
                    return Rn(`Suspense`);
                case S:
                    return Rn(`ViewTransition`);
            }
            return ``;
        }
        function Hn(e, t) {
            return (500 < t.byteSize || t.defer) && t.preamble === null;
        }
        function Un(e) {
            if (typeof e == `object` && e && typeof e.environmentName == `string`) {
                var t = e.environmentName;
                ((e = [e].slice(0)),
                    typeof e[0] == `string`
                        ? e.splice(0, 1, `[%s] ` + e[0], ` ` + t + ` `)
                        : e.splice(0, 0, `[%s]`, ` ` + t + ` `),
                    e.unshift(console),
                    (t = kt.apply(console.error, e)),
                    t());
            } else console.error(e);
            return null;
        }
        function Wn(e, t, n, r, i, a, o, s, c, l, u) {
            var d = new Set();
            ((this.destination = null),
                (this.flushScheduled = !1),
                (this.resumableState = e),
                (this.renderState = t),
                (this.rootFormatContext = n),
                (this.progressiveChunkSize = r === void 0 ? 12800 : r),
                (this.status = 10),
                (this.fatalError = null),
                (this.aborted = !1),
                (this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0),
                (this.completedPreambleSegments = this.completedRootSegment = null),
                (this.byteSize = 0),
                (this.abortableTasks = d),
                (this.pingedTasks = []),
                (this.currentTask = null),
                (this.clientRenderedBoundaries = []),
                (this.completedBoundaries = []),
                (this.partialBoundaries = []),
                (this.postponedState = this.trackedPostpones = null),
                (this.onError = i === void 0 ? Un : i),
                (this.onBrowserBailout = a === void 0 ? K : a),
                (this.onAllReady = o === void 0 ? K : o),
                (this.onShellReady = s === void 0 ? K : s),
                (this.onShellError = c === void 0 ? K : c),
                (this.onFatalError = l === void 0 ? K : l),
                (this.renderLifetimeController = null),
                (this.formState = u === void 0 ? null : u));
        }
        function Gn(e, t, n, r, i, a, o, s, c, l, u, d) {
            return (
                (t = new Wn(t, n, r, i, a, o, s, c, l, u, d)),
                (n = Zn(t, 0, null, r, !1, !1)),
                (n.parentFlushed = !0),
                (e = Yn(t, null, e, -1, null, n, null, null, t.abortableTasks, null, r, null, Vt, null, null)),
                Qn(e),
                t.pingedTasks.push(e),
                t
            );
        }
        var Kn = null;
        function qn(e, t) {
            (e.pingedTasks.push(t), e.pingedTasks.length === 1 && ((e.flushScheduled = e.destination !== null), Ar(e)));
        }
        function Jn(e, t, n, r, i) {
            return (
                (n = {
                    status: 0,
                    rootSegmentID: -1,
                    parentFlushed: !1,
                    pendingTasks: 0,
                    row: t,
                    completedSegments: [],
                    byteSize: 0,
                    defer: i,
                    fallbackAbortableTasks: n,
                    errorDigest: null,
                    contentState: G(),
                    fallbackState: G(),
                    preamble: r,
                    tracked: null,
                }),
                t !== null &&
                    (t.pendingTasks++,
                    (r = t.boundaries),
                    r !== null && (e.allPendingTasks++, n.pendingTasks++, r.push(n)),
                    (e = t.inheritedHoistables),
                    e !== null && Tt(n.contentState, e)),
                n
            );
        }
        function Yn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
            (e.allPendingTasks++, i === null ? e.pendingRootTasks++ : i.pendingTasks++, p !== null && p.pendingTasks++);
            var h = {
                replay: null,
                node: n,
                childIndex: r,
                ping: {
                    resolve: function () {
                        return qn(e, h);
                    },
                    reject: function (t) {
                        e.aborted ? h.abortSet.delete(h) && wr(h, e, t) : qn(e, h);
                    },
                },
                blockedBoundary: i,
                blockedSegment: a,
                blockedPreamble: o,
                hoistableState: s,
                abortSet: c,
                keyPath: l,
                formatContext: u,
                context: d,
                treeContext: f,
                row: p,
                componentStack: m,
                thenableState: t,
            };
            return (c.add(h), h);
        }
        function Xn(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
            (e.allPendingTasks++,
                a === null ? e.pendingRootTasks++ : a.pendingTasks++,
                f !== null && f.pendingTasks++,
                n.pendingTasks++);
            var m = {
                replay: n,
                node: r,
                childIndex: i,
                ping: {
                    resolve: function () {
                        return qn(e, m);
                    },
                    reject: function (t) {
                        e.aborted ? m.abortSet.delete(m) && wr(m, e, t) : qn(e, m);
                    },
                },
                blockedBoundary: a,
                blockedSegment: null,
                blockedPreamble: null,
                hoistableState: o,
                abortSet: s,
                keyPath: c,
                formatContext: l,
                context: u,
                treeContext: d,
                row: f,
                componentStack: p,
                thenableState: t,
            };
            return (s.add(m), m);
        }
        function Zn(e, t, n, r, i, a) {
            return {
                status: 0,
                parentFlushed: !1,
                id: -1,
                index: t,
                chunks: [],
                children: [],
                preambleChildren: [],
                parentFormatContext: r,
                boundary: n,
                lastPushedText: i,
                textEmbedded: a,
            };
        }
        function Qn(e) {
            var t = e.node;
            if (typeof t == `object` && t)
                switch (t.$$typeof) {
                    case o:
                        e.componentStack = { parent: e.componentStack, type: t.type };
                }
        }
        function $n(e) {
            return e === null ? null : { parent: e.parent, type: `Suspense Fallback` };
        }
        function er(e) {
            var t = {};
            return (
                e &&
                    Object.defineProperty(t, 'componentStack', {
                        configurable: !0,
                        enumerable: !0,
                        get: function () {
                            try {
                                var n = ``,
                                    r = e;
                                do ((n += Vn(r.type)), (r = r.parent));
                                while (r);
                                var i = n;
                            } catch (e) {
                                i =
                                    `
Error generating stack: ` +
                                    e.message +
                                    `
` +
                                    e.stack;
                            }
                            return (Object.defineProperty(t, 'componentStack', { value: i }), i);
                        },
                    }),
                t
            );
        }
        function tr(e, t, n) {
            if (mn(t)) return ((e = e.onBrowserBailout), e(t, n), ``);
            if (((e = e.onError), (t = e(t, n)), t == null || typeof t == `string`)) return t === `` ? void 0 : t;
        }
        function nr(e, t) {
            var n = e.onShellError,
                r = e.onFatalError;
            (e.pendingRootTasks !== 0 && n(t),
                r(t),
                Gr(e),
                e.destination === null
                    ? ((e.status = 12), e.aborted || (e.fatalError = t))
                    : ((e.status = 13), e.destination.destroy(t)));
        }
        function rr(e, t) {
            ir(e, t.next, t.hoistables);
        }
        function ir(e, t, n) {
            for (; t !== null;) {
                n !== null && (Tt(t.hoistables, n), (t.inheritedHoistables = n));
                var r = t.boundaries;
                if (r !== null) {
                    t.boundaries = null;
                    for (var i = 0; i < r.length; i++) {
                        var a = r[i];
                        (n !== null && Tt(a.contentState, n), kr(e, a, null, null));
                    }
                }
                if ((t.pendingTasks--, 0 < t.pendingTasks)) break;
                ((n = t.hoistables), (t = t.next));
            }
        }
        function ar(e, t) {
            var n = t.boundaries;
            if (n !== null && t.pendingTasks === n.length) {
                for (var r = !0, i = 0; i < n.length; i++) {
                    var a = n[i];
                    if (a.pendingTasks !== 1 || a.parentFlushed || Hn(e, a)) {
                        r = !1;
                        break;
                    }
                }
                r && ir(e, t, t.hoistables);
            }
        }
        function or(e) {
            var t = {
                pendingTasks: 1,
                boundaries: null,
                hoistables: G(),
                inheritedHoistables: null,
                together: !1,
                next: null,
            };
            return (e !== null && 0 < e.pendingTasks && (t.pendingTasks++, (t.boundaries = []), (e.next = t)), t);
        }
        function sr(e, t, n, r, i) {
            var a = t.keyPath,
                o = t.treeContext,
                s = t.row;
            ((t.keyPath = n), (n = r.length));
            var c = null;
            if (t.replay !== null) {
                var l = t.replay.slots;
                if (typeof l == `object` && l)
                    for (var u = 0; u < n; u++) {
                        var d = i !== `backwards` && i !== `unstable_legacy-backwards` ? u : n - 1 - u,
                            f = r[d];
                        ((t.row = c = or(c)), (t.treeContext = Ut(o, n, d)));
                        var p = l[d];
                        (typeof p == `number` ? (dr(e, t, p, f, d), delete l[d]) : br(e, t, f, d),
                            --c.pendingTasks === 0 && rr(e, c));
                    }
                else
                    for (l = 0; l < n; l++)
                        ((u = i !== `backwards` && i !== `unstable_legacy-backwards` ? l : n - 1 - l),
                            (d = r[u]),
                            (t.row = c = or(c)),
                            (t.treeContext = Ut(o, n, u)),
                            br(e, t, d, u),
                            --c.pendingTasks === 0 && rr(e, c));
            } else if (i !== `backwards` && i !== `unstable_legacy-backwards`)
                for (i = 0; i < n; i++)
                    ((l = r[i]),
                        (t.row = c = or(c)),
                        (t.treeContext = Ut(o, n, i)),
                        br(e, t, l, i),
                        --c.pendingTasks === 0 && rr(e, c));
            else {
                for (l = t.blockedSegment, u = l.children.length, d = l.chunks.length, f = 0; f < n; f++) {
                    p = i === `unstable_legacy-backwards` ? n - 1 - f : f;
                    var m = r[p];
                    ((t.row = c = or(c)), (t.treeContext = Ut(o, n, p)));
                    var h = Zn(e, d, null, t.formatContext, p !== 0 || l.lastPushedText, !0);
                    (l.children.splice(u, 0, h), (t.blockedSegment = h));
                    try {
                        (br(e, t, m, p),
                            Ot(h.chunks, e.renderState, h.lastPushedText, h.textEmbedded),
                            (h.status = 1),
                            --c.pendingTasks === 0 && rr(e, c));
                    } catch (t) {
                        throw ((h.status = e.aborted ? 3 : 4), t);
                    }
                }
                ((t.blockedSegment = l), (l.lastPushedText = !1));
            }
            (s !== null && c !== null && 0 < c.pendingTasks && (s.pendingTasks++, (c.next = s)),
                (t.treeContext = o),
                (t.row = s),
                (t.keyPath = a));
        }
        function cr(e, t, n, r, i, a) {
            var o = t.thenableState;
            for (
                t.thenableState = null,
                    en = {},
                    tn = t,
                    nn = e,
                    rn = n,
                    ln = cn = 0,
                    un = -1,
                    dn = 0,
                    fn = o,
                    e = r(i, a);
                sn;
            )
                ((sn = !1), (ln = cn = 0), (un = -1), (dn = 0), (_n += 1), (an = null), (e = r(i, a)));
            return (Sn(), e);
        }
        function lr(e, t, n, r, i, a, o) {
            var s = !1;
            if (a !== 0 && e.formState !== null) {
                var c = t.blockedSegment;
                if (c !== null) {
                    ((s = !0), (c = c.chunks));
                    for (var l = 0; l < a; l++) l === o ? c.push(`<!--F!-->`) : c.push(`<!--F-->`);
                }
            }
            ((a = t.keyPath),
                (t.keyPath = n),
                i
                    ? ((n = t.treeContext), (t.treeContext = Ut(n, 1, 0)), br(e, t, r, -1), (t.treeContext = n))
                    : s
                      ? br(e, t, r, -1)
                      : fr(e, t, r, -1),
                (t.keyPath = a));
        }
        function ur(e, t, n, r, i, o) {
            if (typeof r == `function`) {
                if (r.prototype && r.prototype.isReactComponent) {
                    var s = i;
                    if (`ref` in i) for (var x in ((s = {}), i)) x !== `ref` && (s[x] = i[x]);
                    var C = r.defaultProps;
                    if (C) for (var w in (s === i && (s = E({}, s, i)), C)) s[w] === void 0 && (s[w] = C[w]);
                    var ee = s,
                        ne = Mt,
                        D = r.contextType;
                    typeof D == `object` && D && (ne = D._currentValue2);
                    var O = new r(ee, ne),
                        re = O.state === void 0 ? null : O.state;
                    ((O.updater = Bt), (O.props = ee), (O.state = re));
                    var k = { queue: [], replace: !1 };
                    O._reactInternals = k;
                    var ie = r.contextType;
                    O.context = typeof ie == `object` && ie ? ie._currentValue2 : Mt;
                    var ae = r.getDerivedStateFromProps;
                    if (typeof ae == `function`) {
                        var A = ae(ee, re);
                        O.state = A == null ? re : E({}, re, A);
                    }
                    if (
                        typeof r.getDerivedStateFromProps != `function` &&
                        typeof O.getSnapshotBeforeUpdate != `function` &&
                        (typeof O.UNSAFE_componentWillMount == `function` || typeof O.componentWillMount == `function`)
                    ) {
                        var j = O.state;
                        if (
                            (typeof O.componentWillMount == `function` && O.componentWillMount(),
                            typeof O.UNSAFE_componentWillMount == `function` && O.UNSAFE_componentWillMount(),
                            j !== O.state && Bt.enqueueReplaceState(O, O.state, null),
                            k.queue !== null && 0 < k.queue.length)
                        ) {
                            var M = k.queue,
                                oe = k.replace;
                            if (((k.queue = null), (k.replace = !1), oe && M.length === 1)) O.state = M[0];
                            else {
                                for (var se = oe ? M[0] : O.state, N = !0, P = +!!oe; P < M.length; P++) {
                                    var F = M[P],
                                        ce = typeof F == `function` ? F.call(O, se, ee, void 0) : F;
                                    ce != null && (N ? ((N = !1), (se = E({}, se, ce))) : E(se, ce));
                                }
                                O.state = se;
                            }
                        } else k.queue = null;
                    }
                    var le = O.render();
                    if (e.aborted) throw null;
                    var I = t.keyPath;
                    ((t.keyPath = n), fr(e, t, le, -1), (t.keyPath = I));
                } else {
                    var ue = cr(e, t, n, r, i, void 0);
                    if (e.aborted) throw null;
                    lr(e, t, n, ue, cn !== 0, ln, un);
                }
            } else if (typeof r == `string`) {
                var de = t.blockedSegment;
                if (de === null) {
                    var fe = i.children,
                        pe = t.formatContext,
                        me = t.keyPath;
                    ((t.formatContext = ge(pe, r, i)),
                        (t.keyPath = n),
                        br(e, t, fe, -1),
                        (t.formatContext = pe),
                        (t.keyPath = me));
                } else {
                    var he = Ue(
                        de.chunks,
                        r,
                        i,
                        e.resumableState,
                        e.renderState,
                        t.blockedPreamble,
                        t.hoistableState,
                        t.formatContext,
                        de.lastPushedText,
                    );
                    de.lastPushedText = !1;
                    var L = t.formatContext,
                        be = t.keyPath;
                    if (((t.keyPath = n), (t.formatContext = ge(L, r, i)).insertionMode === 3)) {
                        var xe = Zn(e, 0, null, t.formatContext, !1, !1);
                        (de.preambleChildren.push(xe), (t.blockedSegment = xe));
                        try {
                            (br(e, t, he, -1),
                                Ot(xe.chunks, e.renderState, xe.lastPushedText, xe.textEmbedded),
                                (xe.status = 1));
                        } finally {
                            t.blockedSegment = de;
                        }
                    } else br(e, t, he, -1);
                    ((t.formatContext = L), (t.keyPath = be));
                    a: {
                        var Se = de.chunks,
                            Ce = e.resumableState;
                        switch (r) {
                            case `title`:
                            case `style`:
                            case `script`:
                            case `area`:
                            case `base`:
                            case `br`:
                            case `col`:
                            case `embed`:
                            case `hr`:
                            case `img`:
                            case `input`:
                            case `keygen`:
                            case `link`:
                            case `meta`:
                            case `param`:
                            case `source`:
                            case `track`:
                            case `wbr`:
                                break a;
                            case `body`:
                                if (1 >= L.insertionMode) {
                                    Ce.hasBody = !0;
                                    break a;
                                }
                                break;
                            case `html`:
                                if (L.insertionMode === 0) {
                                    Ce.hasHtml = !0;
                                    break a;
                                }
                                break;
                            case `head`:
                                if (1 >= L.insertionMode) break a;
                        }
                        Se.push(Ge(r));
                    }
                    de.lastPushedText = !1;
                }
            } else {
                switch (r) {
                    case b:
                    case l:
                    case u:
                    case c:
                        var R = t.keyPath;
                        ((t.keyPath = n), fr(e, t, i.children, -1), (t.keyPath = R));
                        return;
                    case y:
                        var we = t.blockedSegment;
                        if (we === null) {
                            if (i.mode !== `hidden`) {
                                var Te = t.keyPath;
                                ((t.keyPath = n), br(e, t, i.children, -1), (t.keyPath = Te));
                            }
                        } else if (i.mode !== `hidden`) {
                            (e.renderState.generateStaticMarkup || we.chunks.push(`<!--&-->`),
                                (we.lastPushedText = !1));
                            var Ee = t.keyPath;
                            ((t.keyPath = n),
                                br(e, t, i.children, -1),
                                (t.keyPath = Ee),
                                e.renderState.generateStaticMarkup || we.chunks.push(`<!--/&-->`),
                                (we.lastPushedText = !1));
                        }
                        return;
                    case h:
                        a: {
                            var De = i.children,
                                Oe = i.revealOrder;
                            if (Oe !== `independent` && Oe !== `together`) {
                                if (te(De)) {
                                    sr(e, t, n, De, Oe);
                                    break a;
                                }
                                var z = T(De);
                                if (z) {
                                    var ke = z.call(De);
                                    if (ke) {
                                        var Ae = ke.next();
                                        if (!Ae.done) {
                                            do Ae = ke.next();
                                            while (!Ae.done);
                                            sr(e, t, n, De, Oe);
                                        }
                                        break a;
                                    }
                                }
                            }
                            if (Oe === `together`) {
                                var je = t.keyPath,
                                    Me = t.row,
                                    Ne = (t.row = or(null));
                                ((Ne.boundaries = []),
                                    (Ne.together = !0),
                                    (t.keyPath = n),
                                    fr(e, t, De, -1),
                                    --Ne.pendingTasks === 0 && rr(e, Ne),
                                    (t.keyPath = je),
                                    (t.row = Me),
                                    Me !== null && 0 < Ne.pendingTasks && (Me.pendingTasks++, (Ne.next = Me)));
                            } else {
                                var Pe = t.keyPath;
                                ((t.keyPath = n), fr(e, t, De, -1), (t.keyPath = Pe));
                            }
                        }
                        return;
                    case S:
                        var Fe = t.formatContext,
                            Ie = t.keyPath,
                            Le = e.resumableState;
                        if (
                            ((i.name == null || i.name === `auto`) && ye(Le, Ht(t.treeContext), 0),
                            (t.formatContext = Fe),
                            (t.keyPath = n),
                            i.name != null && i.name !== `auto`)
                        )
                            fr(e, t, i.children, -1);
                        else {
                            var Re = t.treeContext;
                            ((t.treeContext = Ut(Re, 1, 0)), br(e, t, i.children, -1), (t.treeContext = Re));
                        }
                        ((t.formatContext = Fe), (t.keyPath = Ie));
                        return;
                    case v:
                        throw Error(a(343));
                    case m:
                        a: if (t.replay !== null) {
                            var ze = t.keyPath,
                                Be = t.formatContext,
                                Ve = t.row;
                            ((t.keyPath = n), (t.formatContext = ve(e.resumableState, Be)), (t.row = null));
                            var He = i.children;
                            try {
                                br(e, t, He, -1);
                            } finally {
                                ((t.keyPath = ze), (t.formatContext = Be), (t.row = Ve));
                            }
                        } else {
                            var We = t.keyPath,
                                Ke = t.formatContext,
                                qe = t.row,
                                Je = t.blockedBoundary,
                                Ye = t.blockedPreamble,
                                Xe = t.hoistableState,
                                B = t.blockedSegment,
                                Ze = i.fallback,
                                Qe = i.children,
                                $e = new Set(),
                                V = Jn(e, t.row, $e, null, !1),
                                et = Zn(e, B.chunks.length, V, t.formatContext, !1, !1);
                            (B.children.push(et), (B.lastPushedText = !1));
                            var tt = Zn(e, 0, null, t.formatContext, !1, !1);
                            tt.parentFlushed = !0;
                            var H = e.trackedPostpones;
                            if (H !== null) {
                                var nt = t.componentStack,
                                    rt = [n[0], `Suspense Fallback`, n[2]];
                                if (H !== null) {
                                    var U = [rt[1], rt[2], [], null];
                                    (H.workingMap.set(rt, U), (V.tracked = { contentKeyPath: n, fallbackNode: U }));
                                }
                                ((t.blockedSegment = et),
                                    (t.blockedPreamble = V.preamble === null ? null : V.preamble.fallback),
                                    (t.keyPath = rt),
                                    (t.formatContext = _e(e.resumableState, Ke)),
                                    (t.componentStack = $n(nt)));
                                try {
                                    (br(e, t, Ze, -1),
                                        Ot(et.chunks, e.renderState, et.lastPushedText, et.textEmbedded),
                                        (et.status = 1));
                                } catch (t) {
                                    throw ((et.status = e.aborted ? 3 : 4), t);
                                } finally {
                                    ((t.blockedSegment = B),
                                        (t.blockedPreamble = Ye),
                                        (t.keyPath = We),
                                        (t.formatContext = Ke));
                                }
                                var it = Yn(
                                    e,
                                    null,
                                    Qe,
                                    -1,
                                    V,
                                    tt,
                                    V.preamble === null ? null : V.preamble.content,
                                    V.contentState,
                                    t.abortSet,
                                    n,
                                    ve(e.resumableState, t.formatContext),
                                    t.context,
                                    t.treeContext,
                                    null,
                                    nt,
                                );
                                (Qn(it), e.pingedTasks.push(it));
                            } else {
                                ((t.blockedBoundary = V),
                                    (t.blockedPreamble = V.preamble === null ? null : V.preamble.content),
                                    (t.hoistableState = V.contentState),
                                    (t.blockedSegment = tt),
                                    (t.keyPath = n),
                                    (t.formatContext = ve(e.resumableState, Ke)),
                                    (t.row = null));
                                try {
                                    if (
                                        (br(e, t, Qe, -1),
                                        Ot(tt.chunks, e.renderState, tt.lastPushedText, tt.textEmbedded),
                                        (tt.status = 1),
                                        Or(V, tt),
                                        V.pendingTasks === 0 && V.status === 0)
                                    ) {
                                        if (((V.status = 1), !Hn(e, V))) {
                                            (qe !== null && --qe.pendingTasks === 0 && rr(e, qe),
                                                e.pendingRootTasks === 0 && t.blockedPreamble && Nr(e));
                                            break a;
                                        }
                                    } else qe !== null && qe.together && ar(e, qe);
                                } catch (n) {
                                    if (((V.status = 4), e.aborted)) {
                                        tt.status = 3;
                                        var at = e.fatalError;
                                    } else ((tt.status = 4), (at = n));
                                    var ot = er(t.componentStack);
                                    ((V.errorDigest = tr(e, at, ot)), _r(e, V));
                                } finally {
                                    ((t.blockedBoundary = Je),
                                        (t.blockedPreamble = Ye),
                                        (t.hoistableState = Xe),
                                        (t.blockedSegment = B),
                                        (t.keyPath = We),
                                        (t.formatContext = Ke),
                                        (t.row = qe));
                                }
                                var st = Yn(
                                    e,
                                    null,
                                    Ze,
                                    -1,
                                    Je,
                                    et,
                                    V.preamble === null ? null : V.preamble.fallback,
                                    V.fallbackState,
                                    $e,
                                    [n[0], `Suspense Fallback`, n[2]],
                                    _e(e.resumableState, t.formatContext),
                                    t.context,
                                    t.treeContext,
                                    t.row,
                                    $n(t.componentStack),
                                );
                                (Qn(st), e.pingedTasks.push(st));
                            }
                        }
                        return;
                }
                if (typeof r == `object` && r)
                    switch (r.$$typeof) {
                        case p:
                            if (`ref` in i) {
                                var ct = {};
                                for (var lt in i) lt !== `ref` && (ct[lt] = i[lt]);
                            } else ct = i;
                            lr(e, t, n, cr(e, t, n, r.render, ct, o), cn !== 0, ln, un);
                            return;
                        case g:
                            ur(e, t, n, r.type, i, o);
                            return;
                        case f:
                            var W = i.children,
                                G = t.keyPath,
                                ut = i.value,
                                dt = r._currentValue2;
                            r._currentValue2 = ut;
                            var ft = Nt,
                                pt = {
                                    parent: ft,
                                    depth: ft === null ? 0 : ft.depth + 1,
                                    context: r,
                                    parentValue: dt,
                                    value: ut,
                                };
                            ((Nt = pt), (t.context = pt), (t.keyPath = n), fr(e, t, W, -1));
                            var mt = Nt;
                            if (mt === null) throw Error(a(403));
                            ((mt.context._currentValue2 = mt.parentValue),
                                (t.context = Nt = mt.parent),
                                (t.keyPath = G));
                            return;
                        case d:
                            var ht = i.children,
                                gt = ht(r._context._currentValue2),
                                _t = t.keyPath;
                            ((t.keyPath = n), fr(e, t, gt, -1), (t.keyPath = _t));
                            return;
                        case _:
                            var vt = r._init,
                                yt = vt(r._payload);
                            if (e.aborted) throw null;
                            ur(e, t, n, yt, i, o);
                            return;
                    }
                throw Error(a(130, r == null ? r : typeof r, ``));
            }
        }
        function dr(e, t, n, r, i) {
            var a = t.replay,
                o = t.blockedBoundary,
                s = Zn(e, 0, null, t.formatContext, !1, !1);
            ((s.id = n), (s.parentFlushed = !0));
            try {
                ((t.replay = null),
                    (t.blockedSegment = s),
                    br(e, t, r, i),
                    (s.status = 1),
                    o === null
                        ? (e.completedRootSegment = s)
                        : (Or(o, s), o.parentFlushed && e.partialBoundaries.push(o)));
            } finally {
                ((t.replay = a), (t.blockedSegment = null));
            }
        }
        function fr(e, t, n, r) {
            t.replay !== null && typeof t.replay.slots == `number`
                ? dr(e, t, t.replay.slots, n, r)
                : ((t.node = n), (t.childIndex = r), (n = t.componentStack), Qn(t), pr(e, t), (t.componentStack = n));
        }
        function pr(e, t) {
            var n = t.node,
                r = t.childIndex;
            if (n !== null) {
                if (typeof n == `object`) {
                    switch (n.$$typeof) {
                        case o:
                            var i = n.type,
                                c = n.key,
                                l = n.props;
                            n = l.ref;
                            var u = n === void 0 ? null : n,
                                d = jt(i),
                                p = c == null || c === ee ? (r === -1 ? 0 : r) : c;
                            if (((c = [t.keyPath, d, p]), t.replay !== null))
                                a: {
                                    var h = t.replay;
                                    for (r = h.nodes, n = 0; n < r.length; n++) {
                                        var g = r[n];
                                        if (p === g[1]) {
                                            if (g.length === 4) {
                                                if (d !== null && d !== g[0]) throw Error(a(490, g[0], d));
                                                var v = g[2],
                                                    y = g[3],
                                                    b = t.node;
                                                t.replay = { nodes: v, slots: y, pendingTasks: 1 };
                                                try {
                                                    if (
                                                        (ur(e, t, c, i, l, u),
                                                        t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length)
                                                    )
                                                        throw Error(a(488));
                                                    t.replay.pendingTasks--;
                                                } catch (i) {
                                                    if (
                                                        typeof i == `object` &&
                                                        i &&
                                                        (i === Jt ||
                                                            typeof i.then == `function` ||
                                                            i.message === `Maximum call stack size exceeded`)
                                                    )
                                                        throw (t.node === b ? (t.replay = h) : r.splice(n, 1), i);
                                                    (t.replay.pendingTasks--,
                                                        (c = er(t.componentStack)),
                                                        (b = e),
                                                        (l = t.blockedBoundary),
                                                        (e = e.aborted ? e.fatalError : i),
                                                        (c = tr(b, e, c)),
                                                        Sr(b, l, v, y, e, c));
                                                }
                                                t.replay = h;
                                            } else {
                                                if (i !== m) throw Error(a(490, `Suspense`, jt(i) || `Unknown`));
                                                b: {
                                                    ((h = g[5]),
                                                        (i = g[2]),
                                                        (u = g[3]),
                                                        (d = g[4] === null ? [] : g[4][2]),
                                                        (g = g[4] === null ? null : g[4][3]),
                                                        (p = t.keyPath));
                                                    var x = t.formatContext,
                                                        S = t.row,
                                                        C = t.replay,
                                                        w = t.blockedBoundary,
                                                        ne = t.hoistableState,
                                                        E = l.children;
                                                    l = l.fallback;
                                                    var D = new Set(),
                                                        O = Jn(e, t.row, D, null, !1);
                                                    ((O.parentFlushed = !0),
                                                        (O.rootSegmentID = h),
                                                        (t.blockedBoundary = O),
                                                        (t.hoistableState = O.contentState),
                                                        (t.keyPath = c),
                                                        (t.formatContext = ve(e.resumableState, x)),
                                                        (t.row = null),
                                                        (t.replay = { nodes: i, slots: u, pendingTasks: 1 }));
                                                    try {
                                                        if (
                                                            (br(e, t, E, -1),
                                                            t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length)
                                                        )
                                                            throw Error(a(488));
                                                        if (
                                                            (t.replay.pendingTasks--,
                                                            O.pendingTasks === 0 && O.status === 0)
                                                        ) {
                                                            ((O.status = 1), e.completedBoundaries.push(O));
                                                            break b;
                                                        }
                                                    } catch (n) {
                                                        ((O.status = 4),
                                                            (v = e.aborted ? e.fatalError : n),
                                                            (y = er(t.componentStack)),
                                                            (b = tr(e, v, y)),
                                                            (O.errorDigest = b),
                                                            t.replay.pendingTasks--,
                                                            e.clientRenderedBoundaries.push(O));
                                                    } finally {
                                                        ((t.blockedBoundary = w),
                                                            (t.hoistableState = ne),
                                                            (t.replay = C),
                                                            (t.keyPath = p),
                                                            (t.formatContext = x),
                                                            (t.row = S));
                                                    }
                                                    ((v = Xn(
                                                        e,
                                                        null,
                                                        { nodes: d, slots: g, pendingTasks: 0 },
                                                        l,
                                                        -1,
                                                        w,
                                                        O.fallbackState,
                                                        D,
                                                        [c[0], `Suspense Fallback`, c[2]],
                                                        _e(e.resumableState, t.formatContext),
                                                        t.context,
                                                        t.treeContext,
                                                        t.row,
                                                        $n(t.componentStack),
                                                    )),
                                                        Qn(v),
                                                        e.pingedTasks.push(v));
                                                }
                                            }
                                            r.splice(n, 1);
                                            break a;
                                        }
                                    }
                                }
                            else ur(e, t, c, i, l, u);
                            return;
                        case s:
                            throw Error(a(257));
                        case _:
                            if (((v = n._init), (n = v(n._payload)), e.aborted)) throw null;
                            fr(e, t, n, r);
                            return;
                    }
                    if (te(n)) {
                        mr(e, t, n, r);
                        return;
                    }
                    if ((v = T(n)) && (v = v.call(n))) {
                        if (((n = v.next()), !n.done)) {
                            y = [];
                            do (y.push(n.value), (n = v.next()));
                            while (!n.done);
                            mr(e, t, y, r);
                        }
                        return;
                    }
                    if (typeof n.then == `function`) return ((t.thenableState = null), fr(e, t, jn(n), r));
                    if (n.$$typeof === f) return fr(e, t, n._currentValue2, r);
                    throw (
                        (r = Object.prototype.toString.call(n)),
                        Error(
                            a(31, r === `[object Object]` ? `object with keys {` + Object.keys(n).join(`, `) + `}` : r),
                        )
                    );
                }
                typeof n == `string`
                    ? ((r = t.blockedSegment),
                      r !== null && (r.lastPushedText = Dt(r.chunks, n, e.renderState, r.lastPushedText)))
                    : (typeof n == `number` || typeof n == `bigint`) &&
                      ((r = t.blockedSegment),
                      r !== null && (r.lastPushedText = Dt(r.chunks, `` + n, e.renderState, r.lastPushedText)));
            }
        }
        function mr(e, t, n, r) {
            var i = t.keyPath;
            if (r !== -1 && ((t.keyPath = [t.keyPath, `Fragment`, r]), t.replay !== null)) {
                for (var o = t.replay, s = o.nodes, c = 0; c < s.length; c++) {
                    var l = s[c];
                    if (l[1] === r) {
                        ((r = l[2]), (l = l[3]), (t.replay = { nodes: r, slots: l, pendingTasks: 1 }));
                        try {
                            if ((mr(e, t, n, -1), t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length))
                                throw Error(a(488));
                            t.replay.pendingTasks--;
                        } catch (i) {
                            if (typeof i == `object` && i && (i === Jt || typeof i.then == `function`)) throw i;
                            t.replay.pendingTasks--;
                            var u = er(t.componentStack);
                            n = e;
                            var d = t.blockedBoundary;
                            ((e = e.aborted ? e.fatalError : i), (u = tr(n, e, u)), Sr(n, d, r, l, e, u));
                        }
                        ((t.replay = o), s.splice(c, 1));
                        break;
                    }
                }
                t.keyPath = i;
            } else if (
                ((o = t.treeContext),
                (s = n.length),
                t.replay !== null && ((c = t.replay.slots), typeof c == `object` && c))
            ) {
                for (r = 0; r < s; r++)
                    ((l = n[r]),
                        (t.treeContext = Ut(o, s, r)),
                        (d = c[r]),
                        typeof d == `number` ? (dr(e, t, d, l, r), delete c[r]) : br(e, t, l, r));
                ((t.treeContext = o), (t.keyPath = i));
            } else {
                for (c = 0; c < s; c++) ((r = n[c]), (t.treeContext = Ut(o, s, c)), br(e, t, r, c));
                ((t.treeContext = o), (t.keyPath = i));
            }
        }
        function hr(e, t, n) {
            ((n.status = 5), (n.rootSegmentID = e.nextSegmentId++));
            var r = n.tracked;
            if (r === null || ((e = r.contentKeyPath), e === null)) throw Error(a(486));
            r = r.fallbackNode;
            var i = [],
                o = t.workingMap.get(e);
            return o === void 0
                ? ((n = [e[1], e[2], i, null, r, n.rootSegmentID]), t.workingMap.set(e, n), qr(n, e[0], t), n)
                : ((o[4] = r), (o[5] = n.rootSegmentID), o);
        }
        function gr(e, t, n, r) {
            r.status = 5;
            var i = n.keyPath,
                o = n.blockedBoundary;
            if (o === null)
                ((r.id = e.nextSegmentId++),
                    (t.rootSlots = r.id),
                    e.completedRootSegment !== null && (e.completedRootSegment.status = 5));
            else {
                if (o !== null && o.status === 0) {
                    var s = hr(e, t, o);
                    if (o.tracked !== null && o.tracked.contentKeyPath === i && n.childIndex === -1) {
                        (r.id === -1 && (r.id = r.parentFlushed ? o.rootSegmentID : e.nextSegmentId++), (s[3] = r.id));
                        return;
                    }
                }
                if (
                    (r.id === -1 && (r.id = r.parentFlushed && o !== null ? o.rootSegmentID : e.nextSegmentId++),
                    n.childIndex === -1)
                )
                    i === null
                        ? (t.rootSlots = r.id)
                        : ((n = t.workingMap.get(i)),
                          n === void 0 ? ((n = [i[1], i[2], [], r.id]), qr(n, i[0], t)) : (n[3] = r.id));
                else {
                    if (i === null) {
                        if (((e = t.rootSlots), e === null)) e = t.rootSlots = {};
                        else if (typeof e == `number`) throw Error(a(491));
                    } else if (((o = t.workingMap), (s = o.get(i)), s === void 0))
                        ((e = {}), (s = [i[1], i[2], [], e]), o.set(i, s), qr(s, i[0], t));
                    else if (((e = s[3]), e === null)) e = s[3] = {};
                    else if (typeof e == `number`) throw Error(a(491));
                    e[n.childIndex] = r.id;
                }
            }
        }
        function _r(e, t) {
            ((e = e.trackedPostpones),
                e !== null &&
                    ((t = t.tracked),
                    t !== null &&
                        ((t = t.contentKeyPath),
                        t !== null &&
                            ((e = e.workingMap.get(t)),
                            e !== void 0 && ((e.length = 4), (e[2] = []), (e[3] = null))))));
        }
        function vr(e, t, n) {
            return Xn(
                e,
                n,
                t.replay,
                t.node,
                t.childIndex,
                t.blockedBoundary,
                t.hoistableState,
                t.abortSet,
                t.keyPath,
                t.formatContext,
                t.context,
                t.treeContext,
                t.row,
                t.componentStack,
            );
        }
        function yr(e, t, n) {
            var r = t.blockedSegment,
                i = Zn(e, r.chunks.length, null, t.formatContext, r.lastPushedText, !0);
            return (
                r.children.push(i),
                (r.lastPushedText = !1),
                Yn(
                    e,
                    n,
                    t.node,
                    t.childIndex,
                    t.blockedBoundary,
                    i,
                    t.blockedPreamble,
                    t.hoistableState,
                    t.abortSet,
                    t.keyPath,
                    t.formatContext,
                    t.context,
                    t.treeContext,
                    t.row,
                    t.componentStack,
                )
            );
        }
        function br(e, t, n, r) {
            var i = t.formatContext,
                a = t.context,
                o = t.keyPath,
                s = t.treeContext,
                c = t.componentStack,
                l = t.blockedSegment;
            if (l === null) {
                l = t.replay;
                try {
                    return fr(e, t, n, r);
                } catch (u) {
                    if ((Sn(), (n = u === Jt ? Zt() : u), !e.aborted && typeof n == `object` && n)) {
                        if (typeof n.then == `function`) {
                            ((r = u === Jt ? xn() : null),
                                (e = vr(e, t, r).ping),
                                n.then(e.resolve, e.reject),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                (t.replay = l),
                                zt(a));
                            return;
                        }
                        if (n.message === `Maximum call stack size exceeded`) {
                            ((n = u === Jt ? xn() : null),
                                (n = vr(e, t, n)),
                                e.pingedTasks.push(n),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                (t.replay = l),
                                zt(a));
                            return;
                        }
                    }
                }
            } else {
                var u = l.children.length,
                    d = l.chunks.length;
                try {
                    return fr(e, t, n, r);
                } catch (r) {
                    if (
                        (Sn(),
                        (l.children.length = u),
                        (l.chunks.length = d),
                        (n = r === Jt ? Zt() : r),
                        !e.aborted && typeof n == `object` && n)
                    ) {
                        if (typeof n.then == `function`) {
                            ((l = n),
                                (n = r === Jt ? xn() : null),
                                (e = yr(e, t, n).ping),
                                l.then(e.resolve, e.reject),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                zt(a));
                            return;
                        }
                        if (n.message === `Maximum call stack size exceeded`) {
                            ((l = r === Jt ? xn() : null),
                                (l = yr(e, t, l)),
                                e.pingedTasks.push(l),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                zt(a));
                            return;
                        }
                    }
                }
            }
            throw ((t.formatContext = i), (t.context = a), (t.keyPath = o), (t.treeContext = s), zt(a), n);
        }
        function xr(e) {
            var t = e.blockedBoundary,
                n = e.blockedSegment;
            n !== null && ((n.status = 3), kr(this, t, e.row, n));
        }
        function Sr(e, t, n, r, i, o) {
            for (var s = 0; s < n.length; s++) {
                var c = n[s];
                if (c.length === 4) Sr(e, t, c[2], c[3], i, o);
                else {
                    c = c[5];
                    var l = e,
                        u = o,
                        d = Jn(l, null, new Set(), null, !1);
                    ((d.parentFlushed = !0),
                        (d.rootSegmentID = c),
                        (d.status = 4),
                        (d.errorDigest = u),
                        d.parentFlushed && l.clientRenderedBoundaries.push(d));
                }
            }
            if (((n.length = 0), r !== null)) {
                if (t === null) throw Error(a(487));
                if (
                    (t.status !== 4 &&
                        ((t.status = 4), (t.errorDigest = o), t.parentFlushed && e.clientRenderedBoundaries.push(t)),
                    typeof r == `object`)
                )
                    for (var f in r) delete r[f];
            }
        }
        function Cr(e, t) {
            if (e !== t.currentTask) {
                var n = e.blockedBoundary;
                ((e = e.blockedSegment),
                    e !== null && (e.status = 3),
                    n !== null &&
                        n.fallbackAbortableTasks.forEach(function (e) {
                            return Cr(e, t);
                        }));
            }
        }
        function wr(e, t, n) {
            if (e !== t.currentTask) {
                var r = e.blockedBoundary,
                    i = e.blockedSegment;
                if (i === null || i.status === 3) {
                    var a = er(e.componentStack),
                        o = mn(n);
                    if (r === null) {
                        if (((r = e.replay), r === null)) {
                            o || t.trackedPostpones === null || i === null
                                ? o
                                    ? ((e = hn(n)), tr(t, e, a), t.status !== 12 && t.status !== 13 && nr(t, e))
                                    : (tr(t, n, a), t.status !== 12 && t.status !== 13 && nr(t, n))
                                : ((r = t.trackedPostpones), tr(t, n, a), gr(t, r, e, i), kr(t, null, e.row, i));
                            return;
                        }
                        t.status !== 12 &&
                            t.status !== 13 &&
                            (r.pendingTasks--,
                            r.pendingTasks === 0 &&
                                0 < r.nodes.length &&
                                ((a = tr(t, n, a)), Sr(t, null, r.nodes, r.slots, n, a)),
                            t.pendingRootTasks--,
                            t.pendingRootTasks === 0 && Er(t));
                    } else {
                        var s = t.trackedPostpones;
                        if (r.status !== 4) {
                            if (!o && s !== null && i !== null)
                                return (
                                    tr(t, n, a),
                                    gr(t, s, e, i),
                                    r.fallbackAbortableTasks.forEach(function (e) {
                                        return wr(e, t, n);
                                    }),
                                    r.fallbackAbortableTasks.clear(),
                                    kr(t, r, e.row, i)
                                );
                            ((r.status = 4),
                                (a = tr(t, n, a)),
                                (r.errorDigest = a),
                                _r(t, r),
                                r.parentFlushed && t.clientRenderedBoundaries.push(r));
                        }
                        (r.pendingTasks--,
                            (a = r.row),
                            a !== null && --a.pendingTasks === 0 && rr(t, a),
                            r.fallbackAbortableTasks.forEach(function (e) {
                                return wr(e, t, n);
                            }),
                            r.fallbackAbortableTasks.clear());
                    }
                    ((e = e.row),
                        e !== null && --e.pendingTasks === 0 && rr(t, e),
                        t.allPendingTasks--,
                        t.allPendingTasks === 0 && Dr(t));
                }
            }
        }
        function Tr(e, t) {
            try {
                var n = e.renderState,
                    r = n.onHeaders;
                if (r) {
                    var i = n.headers;
                    if (i) {
                        n.headers = null;
                        var a = i.preconnects;
                        if (
                            (i.fontPreloads && (a && (a += `, `), (a += i.fontPreloads)),
                            i.highImagePreloads && (a && (a += `, `), (a += i.highImagePreloads)),
                            !t)
                        ) {
                            var o = n.styles.values(),
                                s = o.next();
                            b: for (; 0 < i.remainingCapacity && !s.done; s = o.next())
                                for (
                                    var c = s.value.sheets.values(), l = c.next();
                                    0 < i.remainingCapacity && !l.done;
                                    l = c.next()
                                ) {
                                    var u = l.value,
                                        d = u.props,
                                        f = d.href,
                                        p = u.props,
                                        m = vt(p.href, `style`, {
                                            crossOrigin: p.crossOrigin,
                                            integrity: p.integrity,
                                            nonce: p.nonce,
                                            type: p.type,
                                            fetchPriority: p.fetchPriority,
                                            referrerPolicy: p.referrerPolicy,
                                            media: p.media,
                                        });
                                    if (0 <= (i.remainingCapacity -= m.length + 2))
                                        ((n.resets.style[f] = ue),
                                            a && (a += `, `),
                                            (a += m),
                                            (n.resets.style[f] =
                                                typeof d.crossOrigin == `string` || typeof d.integrity == `string`
                                                    ? [d.crossOrigin, d.integrity]
                                                    : ue));
                                    else break b;
                                }
                        }
                        r(a ? { Link: a } : {});
                    }
                }
            } catch (t) {
                tr(e, t, {});
            }
        }
        function Er(e) {
            (e.trackedPostpones === null && Tr(e, !0), e.trackedPostpones === null && Nr(e), (e = e.onShellReady), e());
        }
        function Dr(e) {
            (Tr(
                e,
                e.trackedPostpones === null || e.completedRootSegment === null || e.completedRootSegment.status !== 5,
            ),
                Nr(e),
                (e = e.onAllReady),
                e());
        }
        function Or(e, t) {
            if (
                t.chunks.length === 0 &&
                t.children.length === 1 &&
                t.children[0].boundary === null &&
                t.children[0].id === -1
            ) {
                var n = t.children[0];
                ((n.id = t.id),
                    (n.parentFlushed = !0),
                    (n.status !== 1 && n.status !== 3 && n.status !== 4) || Or(e, n));
            } else e.completedSegments.push(t);
        }
        function kr(e, t, n, r) {
            if (
                (n !== null && (--n.pendingTasks === 0 ? rr(e, n) : n.together && ar(e, n)),
                e.allPendingTasks--,
                t === null)
            ) {
                if (r !== null && r.parentFlushed) {
                    if (e.completedRootSegment !== null) throw Error(a(389));
                    e.completedRootSegment = r;
                }
                (e.pendingRootTasks--, e.pendingRootTasks === 0 && Er(e));
            } else if ((t.pendingTasks--, t.status !== 4)) {
                if (t.pendingTasks === 0) {
                    if (
                        (t.status === 0 && (t.status = 1),
                        r !== null && r.parentFlushed && (r.status === 1 || r.status === 3) && Or(t, r),
                        t.parentFlushed && e.completedBoundaries.push(t),
                        t.status === 1)
                    )
                        ((n = t.row),
                            n !== null && Tt(n.hoistables, t.contentState),
                            Hn(e, t) ||
                                (e.allPendingTasks++,
                                t.fallbackAbortableTasks.forEach(xr, e),
                                t.fallbackAbortableTasks.clear(),
                                n !== null && --n.pendingTasks === 0 && rr(e, n),
                                e.allPendingTasks--),
                            e.pendingRootTasks === 0 && e.trackedPostpones === null && t.preamble !== null && Nr(e));
                    else if (t.status === 5 && ((t = t.row), t !== null)) {
                        if (e.trackedPostpones !== null) {
                            n = e.trackedPostpones;
                            var i = t.next;
                            if (i !== null && ((r = i.boundaries), r !== null))
                                for (i.boundaries = null, i = 0; i < r.length; i++) {
                                    var o = r[i];
                                    (hr(e, n, o), kr(e, o, null, null));
                                }
                        }
                        (e.allPendingTasks++, --t.pendingTasks === 0 && rr(e, t), e.allPendingTasks--);
                    }
                } else
                    (r === null ||
                        !r.parentFlushed ||
                        (r.status !== 1 && r.status !== 3) ||
                        (Or(t, r), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)),
                        (t = t.row),
                        t !== null && t.together && ar(e, t));
            }
            e.allPendingTasks === 0 && Dr(e);
        }
        function Ar(e) {
            if (!(e.aborted || 11 < e.status)) {
                var t = Nt,
                    n = F.H;
                F.H = Nn;
                var r = F.A;
                F.A = Fn;
                var i = Kn;
                Kn = e;
                var o = Pn;
                Pn = e.resumableState;
                try {
                    for (var s = e.pingedTasks, c = 0; c < s.length; c++) {
                        var l = s[c],
                            u = e,
                            d = l.blockedSegment;
                        if (d === null) {
                            a: if (l.replay.pendingTasks !== 0) {
                                var f = u.currentTask;
                                ((u.currentTask = l), zt(l.context));
                                var p = l.node;
                                try {
                                    if (
                                        (typeof l.replay.slots == `number`
                                            ? dr(u, l, l.replay.slots, l.node, l.childIndex)
                                            : pr(u, l),
                                        l.replay.pendingTasks === 1 && 0 < l.replay.nodes.length)
                                    )
                                        throw Error(a(488));
                                    (l.replay.pendingTasks--,
                                        l.abortSet.delete(l),
                                        kr(u, l.blockedBoundary, l.row, null));
                                } catch (e) {
                                    Sn();
                                    var m = e === Jt ? Zt() : e;
                                    if (u.aborted) {
                                        (e === Jt && (l.thenableState = xn()), (u.currentTask = f));
                                        var h = u;
                                        (Cr(l, h), l.abortSet.delete(l), wr(l, h, h.fatalError));
                                    } else {
                                        if (typeof m == `object` && m) {
                                            if (typeof m.then == `function`) {
                                                var g = l.ping;
                                                (m.then(g.resolve, g.reject),
                                                    (l.thenableState = e === Jt ? xn() : null));
                                                break a;
                                            }
                                            if (m.message === `Maximum call stack size exceeded` && l.node !== p) {
                                                ((l.thenableState = null), u.pingedTasks.push(l));
                                                break a;
                                            }
                                        }
                                        (l.replay.pendingTasks--, l.abortSet.delete(l));
                                        var _ = er(l.componentStack);
                                        h = u;
                                        var v = l.blockedBoundary,
                                            y = u.aborted ? u.fatalError : m,
                                            b = l.replay.nodes,
                                            x = l.replay.slots,
                                            S = tr(h, y, _);
                                        (Sr(h, v, b, x, y, S),
                                            u.pendingRootTasks--,
                                            u.pendingRootTasks === 0 && Er(u),
                                            u.allPendingTasks--,
                                            u.allPendingTasks === 0 && Dr(u));
                                    }
                                } finally {
                                    u.currentTask = f;
                                }
                            }
                        } else
                            a: if (((h = d), h.status === 0)) {
                                var C = u.currentTask;
                                ((u.currentTask = l), zt(l.context));
                                var w = h.children.length,
                                    T = h.chunks.length,
                                    ee = l.node;
                                try {
                                    (pr(u, l),
                                        Ot(h.chunks, u.renderState, h.lastPushedText, h.textEmbedded),
                                        l.abortSet.delete(l),
                                        (h.status = 1),
                                        kr(u, l.blockedBoundary, l.row, h));
                                } catch (e) {
                                    (Sn(), (h.children.length = w), (h.chunks.length = T));
                                    var te = e === Jt ? Zt() : e;
                                    if (u.aborted)
                                        (e === Jt && (l.thenableState = xn()),
                                            (u.currentTask = C),
                                            (h = u),
                                            Cr(l, h),
                                            l.abortSet.delete(l),
                                            wr(l, h, h.fatalError));
                                    else {
                                        if (typeof te == `object` && te) {
                                            if (typeof te.then == `function`) {
                                                ((h.status = 0), (l.thenableState = e === Jt ? xn() : null));
                                                var ne = l.ping;
                                                te.then(ne.resolve, ne.reject);
                                                break a;
                                            }
                                            if (te.message === `Maximum call stack size exceeded` && l.node !== ee) {
                                                ((h.status = 0), (l.thenableState = null), u.pingedTasks.push(l));
                                                break a;
                                            }
                                        }
                                        var E = er(l.componentStack);
                                        (l.abortSet.delete(l), (h.status = 4));
                                        var D = l.blockedBoundary,
                                            O = l.row;
                                        if (
                                            (O !== null && --O.pendingTasks === 0 && rr(u, O),
                                            u.allPendingTasks--,
                                            D === null)
                                        ) {
                                            if (mn(te)) {
                                                var re = hn(te);
                                                (tr(u, re, E), nr(u, re));
                                            } else (tr(u, te, E), nr(u, te));
                                        } else {
                                            var k = tr(u, te, E);
                                            if ((D.pendingTasks--, D.status !== 4)) {
                                                ((D.status = 4), (D.errorDigest = k), _r(u, D));
                                                var ie = D.row;
                                                (ie !== null &&
                                                    (u.allPendingTasks++,
                                                    --ie.pendingTasks === 0 && rr(u, ie),
                                                    u.allPendingTasks--),
                                                    D.parentFlushed && u.clientRenderedBoundaries.push(D),
                                                    u.pendingRootTasks === 0 &&
                                                        u.trackedPostpones === null &&
                                                        D.preamble !== null &&
                                                        Nr(u));
                                            }
                                            u.allPendingTasks === 0 && Dr(u);
                                        }
                                    }
                                } finally {
                                    u.currentTask = C;
                                }
                            }
                    }
                    (s.splice(0, c), e.destination !== null && Vr(e, e.destination));
                } catch (t) {
                    (tr(e, t, {}), nr(e, t));
                } finally {
                    ((Pn = o), (F.H = n), (F.A = r), n === Nn && zt(t), (Kn = i));
                }
            }
        }
        function jr(e, t, n) {
            t.preambleChildren.length && n.push(t.preambleChildren);
            for (var r = !1, i = 0; i < t.children.length; i++) r = Mr(e, t.children[i], n) || r;
            return r;
        }
        function Mr(e, t, n) {
            var r = t.boundary;
            if (r === null) return jr(e, t, n);
            var i = r.preamble;
            if (i === null) return !1;
            switch (r.status) {
                case 1:
                    if ((Ke(e.renderState, i.content), (e.byteSize += r.byteSize), (t = r.completedSegments[0]), !t))
                        throw Error(a(391));
                    return jr(e, t, n);
                case 5:
                    if (e.trackedPostpones !== null) return !0;
                case 4:
                    if (t.status === 1) return (Ke(e.renderState, i.fallback), jr(e, t, n));
                default:
                    return !0;
            }
        }
        function Nr(e) {
            if (e.completedRootSegment && e.completedPreambleSegments === null) {
                var t = [],
                    n = e.byteSize,
                    r = Mr(e, e.completedRootSegment, t),
                    i = e.renderState.preamble;
                !1 === r || (i.headChunks && i.bodyChunks) ? (e.completedPreambleSegments = t) : (e.byteSize = n);
            }
        }
        function Pr(e, t, n, r) {
            switch (((n.parentFlushed = !0), n.status)) {
                case 0:
                    n.id = e.nextSegmentId++;
                case 5:
                    return (
                        (r = n.id),
                        (n.lastPushedText = !1),
                        (n.textEmbedded = !1),
                        (e = e.renderState),
                        t.push(`<template id="`),
                        t.push(e.placeholderPrefix),
                        (e = r.toString(16)),
                        t.push(e),
                        t.push(`"></template>`)
                    );
                case 1:
                    n.status = 2;
                    var i = !0,
                        o = n.chunks,
                        s = 0;
                    n = n.children;
                    for (var c = 0; c < n.length; c++) {
                        for (i = n[c]; s < i.index; s++) t.push(o[s]);
                        i = Ir(e, t, i, r);
                    }
                    for (; s < o.length - 1; s++) t.push(o[s]);
                    return (s < o.length && (i = t.push(o[s])), i);
                case 3:
                    return !0;
                default:
                    throw Error(a(390));
            }
        }
        var Fr = 0;
        function Ir(e, t, n, r) {
            var i = n.boundary;
            if (i === null) return Pr(e, t, n, r);
            if (((n.boundary = null), (i.parentFlushed = !0), i.status === 4)) {
                var o = i.row;
                return (
                    o !== null && --o.pendingTasks === 0 && rr(e, o),
                    e.renderState.generateStaticMarkup ||
                        ((i = i.errorDigest),
                        t.push(`<!--$!-->`),
                        t.push(`<template`),
                        i != null && (t.push(` data-dgst="`), (i = M(i)), t.push(i), t.push(`"`)),
                        t.push(`></template>`)),
                    Pr(e, t, n, r),
                    (e = e.renderState.generateStaticMarkup ? !0 : t.push(`<!--/$-->`)),
                    e
                );
            }
            if (i.status !== 1)
                return (
                    i.status === 0 && (i.rootSegmentID = e.nextSegmentId++),
                    0 < i.completedSegments.length && e.partialBoundaries.push(i),
                    Je(t, e.renderState, i.rootSegmentID),
                    r && Tt(r, i.fallbackState),
                    Pr(e, t, n, r),
                    t.push(`<!--/$-->`)
                );
            if (!Br && Hn(e, i) && (Fr + i.byteSize > e.progressiveChunkSize || i.defer))
                return (
                    (i.rootSegmentID = e.nextSegmentId++),
                    e.completedBoundaries.push(i),
                    Je(t, e.renderState, i.rootSegmentID),
                    Pr(e, t, n, r),
                    t.push(`<!--/$-->`)
                );
            if (
                ((Fr += i.byteSize),
                r && Tt(r, i.contentState),
                (n = i.row),
                n !== null && Hn(e, i) && --n.pendingTasks === 0 && rr(e, n),
                e.renderState.generateStaticMarkup || t.push(`<!--$-->`),
                (n = i.completedSegments),
                n.length !== 1)
            )
                throw Error(a(391));
            return (Ir(e, t, n[0], r), (e = e.renderState.generateStaticMarkup ? !0 : t.push(`<!--/$-->`)), e);
        }
        function Lr(e, t, n, r) {
            return (Ye(t, e.renderState, n.parentFormatContext, n.id), Ir(e, t, n, r), Xe(t, n.parentFormatContext));
        }
        function Rr(e, t, n) {
            Fr = n.byteSize;
            for (var r = n.completedSegments, i = 0; i < r.length; i++) zr(e, t, n, r[i]);
            ((r.length = 0),
                (r = n.row),
                r !== null && Hn(e, n) && --r.pendingTasks === 0 && rr(e, r),
                nt(t, n.contentState, e.renderState),
                (r = e.resumableState),
                (e = e.renderState),
                (i = n.rootSegmentID),
                (n = n.contentState));
            var a = e.stylesToHoist,
                o = !!(r.instructions & 128);
            return (
                (e.stylesToHoist = !1),
                t.push(e.startInlineScript),
                t.push(`>`),
                a
                    ? (!(r.instructions & 4) &&
                          ((r.instructions |= 4),
                          t.push(
                              `$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};`,
                          )),
                      !(r.instructions & 2) &&
                          ((r.instructions |= 2),
                          t.push(`$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};
$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};`)),
                      o &&
                          !(r.instructions & 256) &&
                          ((r.instructions |= 256),
                          t.push(`$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`)),
                      r.instructions & 8
                          ? t.push(`$RR("`)
                          : ((r.instructions |= 8),
                            t.push(`$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll("link[data-precedence],style[data-precedence]"),v=[],k=0;b=e[k++];)"not all"===b.getAttribute("media")?v.push(b):("LINK"===b.tagName&&$RM.set(b.getAttribute("href"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement("link");a.href=d;a.rel=
"stylesheet";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute("media");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute("data-precedence");a.removeAttribute("media")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=
"$~";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,"CSS failed to load"))};$RR("`)))
                    : (!(r.instructions & 2) &&
                          ((r.instructions |= 2),
                          t.push(`$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};
$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};`)),
                      o &&
                          !(r.instructions & 256) &&
                          ((r.instructions |= 256),
                          t.push(`$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`)),
                      t.push(`$RC("`)),
                (r = i.toString(16)),
                t.push(e.boundaryPrefix),
                t.push(r),
                t.push(`","`),
                t.push(e.segmentPrefix),
                t.push(r),
                a ? (t.push(`",`), lt(t, n)) : t.push(`"`),
                (n = t.push(`)<\/script>`)),
                qe(t, e) && n
            );
        }
        function zr(e, t, n, r) {
            if (r.status === 2) return !0;
            var i = n.contentState,
                o = r.id;
            if (o === -1) {
                if ((r.id = n.rootSegmentID) === -1) throw Error(a(392));
                return Lr(e, t, r, i);
            }
            return o === n.rootSegmentID
                ? Lr(e, t, r, i)
                : (Lr(e, t, r, i),
                  (n = e.resumableState),
                  (e = e.renderState),
                  t.push(e.startInlineScript),
                  t.push(`>`),
                  n.instructions & 1
                      ? t.push(`$RS("`)
                      : ((n.instructions |= 1),
                        t.push(
                            `$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("`,
                        )),
                  t.push(e.segmentPrefix),
                  (o = o.toString(16)),
                  t.push(o),
                  t.push(`","`),
                  t.push(e.placeholderPrefix),
                  t.push(o),
                  (t = t.push(`")<\/script>`)),
                  t);
        }
        var Br = !1;
        function Vr(e, t) {
            try {
                if (!(0 < e.pendingRootTasks)) {
                    var n,
                        r = e.completedRootSegment;
                    if (r !== null) {
                        if (r.status === 5) return;
                        var i = e.completedPreambleSegments;
                        if (i === null) return;
                        Fr = e.byteSize;
                        var a = e.resumableState,
                            o = e.renderState,
                            s = o.preamble,
                            c = s.htmlChunks,
                            l = s.headChunks,
                            u;
                        if (c) {
                            for (u = 0; u < c.length; u++) t.push(c[u]);
                            if (l) for (u = 0; u < l.length; u++) t.push(l[u]);
                            else {
                                var d = He(`head`);
                                (t.push(d), t.push(`>`));
                            }
                        } else if (l) for (u = 0; u < l.length; u++) t.push(l[u]);
                        var f = o.charsetChunks;
                        for (u = 0; u < f.length; u++) t.push(f[u]);
                        ((f.length = 0), o.preconnects.forEach(rt, t), o.preconnects.clear());
                        var p = o.viewportChunks;
                        for (u = 0; u < p.length; u++) t.push(p[u]);
                        ((p.length = 0),
                            o.fontPreloads.forEach(rt, t),
                            o.fontPreloads.clear(),
                            o.highImagePreloads.forEach(rt, t),
                            o.highImagePreloads.clear(),
                            (de = o),
                            o.styles.forEach(at, t),
                            (de = null));
                        var m = o.importMapChunks;
                        for (u = 0; u < m.length; u++) t.push(m[u]);
                        ((m.length = 0),
                            o.bootstrapScripts.forEach(rt, t),
                            o.scripts.forEach(rt, t),
                            o.scripts.clear(),
                            o.bulkPreloads.forEach(rt, t),
                            o.bulkPreloads.clear(),
                            (a.instructions |= 32));
                        var h = o.hoistableChunks;
                        for (u = 0; u < h.length; u++) t.push(h[u]);
                        for (a = h.length = 0; a < i.length; a++) {
                            var g = i[a];
                            for (o = 0; o < g.length; o++) Ir(e, t, g[o], null);
                        }
                        var _ = e.renderState.preamble,
                            v = _.headChunks;
                        if (_.htmlChunks || v) {
                            var y = Ge(`head`);
                            t.push(y);
                        }
                        var b = _.bodyChunks;
                        if (b) for (i = 0; i < b.length; i++) t.push(b[i]);
                        (Ir(e, t, r, null), (e.completedRootSegment = null));
                        var x = e.renderState;
                        if (
                            e.allPendingTasks !== 0 ||
                            e.clientRenderedBoundaries.length !== 0 ||
                            e.completedBoundaries.length !== 0 ||
                            (e.trackedPostpones !== null &&
                                (e.trackedPostpones.rootNodes.length !== 0 || e.trackedPostpones.rootSlots !== null))
                        ) {
                            var S = e.resumableState;
                            if (!(S.instructions & 64)) {
                                if (((S.instructions |= 64), t.push(x.startInlineScript), !(S.instructions & 32))) {
                                    S.instructions |= 32;
                                    var C = `_` + S.idPrefix + `R_`;
                                    t.push(` id="`);
                                    var w = M(C);
                                    (t.push(w), t.push(`"`));
                                }
                                (t.push(`>`),
                                    t.push(`requestAnimationFrame(function(){$RT=performance.now()});`),
                                    t.push(`<\/script>`));
                            }
                        }
                        qe(t, x);
                    }
                    var T = e.renderState;
                    r = 0;
                    var ee = T.viewportChunks;
                    for (r = 0; r < ee.length; r++) t.push(ee[r]);
                    ((ee.length = 0),
                        T.preconnects.forEach(rt, t),
                        T.preconnects.clear(),
                        T.fontPreloads.forEach(rt, t),
                        T.fontPreloads.clear(),
                        T.highImagePreloads.forEach(rt, t),
                        T.highImagePreloads.clear(),
                        T.styles.forEach(st, t),
                        T.scripts.forEach(rt, t),
                        T.scripts.clear(),
                        T.bulkPreloads.forEach(rt, t),
                        T.bulkPreloads.clear());
                    var te = T.hoistableChunks;
                    for (r = 0; r < te.length; r++) t.push(te[r]);
                    te.length = 0;
                    var ne = e.clientRenderedBoundaries;
                    for (n = 0; n < ne.length; n++) {
                        var E = ne[n];
                        T = t;
                        var D = e.resumableState,
                            O = e.renderState,
                            re = E.rootSegmentID,
                            k = E.errorDigest;
                        (T.push(O.startInlineScript),
                            T.push(`>`),
                            D.instructions & 4
                                ? T.push(`$RX("`)
                                : ((D.instructions |= 4),
                                  T.push(
                                      `$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX("`,
                                  )),
                            T.push(O.boundaryPrefix));
                        var ie = re.toString(16);
                        if ((T.push(ie), T.push(`"`), k != null)) {
                            if ((T.push(`,`), k == null)) T.push(`null`);
                            else {
                                var ae = Ze(k);
                                T.push(ae);
                            }
                        }
                        var A = T.push(`)<\/script>`);
                        if (!A) {
                            ((e.destination = null), n++, ne.splice(0, n));
                            return;
                        }
                    }
                    ne.splice(0, n);
                    var j = e.completedBoundaries;
                    for (n = 0; n < j.length; n++)
                        if (!Rr(e, t, j[n])) {
                            ((e.destination = null), n++, j.splice(0, n));
                            return;
                        }
                    (j.splice(0, n), (Br = !0));
                    var oe = e.partialBoundaries;
                    for (n = 0; n < oe.length; n++) {
                        var se = oe[n];
                        a: {
                            ((ne = e), (E = t), (Fr = se.byteSize));
                            var N = se.completedSegments;
                            for (A = 0; A < N.length; A++)
                                if (!zr(ne, E, se, N[A])) {
                                    (A++, N.splice(0, A));
                                    var P = !1;
                                    break a;
                                }
                            N.splice(0, A);
                            var F = se.row;
                            (F !== null &&
                                F.together &&
                                se.pendingTasks === 1 &&
                                (F.pendingTasks === 1 ? ir(ne, F, F.hoistables) : F.pendingTasks--),
                                (P = nt(E, se.contentState, ne.renderState)));
                        }
                        if (!P) {
                            ((e.destination = null), n++, oe.splice(0, n));
                            return;
                        }
                    }
                    (oe.splice(0, n), (Br = !1));
                    var ce = e.completedBoundaries;
                    for (n = 0; n < ce.length; n++)
                        if (!Rr(e, t, ce[n])) {
                            ((e.destination = null), n++, ce.splice(0, n));
                            return;
                        }
                    ce.splice(0, n);
                }
            } finally {
                ((Br = !1),
                    (n = e.postponedState),
                    n !== null && (n.nextSegmentId = e.nextSegmentId),
                    e.allPendingTasks === 0 &&
                        e.clientRenderedBoundaries.length === 0 &&
                        e.completedBoundaries.length === 0 &&
                        ((e.flushScheduled = !1),
                        (n = e.resumableState),
                        n.hasBody && ((oe = Ge(`body`)), t.push(oe)),
                        n.hasHtml && ((n = Ge(`html`)), t.push(n)),
                        Gr(e),
                        (e.status = 13),
                        t.push(null),
                        (e.destination = null)));
            }
        }
        function Hr(e) {
            if (!1 === e.flushScheduled && e.pingedTasks.length === 0 && e.destination !== null) {
                e.flushScheduled = !0;
                var t = e.destination;
                t ? Vr(e, t) : (e.flushScheduled = !1);
            }
        }
        function Ur(e, t) {
            if (e.status === 12) ((e.status = 13), (e = e.fatalError), mn(e) && (e = hn(e)), t.destroy(e));
            else if (e.status !== 13 && e.destination === null) {
                e.destination = t;
                try {
                    Vr(e, t);
                } catch (t) {
                    (tr(e, t, {}), nr(e, t));
                }
            }
        }
        function Wr(e, t) {
            try {
                if (0 < t.size) {
                    var n = e.fatalError;
                    (t.forEach(function (t) {
                        return wr(t, e, n);
                    }),
                        t.clear());
                }
                e.destination !== null && Vr(e, e.destination);
            } catch (t) {
                (tr(e, t, {}), nr(e, t));
            }
        }
        function Gr(e) {
            ((e = e.renderLifetimeController), e !== null && e.abort(`The render ended.`));
        }
        function Kr(e, t) {
            if (!(e.aborted || (e.status !== 11 && e.status !== 10))) {
                Gr(e);
                var n = typeof t == `object` && !!t && t.$$typeof === C;
                ((e.aborted = !0),
                    (t = n
                        ? pn(t)
                        : t === void 0
                          ? Error(a(432))
                          : typeof t == `object` && t && typeof t.then == `function`
                            ? Error(a(530))
                            : t),
                    (e.fatalError = t),
                    (t = e.abortableTasks),
                    t.forEach(function (t) {
                        return Cr(t, e);
                    }),
                    Wr(e, t));
            }
        }
        function qr(e, t, n) {
            if (t === null) n.rootNodes.push(e);
            else {
                var r = n.workingMap,
                    i = r.get(t);
                (i === void 0 && ((i = [t[1], t[2], [], null]), r.set(t, i), qr(i, t[0], n)), i[2].push(e));
            }
        }
        function Jr() {}
        function Yr(e, t, n, r) {
            var i = !1,
                o = null,
                s = ``,
                c = !1;
            if (
                ((t = me(t ? t.identifierPrefix : void 0)),
                (e = Gn(
                    e,
                    t,
                    Et(t, n),
                    he(0, null, 0, null),
                    1 / 0,
                    Jr,
                    void 0,
                    void 0,
                    function () {
                        c = !0;
                    },
                    void 0,
                    void 0,
                    void 0,
                )),
                (e.flushScheduled = e.destination !== null),
                Ar(e),
                e.status === 10 && (e.status = 11),
                e.trackedPostpones === null && Tr(e, e.pendingRootTasks === 0),
                Kr(e, r),
                Ur(e, {
                    push: function (e) {
                        return (e !== null && (s += e), !0);
                    },
                    destroy: function (e) {
                        ((i = !0), (o = e));
                    },
                }),
                i && o !== r)
            )
                throw o;
            if (!c) throw Error(a(426));
            return s;
        }
        ((e.renderToStaticMarkup = function (e, t) {
            return Yr(
                e,
                t,
                !0,
                `The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server`,
            );
        }),
            (e.renderToString = function (e, t) {
                return Yr(
                    e,
                    t,
                    !1,
                    `The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server`,
                );
            }),
            (e.version = `19.3.0`));
    }),
    a = e((e) => {
        var r = t(),
            i = n();
        function a(e) {
            var t = `https://react.dev/errors/` + e;
            if (1 < arguments.length) {
                t += `?args[]=` + encodeURIComponent(arguments[1]);
                for (var n = 2; n < arguments.length; n++) t += `&args[]=` + encodeURIComponent(arguments[n]);
            }
            return (
                `Minified React error #` +
                e +
                `; visit ` +
                t +
                ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
            );
        }
        var o = Symbol.for(`react.transitional.element`),
            s = Symbol.for(`react.portal`),
            c = Symbol.for(`react.fragment`),
            l = Symbol.for(`react.strict_mode`),
            u = Symbol.for(`react.profiler`),
            d = Symbol.for(`react.consumer`),
            f = Symbol.for(`react.context`),
            p = Symbol.for(`react.forward_ref`),
            m = Symbol.for(`react.suspense`),
            h = Symbol.for(`react.suspense_list`),
            g = Symbol.for(`react.memo`),
            _ = Symbol.for(`react.lazy`),
            v = Symbol.for(`react.scope`),
            y = Symbol.for(`react.activity`),
            b = Symbol.for(`react.legacy_hidden`),
            x = Symbol.for(`react.memo_cache_sentinel`),
            S = Symbol.for(`react.view_transition`),
            C = Symbol.for(`react.recoverable`),
            w = Symbol.iterator;
        function T(e) {
            return typeof e != `object` || !e
                ? null
                : ((e = (w && e[w]) || e[`@@iterator`]), typeof e == `function` ? e : null);
        }
        var ee = Symbol.for(`react.optimistic_key`),
            te = Array.isArray;
        function ne(e, t) {
            var n = e.length & 3,
                r = e.length - n,
                i = t;
            for (t = 0; t < r;) {
                var a =
                    (e.charCodeAt(t) & 255) |
                    ((e.charCodeAt(++t) & 255) << 8) |
                    ((e.charCodeAt(++t) & 255) << 16) |
                    ((e.charCodeAt(++t) & 255) << 24);
                (++t,
                    (a = (3432918353 * (a & 65535) + (((3432918353 * (a >>> 16)) & 65535) << 16)) | 0),
                    (a = (a << 15) | (a >>> 17)),
                    (a = (461845907 * (a & 65535) + (((461845907 * (a >>> 16)) & 65535) << 16)) | 0),
                    (i ^= a),
                    (i = (i << 13) | (i >>> 19)),
                    (i = (5 * (i & 65535) + (((5 * (i >>> 16)) & 65535) << 16)) | 0),
                    (i = (i & 65535) + 27492 + ((((i >>> 16) + 58964) & 65535) << 16)));
            }
            switch (((a = 0), n)) {
                case 3:
                    a ^= (e.charCodeAt(t + 2) & 255) << 16;
                case 2:
                    a ^= (e.charCodeAt(t + 1) & 255) << 8;
                case 1:
                    ((a ^= e.charCodeAt(t) & 255),
                        (a = (3432918353 * (a & 65535) + (((3432918353 * (a >>> 16)) & 65535) << 16)) | 0),
                        (a = (a << 15) | (a >>> 17)),
                        (i ^= (461845907 * (a & 65535) + (((461845907 * (a >>> 16)) & 65535) << 16)) | 0));
            }
            return (
                (i ^= e.length),
                (i ^= i >>> 16),
                (i = (2246822507 * (i & 65535) + (((2246822507 * (i >>> 16)) & 65535) << 16)) | 0),
                (i ^= i >>> 13),
                (i = (3266489909 * (i & 65535) + (((3266489909 * (i >>> 16)) & 65535) << 16)) | 0),
                (i ^ (i >>> 16)) >>> 0
            );
        }
        var E = new MessageChannel(),
            D = [];
        E.port1.onmessage = function () {
            var e = D.shift();
            e && e();
        };
        function O(e) {
            (D.push(e), E.port2.postMessage(null));
        }
        function re(e) {
            setTimeout(function () {
                throw e;
            });
        }
        var k = Promise,
            ie =
                typeof queueMicrotask == `function`
                    ? queueMicrotask
                    : function (e) {
                          k.resolve(null).then(e).catch(re);
                      },
            ae = null,
            A = 0;
        function j(e, t) {
            if (t.byteLength !== 0) {
                if (2048 < t.byteLength)
                    (0 < A && (e.enqueue(new Uint8Array(ae.buffer, 0, A)), (ae = new Uint8Array(2048)), (A = 0)),
                        e.enqueue(t));
                else {
                    var n = ae.length - A;
                    (n < t.byteLength &&
                        (n === 0 ? e.enqueue(ae) : (ae.set(t.subarray(0, n), A), e.enqueue(ae), (t = t.subarray(n))),
                        (ae = new Uint8Array(2048)),
                        (A = 0)),
                        ae.set(t, A),
                        (A += t.byteLength));
                }
            }
        }
        function M(e, t) {
            return (j(e, t), !0);
        }
        function oe(e) {
            ae && 0 < A && (e.enqueue(new Uint8Array(ae.buffer, 0, A)), (ae = null), (A = 0));
        }
        var se = new TextEncoder();
        function N(e) {
            return se.encode(e);
        }
        function P(e) {
            return se.encode(e);
        }
        function F(e) {
            return e.byteLength;
        }
        function ce(e, t) {
            typeof e.error == `function` ? e.error(t) : e.close();
        }
        var le = Object.assign,
            I = Object.prototype.hasOwnProperty,
            ue = RegExp(
                `^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`,
            ),
            de = {},
            fe = {};
        function pe(e) {
            return I.call(fe, e) ? !0 : I.call(de, e) ? !1 : ue.test(e) ? (fe[e] = !0) : ((de[e] = !0), !1);
        }
        var me = new Set(
                `animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(
                    ` `,
                ),
            ),
            he = new Map([
                [`acceptCharset`, `accept-charset`],
                [`htmlFor`, `for`],
                [`httpEquiv`, `http-equiv`],
                [`crossOrigin`, `crossorigin`],
                [`accentHeight`, `accent-height`],
                [`alignmentBaseline`, `alignment-baseline`],
                [`arabicForm`, `arabic-form`],
                [`baselineShift`, `baseline-shift`],
                [`capHeight`, `cap-height`],
                [`clipPath`, `clip-path`],
                [`clipRule`, `clip-rule`],
                [`colorInterpolation`, `color-interpolation`],
                [`colorInterpolationFilters`, `color-interpolation-filters`],
                [`colorProfile`, `color-profile`],
                [`colorRendering`, `color-rendering`],
                [`dominantBaseline`, `dominant-baseline`],
                [`enableBackground`, `enable-background`],
                [`fillOpacity`, `fill-opacity`],
                [`fillRule`, `fill-rule`],
                [`floodColor`, `flood-color`],
                [`floodOpacity`, `flood-opacity`],
                [`fontFamily`, `font-family`],
                [`fontSize`, `font-size`],
                [`fontSizeAdjust`, `font-size-adjust`],
                [`fontStretch`, `font-stretch`],
                [`fontStyle`, `font-style`],
                [`fontVariant`, `font-variant`],
                [`fontWeight`, `font-weight`],
                [`glyphName`, `glyph-name`],
                [`glyphOrientationHorizontal`, `glyph-orientation-horizontal`],
                [`glyphOrientationVertical`, `glyph-orientation-vertical`],
                [`horizAdvX`, `horiz-adv-x`],
                [`horizOriginX`, `horiz-origin-x`],
                [`imageRendering`, `image-rendering`],
                [`letterSpacing`, `letter-spacing`],
                [`lightingColor`, `lighting-color`],
                [`markerEnd`, `marker-end`],
                [`markerMid`, `marker-mid`],
                [`markerStart`, `marker-start`],
                [`maskType`, `mask-type`],
                [`overlinePosition`, `overline-position`],
                [`overlineThickness`, `overline-thickness`],
                [`paintOrder`, `paint-order`],
                [`panose-1`, `panose-1`],
                [`pointerEvents`, `pointer-events`],
                [`renderingIntent`, `rendering-intent`],
                [`shapeRendering`, `shape-rendering`],
                [`stopColor`, `stop-color`],
                [`stopOpacity`, `stop-opacity`],
                [`strikethroughPosition`, `strikethrough-position`],
                [`strikethroughThickness`, `strikethrough-thickness`],
                [`strokeDasharray`, `stroke-dasharray`],
                [`strokeDashoffset`, `stroke-dashoffset`],
                [`strokeLinecap`, `stroke-linecap`],
                [`strokeLinejoin`, `stroke-linejoin`],
                [`strokeMiterlimit`, `stroke-miterlimit`],
                [`strokeOpacity`, `stroke-opacity`],
                [`strokeWidth`, `stroke-width`],
                [`textAnchor`, `text-anchor`],
                [`textDecoration`, `text-decoration`],
                [`textRendering`, `text-rendering`],
                [`transformOrigin`, `transform-origin`],
                [`underlinePosition`, `underline-position`],
                [`underlineThickness`, `underline-thickness`],
                [`unicodeBidi`, `unicode-bidi`],
                [`unicodeRange`, `unicode-range`],
                [`unitsPerEm`, `units-per-em`],
                [`vAlphabetic`, `v-alphabetic`],
                [`vHanging`, `v-hanging`],
                [`vIdeographic`, `v-ideographic`],
                [`vMathematical`, `v-mathematical`],
                [`vectorEffect`, `vector-effect`],
                [`vertAdvY`, `vert-adv-y`],
                [`vertOriginX`, `vert-origin-x`],
                [`vertOriginY`, `vert-origin-y`],
                [`wordSpacing`, `word-spacing`],
                [`writingMode`, `writing-mode`],
                [`xmlnsXlink`, `xmlns:xlink`],
                [`xHeight`, `x-height`],
            ]),
            ge = /["'&<>]/;
        function L(e) {
            if (typeof e == `boolean` || typeof e == `number` || typeof e == `bigint`) return `` + e;
            e = `` + e;
            var t = ge.exec(e);
            if (t) {
                var n = ``,
                    r,
                    i = 0;
                for (r = t.index; r < e.length; r++) {
                    switch (e.charCodeAt(r)) {
                        case 34:
                            t = `&quot;`;
                            break;
                        case 38:
                            t = `&amp;`;
                            break;
                        case 39:
                            t = `&#x27;`;
                            break;
                        case 60:
                            t = `&lt;`;
                            break;
                        case 62:
                            t = `&gt;`;
                            break;
                        default:
                            continue;
                    }
                    (i !== r && (n += e.slice(i, r)), (i = r + 1), (n += t));
                }
                e = i === r ? n : n + e.slice(i, r);
            }
            return e;
        }
        var _e = /([A-Z])/g,
            ve = /^ms-/,
            ye =
                /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
        function be(e) {
            return ye.test(`` + e)
                ? `javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`
                : e;
        }
        var xe = r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            Se = i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            Ce = { pending: !1, data: null, method: null, action: null },
            R = Se.d;
        Se.d = { f: R.f, r: R.r, D: xr, C: Sr, L: Cr, m: wr, X: Er, S: Tr, M: Dr };
        var we = [],
            Te = null;
        P(`"></template>`);
        var Ee = P(`<script`),
            De = P(`<\/script>`),
            Oe = P(`<script src="`),
            z = P(`<script type="module" src="`),
            ke = P(` nonce="`),
            Ae = P(` integrity="`),
            je = P(` crossorigin="`),
            Me = P(` async=""><\/script>`),
            Ne = P(`<style`),
            Pe = /(<\/|<)(s)(cript)/gi;
        function Fe(e, t, n, r) {
            return `` + t + (n === `s` ? `\\u0073` : `\\u0053`) + r;
        }
        var Ie = P(`<script type="importmap">`),
            Le = P(`<\/script>`);
        function Re(e, t, n, r, i, a) {
            n = typeof t == `string` ? t : t && t.script;
            var o = n === void 0 ? Ee : P(`<script nonce="` + L(n) + `"`),
                s = typeof t == `string` ? void 0 : t && t.style,
                c = s === void 0 ? Ne : P(`<style nonce="` + L(s) + `"`),
                l = e.idPrefix,
                u = [],
                d = e.bootstrapScriptContent,
                f = e.bootstrapScripts,
                p = e.bootstrapModules;
            if (
                (d !== void 0 && (u.push(o), pr(u, e), u.push(G, N((`` + d).replace(Pe, Fe)), De)),
                (d = []),
                r !== void 0 &&
                    (d.push(n === void 0 ? Ie : P(`<script type="importmap" nonce="` + L(n) + `">`)),
                    d.push(N((`` + JSON.stringify(r)).replace(Pe, Fe))),
                    d.push(Le)),
                (r = i
                    ? {
                          preconnects: ``,
                          fontPreloads: ``,
                          highImagePreloads: ``,
                          remainingCapacity: 2 + (typeof a == `number` ? a : 2e3),
                      }
                    : null),
                (i = {
                    placeholderPrefix: P(l + `P:`),
                    segmentPrefix: P(l + `S:`),
                    boundaryPrefix: P(l + `B:`),
                    startInlineScript: o,
                    startInlineStyle: c,
                    preamble: Be(),
                    externalRuntimeScript: null,
                    bootstrapChunks: u,
                    importMapChunks: d,
                    onHeaders: i,
                    headers: r,
                    resets: {
                        font: {},
                        dns: {},
                        connect: { default: {}, anonymous: {}, credentials: {} },
                        image: {},
                        style: {},
                    },
                    charsetChunks: [],
                    viewportChunks: [],
                    hoistableChunks: [],
                    preconnects: new Set(),
                    fontPreloads: new Set(),
                    highImagePreloads: new Set(),
                    styles: new Map(),
                    bootstrapScripts: new Set(),
                    scripts: new Set(),
                    bulkPreloads: new Set(),
                    preloads: {
                        images: new Map(),
                        stylesheets: new Map(),
                        scripts: new Map(),
                        moduleScripts: new Map(),
                    },
                    nonce: { script: n, style: s },
                    hoistableState: null,
                    stylesToHoist: !1,
                }),
                f !== void 0)
            )
                for (r = 0; r < f.length; r++)
                    ((l = f[r]),
                        (s = o = void 0),
                        (c = { rel: `preload`, as: `script`, fetchPriority: `low`, nonce: t }),
                        typeof l == `string`
                            ? (c.href = a = l)
                            : ((c.href = a = l.src),
                              (c.integrity = s = typeof l.integrity == `string` ? l.integrity : void 0),
                              (c.crossOrigin = o =
                                  typeof l == `string` || l.crossOrigin == null
                                      ? void 0
                                      : l.crossOrigin === `use-credentials`
                                        ? `use-credentials`
                                        : ``)),
                        (l = e),
                        (d = a),
                        (l.scriptResources[d] = null),
                        (l.moduleScriptResources[d] = null),
                        (l = []),
                        vt(l, c),
                        i.bootstrapScripts.add(l),
                        u.push(Oe, N(L(a)), H),
                        n && u.push(ke, N(L(n)), H),
                        typeof s == `string` && u.push(Ae, N(L(s)), H),
                        typeof o == `string` && u.push(je, N(L(o)), H),
                        pr(u, e),
                        u.push(Me));
            if (p !== void 0)
                for (t = 0; t < p.length; t++)
                    ((s = p[t]),
                        (a = r = void 0),
                        (o = { rel: `modulepreload`, fetchPriority: `low`, nonce: n }),
                        typeof s == `string`
                            ? (o.href = f = s)
                            : ((o.href = f = s.src),
                              (o.integrity = a = typeof s.integrity == `string` ? s.integrity : void 0),
                              (o.crossOrigin = r =
                                  typeof s == `string` || s.crossOrigin == null
                                      ? void 0
                                      : s.crossOrigin === `use-credentials`
                                        ? `use-credentials`
                                        : ``)),
                        (s = e),
                        (c = f),
                        (s.scriptResources[c] = null),
                        (s.moduleScriptResources[c] = null),
                        (s = []),
                        vt(s, o),
                        i.bootstrapScripts.add(s),
                        u.push(z, N(L(f)), H),
                        n && u.push(ke, N(L(n)), H),
                        typeof a == `string` && u.push(Ae, N(L(a)), H),
                        typeof r == `string` && u.push(je, N(L(r)), H),
                        pr(u, e),
                        u.push(Me));
            return i;
        }
        function ze(e, t, n, r, i) {
            return {
                idPrefix: e === void 0 ? `` : e,
                nextFormID: 0,
                streamingFormat: 0,
                bootstrapScriptContent: n,
                bootstrapScripts: r,
                bootstrapModules: i,
                instructions: 0,
                hasBody: !1,
                hasHtml: !1,
                unknownResources: {},
                dnsResources: {},
                connectResources: { default: {}, anonymous: {}, credentials: {} },
                imageResources: {},
                styleResources: {},
                scriptResources: {},
                moduleUnknownResources: {},
                moduleScriptResources: {},
            };
        }
        function Be() {
            return { htmlChunks: null, headChunks: null, bodyChunks: null };
        }
        function Ve(e, t, n, r) {
            return { insertionMode: e, selectedValue: t, tagScope: n, viewTransition: r };
        }
        function He(e) {
            return Ve(
                e === `http://www.w3.org/2000/svg` ? 4 : e === `http://www.w3.org/1998/Math/MathML` ? 5 : 0,
                null,
                0,
                null,
            );
        }
        function Ue(e, t, n) {
            var r = e.tagScope & -25;
            switch (t) {
                case `noscript`:
                    return Ve(2, null, r | 1, null);
                case `select`:
                    return Ve(2, n.value == null ? n.defaultValue : n.value, r, null);
                case `svg`:
                    return Ve(4, null, r, null);
                case `picture`:
                    return Ve(2, null, r | 2, null);
                case `math`:
                    return Ve(5, null, r, null);
                case `foreignObject`:
                    return Ve(2, null, r, null);
                case `table`:
                    return Ve(6, null, r, null);
                case `thead`:
                case `tbody`:
                case `tfoot`:
                    return Ve(7, null, r, null);
                case `colgroup`:
                    return Ve(9, null, r, null);
                case `tr`:
                    return Ve(8, null, r, null);
                case `head`:
                    if (2 > e.insertionMode) return Ve(3, null, r, null);
                    break;
                case `html`:
                    if (e.insertionMode === 0) return Ve(1, null, r, null);
            }
            return 6 <= e.insertionMode || 2 > e.insertionMode
                ? Ve(2, null, r, null)
                : e.viewTransition !== null || e.tagScope !== r
                  ? Ve(e.insertionMode, e.selectedValue, r, null)
                  : e;
        }
        function We(e) {
            return e === null
                ? null
                : {
                      update: e.update,
                      enter: `none`,
                      exit: `none`,
                      share: e.update,
                      parentEnter: `none`,
                      parentExit: `none`,
                      name: e.autoName,
                      autoName: e.autoName,
                      nameIdx: 0,
                  };
        }
        function Ge(e, t) {
            return (
                t.tagScope & 32 && (e.instructions |= 128),
                Ve(t.insertionMode, t.selectedValue, t.tagScope | 12, We(t.viewTransition))
            );
        }
        function Ke(e, t) {
            e = We(t.viewTransition);
            var n = t.tagScope | 16;
            return (e !== null && e.share !== `none` && (n |= 64), Ve(t.insertionMode, t.selectedValue, n, e));
        }
        function qe(e, t, n) {
            return ((e = `_` + e.idPrefix + `R_` + t), 0 < n && (e += `H` + n.toString(32)), e + `_`);
        }
        var Je = P(`<!-- -->`);
        function Ye(e, t, n, r) {
            return t === `` ? r : (r && e.push(Je), e.push(N(L(t))), !0);
        }
        function Xe(e, t) {
            ((t = t.viewTransition),
                t !== null &&
                    (t.name !== `auto` &&
                        (U(e, `vt-name`, t.nameIdx === 0 ? t.name : t.name + `_` + t.nameIdx), t.nameIdx++),
                    U(e, `vt-update`, t.update),
                    t.enter !== `none` && U(e, `vt-enter`, t.enter),
                    t.exit !== `none` && U(e, `vt-exit`, t.exit),
                    t.share !== `none` && U(e, `vt-share`, t.share)));
        }
        var B = new Map(),
            Ze = P(` style="`),
            Qe = P(`:`),
            $e = P(`;`);
        function V(e, t) {
            if (typeof t != `object`) throw Error(a(62));
            var n = !0,
                r;
            for (r in t)
                if (I.call(t, r)) {
                    var i = t[r];
                    if (i != null && typeof i != `boolean` && i !== ``) {
                        if (r.indexOf(`--`) === 0) {
                            var o = N(L(r));
                            i = N(L((`` + i).trim()));
                        } else
                            ((o = B.get(r)),
                                o === void 0 &&
                                    ((o = P(L(r.replace(_e, `-$1`).toLowerCase().replace(ve, `-ms-`)))), B.set(r, o)),
                                (i =
                                    typeof i == `number`
                                        ? i === 0 || me.has(r)
                                            ? N(`` + i)
                                            : N(i + `px`)
                                        : N(L((`` + i).trim()))));
                        n ? ((n = !1), e.push(Ze, o, Qe, i)) : e.push($e, o, Qe, i);
                    }
                }
            n || e.push(H);
        }
        var et = P(` `),
            tt = P(`="`),
            H = P(`"`),
            nt = P(`=""`);
        function rt(e, t, n) {
            n && typeof n != `function` && typeof n != `symbol` && e.push(et, N(t), nt);
        }
        function U(e, t, n) {
            typeof n != `function` && typeof n != `symbol` && typeof n != `boolean` && e.push(et, N(t), tt, N(L(n)), H);
        }
        var it = P(L(`javascript:throw new Error('React form unexpectedly submitted.')`)),
            at = P(`<input type="hidden"`);
        function ot(e, t) {
            (this.push(at), st(e), U(this, `name`, t), U(this, `value`, e), this.push(ut));
        }
        function st(e) {
            if (typeof e != `string`) throw Error(a(480));
        }
        function ct(e, t) {
            if (typeof t.$$FORM_ACTION == `function`) {
                var n = e.nextFormID++;
                e = e.idPrefix + n;
                try {
                    var r = t.$$FORM_ACTION(e);
                    return (r && r.data?.forEach(st), r);
                } catch (e) {
                    if (typeof e == `object` && e && typeof e.then == `function`) throw e;
                }
            }
            return null;
        }
        function lt(e, t, n, r, i, a, o, s) {
            var c = null;
            if (typeof r == `function`) {
                var l = ct(t, r);
                l === null
                    ? (e.push(et, N(`formAction`), tt, it, H), (o = a = i = r = s = null), ht(t, n))
                    : ((s = l.name),
                      (r = l.action || ``),
                      (i = l.encType),
                      (a = l.method),
                      (o = l.target),
                      (c = l.data));
            }
            return (
                s != null && W(e, `name`, s),
                r != null && W(e, `formAction`, r),
                i != null && W(e, `formEncType`, i),
                a != null && W(e, `formMethod`, a),
                o != null && W(e, `formTarget`, o),
                c
            );
        }
        function W(e, t, n) {
            switch (t) {
                case `className`:
                    U(e, `class`, n);
                    break;
                case `tabIndex`:
                    U(e, `tabindex`, n);
                    break;
                case `dir`:
                case `role`:
                case `viewBox`:
                case `width`:
                case `height`:
                    U(e, t, n);
                    break;
                case `style`:
                    V(e, n);
                    break;
                case `src`:
                case `href`:
                    if (n === ``) break;
                case `action`:
                case `formAction`:
                    if (n == null || typeof n == `function` || typeof n == `symbol` || typeof n == `boolean`) break;
                    ((n = be(`` + n)), e.push(et, N(t), tt, N(L(n)), H));
                    break;
                case `defaultValue`:
                case `defaultChecked`:
                case `innerHTML`:
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `ref`:
                    break;
                case `autoFocus`:
                case `multiple`:
                case `muted`:
                    rt(e, t.toLowerCase(), n);
                    break;
                case `xlinkHref`:
                    if (typeof n == `function` || typeof n == `symbol` || typeof n == `boolean`) break;
                    ((n = be(`` + n)), e.push(et, N(`xlink:href`), tt, N(L(n)), H));
                    break;
                case `contentEditable`:
                case `spellCheck`:
                case `draggable`:
                case `value`:
                case `autoReverse`:
                case `externalResourcesRequired`:
                case `focusable`:
                case `preserveAlpha`:
                    typeof n != `function` && typeof n != `symbol` && e.push(et, N(t), tt, N(L(n)), H);
                    break;
                case `inert`:
                case `allowFullScreen`:
                case `async`:
                case `autoPlay`:
                case `controls`:
                case `credentialless`:
                case `default`:
                case `defer`:
                case `disabled`:
                case `disablePictureInPicture`:
                case `disableRemotePlayback`:
                case `formNoValidate`:
                case `hidden`:
                case `loop`:
                case `noModule`:
                case `noValidate`:
                case `open`:
                case `playsInline`:
                case `readOnly`:
                case `required`:
                case `reversed`:
                case `scoped`:
                case `seamless`:
                case `itemScope`:
                    n && typeof n != `function` && typeof n != `symbol` && e.push(et, N(t), nt);
                    break;
                case `capture`:
                case `download`:
                    !0 === n
                        ? e.push(et, N(t), nt)
                        : !1 !== n &&
                          typeof n != `function` &&
                          typeof n != `symbol` &&
                          e.push(et, N(t), tt, N(L(n)), H);
                    break;
                case `cols`:
                case `rows`:
                case `size`:
                case `span`:
                    typeof n != `function` &&
                        typeof n != `symbol` &&
                        !isNaN(n) &&
                        1 <= n &&
                        e.push(et, N(t), tt, N(L(n)), H);
                    break;
                case `rowSpan`:
                case `start`:
                    typeof n == `function` || typeof n == `symbol` || isNaN(n) || e.push(et, N(t), tt, N(L(n)), H);
                    break;
                case `xlinkActuate`:
                    U(e, `xlink:actuate`, n);
                    break;
                case `xlinkArcrole`:
                    U(e, `xlink:arcrole`, n);
                    break;
                case `xlinkRole`:
                    U(e, `xlink:role`, n);
                    break;
                case `xlinkShow`:
                    U(e, `xlink:show`, n);
                    break;
                case `xlinkTitle`:
                    U(e, `xlink:title`, n);
                    break;
                case `xlinkType`:
                    U(e, `xlink:type`, n);
                    break;
                case `xmlBase`:
                    U(e, `xml:base`, n);
                    break;
                case `xmlLang`:
                    U(e, `xml:lang`, n);
                    break;
                case `xmlSpace`:
                    U(e, `xml:space`, n);
                    break;
                default:
                    if (
                        (!(2 < t.length) || (t[0] !== `o` && t[0] !== `O`) || (t[1] !== `n` && t[1] !== `N`)) &&
                        ((t = he.get(t) || t), pe(t))
                    ) {
                        switch (typeof n) {
                            case `function`:
                            case `symbol`:
                                return;
                            case `boolean`:
                                var r = t.toLowerCase().slice(0, 5);
                                if (r !== `data-` && r !== `aria-`) return;
                        }
                        e.push(et, N(t), tt, N(L(n)), H);
                    }
            }
        }
        var G = P(`>`),
            ut = P(`/>`);
        function dt(e, t, n) {
            if (t != null) {
                if (n != null) throw Error(a(60));
                if (typeof t != `object` || !(`__html` in t)) throw Error(a(61));
                ((t = t.__html), t != null && e.push(N(`` + t)));
            }
        }
        function ft(e) {
            var t = ``;
            return (
                r.Children.forEach(e, function (e) {
                    e != null && (t += e);
                }),
                t
            );
        }
        var pt = P(` selected=""`),
            mt = P(
                `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`,
            );
        function ht(e, t) {
            if (!(e.instructions & 16)) {
                e.instructions |= 16;
                var n = t.preamble,
                    r = t.bootstrapChunks;
                (n.htmlChunks || n.headChunks) && r.length === 0
                    ? (r.push(t.startInlineScript), pr(r, e), r.push(G, mt, De))
                    : r.unshift(t.startInlineScript, G, mt, De);
            }
        }
        var gt = P(`<!--F!-->`),
            _t = P(`<!--F-->`);
        function vt(e, t) {
            for (var n in (e.push(Mt(`link`)), t))
                if (I.call(t, n)) {
                    var r = t[n];
                    if (r != null)
                        switch (n) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                throw Error(a(399, `link`));
                            default:
                                W(e, n, r);
                        }
                }
            return (e.push(ut), null);
        }
        var yt = /(<\/|<)(s)(tyle)/gi;
        function bt(e, t, n, r) {
            return `` + t + (n === `s` ? `\\73 ` : `\\53 `) + r;
        }
        function xt(e, t, n, r) {
            for (var i in (e.push(Mt(n)), t))
                if (I.call(t, i)) {
                    var o = t[i];
                    if (o != null)
                        switch (i) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                throw Error(a(399, n));
                            default:
                                W(e, i, o);
                        }
                }
            return (Xe(e, r), e.push(ut), null);
        }
        function St(e, t) {
            e.push(Mt(`title`));
            var n = null,
                r = null,
                i;
            for (i in t)
                if (I.call(t, i)) {
                    var a = t[i];
                    if (a != null)
                        switch (i) {
                            case `children`:
                                n = a;
                                break;
                            case `dangerouslySetInnerHTML`:
                                r = a;
                                break;
                            default:
                                W(e, i, a);
                        }
                }
            return (
                e.push(G),
                (t = Array.isArray(n) ? (2 > n.length ? n[0] : null) : n),
                typeof t != `function` && typeof t != `symbol` && t != null && e.push(N(L(`` + t))),
                dt(e, r, n),
                e.push(It(`title`)),
                null
            );
        }
        var Ct = P(`<!--head-->`),
            wt = P(`<!--body-->`),
            Tt = P(`<!--html-->`);
        function Et(e, t) {
            e.push(Mt(`script`));
            var n = null,
                r = null,
                i;
            for (i in t)
                if (I.call(t, i)) {
                    var a = t[i];
                    if (a != null)
                        switch (i) {
                            case `children`:
                                n = a;
                                break;
                            case `dangerouslySetInnerHTML`:
                                r = a;
                                break;
                            default:
                                W(e, i, a);
                        }
                }
            return (
                e.push(G),
                dt(e, r, n),
                typeof n == `string` && e.push(N((`` + n).replace(Pe, Fe))),
                e.push(It(`script`)),
                null
            );
        }
        function Dt(e, t, n, r) {
            e.push(Mt(n));
            var i = (n = null),
                a;
            for (a in t)
                if (I.call(t, a)) {
                    var o = t[a];
                    if (o != null)
                        switch (a) {
                            case `children`:
                                n = o;
                                break;
                            case `dangerouslySetInnerHTML`:
                                i = o;
                                break;
                            default:
                                W(e, a, o);
                        }
                }
            return (Xe(e, r), e.push(G), dt(e, i, n), n);
        }
        function Ot(e, t, n, r) {
            e.push(Mt(n));
            var i = (n = null),
                a;
            for (a in t)
                if (I.call(t, a)) {
                    var o = t[a];
                    if (o != null)
                        switch (a) {
                            case `children`:
                                n = o;
                                break;
                            case `dangerouslySetInnerHTML`:
                                i = o;
                                break;
                            default:
                                W(e, a, o);
                        }
                }
            return (Xe(e, r), e.push(G), dt(e, i, n), typeof n == `string` ? (e.push(N(L(n))), null) : n);
        }
        var kt = P(`
`),
            At = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/,
            jt = new Map();
        function Mt(e) {
            var t = jt.get(e);
            if (t === void 0) {
                if (!At.test(e)) throw Error(a(65, e));
                ((t = P(`<` + e)), jt.set(e, t));
            }
            return t;
        }
        var Nt = P(`<!DOCTYPE html>`);
        function Pt(e, t, n, r, i, o, s, c, l) {
            switch (t) {
                case `div`:
                case `span`:
                case `svg`:
                case `path`:
                    break;
                case `a`:
                    e.push(Mt(`a`));
                    var u = null,
                        d = null,
                        f;
                    for (f in n)
                        if (I.call(n, f)) {
                            var p = n[f];
                            if (p != null)
                                switch (f) {
                                    case `children`:
                                        u = p;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        d = p;
                                        break;
                                    case `href`:
                                        p === `` ? U(e, `href`, ``) : W(e, f, p);
                                        break;
                                    default:
                                        W(e, f, p);
                                }
                        }
                    if ((Xe(e, c), e.push(G), dt(e, d, u), typeof u == `string`)) {
                        e.push(N(L(u)));
                        var m = null;
                    } else m = u;
                    return m;
                case `g`:
                case `p`:
                case `li`:
                    break;
                case `select`:
                    e.push(Mt(`select`));
                    var h = null,
                        g = null,
                        _;
                    for (_ in n)
                        if (I.call(n, _)) {
                            var v = n[_];
                            if (v != null)
                                switch (_) {
                                    case `children`:
                                        h = v;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        g = v;
                                        break;
                                    case `defaultValue`:
                                    case `value`:
                                        break;
                                    default:
                                        W(e, _, v);
                                }
                        }
                    return (Xe(e, c), e.push(G), dt(e, g, h), h);
                case `option`:
                    var y = c.selectedValue;
                    e.push(Mt(`option`));
                    var b = null,
                        x = null,
                        S = null,
                        C = null,
                        w;
                    for (w in n)
                        if (I.call(n, w)) {
                            var T = n[w];
                            if (T != null)
                                switch (w) {
                                    case `children`:
                                        b = T;
                                        break;
                                    case `selected`:
                                        S = T;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        C = T;
                                        break;
                                    case `value`:
                                        x = T;
                                    default:
                                        W(e, w, T);
                                }
                        }
                    if (y != null) {
                        var ee = x === null ? ft(b) : `` + x;
                        if (te(y)) {
                            for (var ne = 0; ne < y.length; ne++)
                                if (`` + y[ne] === ee) {
                                    e.push(pt);
                                    break;
                                }
                        } else `` + y === ee && e.push(pt);
                    } else S && e.push(pt);
                    return (e.push(G), dt(e, C, b), b);
                case `textarea`:
                    e.push(Mt(`textarea`));
                    var E = null,
                        D = null,
                        O = null,
                        re;
                    for (re in n)
                        if (I.call(n, re)) {
                            var k = n[re];
                            if (k != null)
                                switch (re) {
                                    case `children`:
                                        O = k;
                                        break;
                                    case `value`:
                                        E = k;
                                        break;
                                    case `defaultValue`:
                                        D = k;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(91));
                                    default:
                                        W(e, re, k);
                                }
                        }
                    if ((E === null && D !== null && (E = D), Xe(e, c), e.push(G), O != null)) {
                        if (E != null) throw Error(a(92));
                        if (te(O)) {
                            if (1 < O.length) throw Error(a(93));
                            E = `` + O[0];
                        }
                        E = `` + O;
                    }
                    return (
                        typeof E == `string` &&
                            E[0] ===
                                `
` &&
                            e.push(kt),
                        E !== null && e.push(N(L(`` + E))),
                        null
                    );
                case `input`:
                    e.push(Mt(`input`));
                    var ie = null,
                        ae = null,
                        A = null,
                        j = null,
                        M = null,
                        oe = null,
                        se = null,
                        P = null,
                        F = null,
                        ce;
                    for (ce in n)
                        if (I.call(n, ce)) {
                            var ue = n[ce];
                            if (ue != null)
                                switch (ce) {
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(399, `input`));
                                    case `name`:
                                        ie = ue;
                                        break;
                                    case `formAction`:
                                        ae = ue;
                                        break;
                                    case `formEncType`:
                                        A = ue;
                                        break;
                                    case `formMethod`:
                                        j = ue;
                                        break;
                                    case `formTarget`:
                                        M = ue;
                                        break;
                                    case `defaultChecked`:
                                        F = ue;
                                        break;
                                    case `defaultValue`:
                                        se = ue;
                                        break;
                                    case `checked`:
                                        P = ue;
                                        break;
                                    case `value`:
                                        oe = ue;
                                        break;
                                    default:
                                        W(e, ce, ue);
                                }
                        }
                    var de = lt(e, r, i, ae, A, j, M, ie);
                    return (
                        P === null ? F !== null && rt(e, `checked`, F) : rt(e, `checked`, P),
                        oe === null ? se !== null && W(e, `value`, se) : W(e, `value`, oe),
                        Xe(e, c),
                        e.push(ut),
                        de?.forEach(ot, e),
                        null
                    );
                case `button`:
                    e.push(Mt(`button`));
                    var fe = null,
                        me = null,
                        he = null,
                        ge = null,
                        _e = null,
                        ve = null,
                        ye = null,
                        xe;
                    for (xe in n)
                        if (I.call(n, xe)) {
                            var Se = n[xe];
                            if (Se != null)
                                switch (xe) {
                                    case `children`:
                                        fe = Se;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        me = Se;
                                        break;
                                    case `name`:
                                        he = Se;
                                        break;
                                    case `formAction`:
                                        ge = Se;
                                        break;
                                    case `formEncType`:
                                        _e = Se;
                                        break;
                                    case `formMethod`:
                                        ve = Se;
                                        break;
                                    case `formTarget`:
                                        ye = Se;
                                        break;
                                    default:
                                        W(e, xe, Se);
                                }
                        }
                    var Ce = lt(e, r, i, ge, _e, ve, ye, he);
                    if ((Xe(e, c), e.push(G), Ce?.forEach(ot, e), dt(e, me, fe), typeof fe == `string`)) {
                        e.push(N(L(fe)));
                        var R = null;
                    } else R = fe;
                    return R;
                case `form`:
                    e.push(Mt(`form`));
                    var Te = null,
                        Ee = null,
                        De = null,
                        Oe = null,
                        z = null,
                        ke = null,
                        Ae;
                    for (Ae in n)
                        if (I.call(n, Ae)) {
                            var je = n[Ae];
                            if (je != null)
                                switch (Ae) {
                                    case `children`:
                                        Te = je;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        Ee = je;
                                        break;
                                    case `action`:
                                        De = je;
                                        break;
                                    case `encType`:
                                        Oe = je;
                                        break;
                                    case `method`:
                                        z = je;
                                        break;
                                    case `target`:
                                        ke = je;
                                        break;
                                    default:
                                        W(e, Ae, je);
                                }
                        }
                    var Me = null,
                        Ne = null;
                    if (typeof De == `function`) {
                        var Pe = ct(r, De);
                        Pe === null
                            ? (e.push(et, N(`action`), tt, it, H), (ke = z = Oe = De = null), ht(r, i))
                            : ((De = Pe.action || ``),
                              (Oe = Pe.encType),
                              (z = Pe.method),
                              (ke = Pe.target),
                              (Me = Pe.data),
                              (Ne = Pe.name));
                    }
                    if (
                        (De != null && W(e, `action`, De),
                        Oe != null && W(e, `encType`, Oe),
                        z != null && W(e, `method`, z),
                        ke != null && W(e, `target`, ke),
                        Xe(e, c),
                        e.push(G),
                        Ne !== null && (e.push(at), U(e, `name`, Ne), e.push(ut), Me?.forEach(ot, e)),
                        dt(e, Ee, Te),
                        typeof Te == `string`)
                    ) {
                        e.push(N(L(Te)));
                        var Fe = null;
                    } else Fe = Te;
                    return Fe;
                case `menuitem`:
                    for (var Ie in (e.push(Mt(`menuitem`)), n))
                        if (I.call(n, Ie)) {
                            var Le = n[Ie];
                            if (Le != null)
                                switch (Ie) {
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(400));
                                    default:
                                        W(e, Ie, Le);
                                }
                        }
                    return (Xe(e, c), e.push(G), null);
                case `object`:
                    e.push(Mt(`object`));
                    var Re = null,
                        ze = null,
                        Be;
                    for (Be in n)
                        if (I.call(n, Be)) {
                            var Ve = n[Be];
                            if (Ve != null)
                                switch (Be) {
                                    case `children`:
                                        Re = Ve;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        ze = Ve;
                                        break;
                                    case `data`:
                                        var He = be(`` + Ve);
                                        if (He === ``) break;
                                        e.push(et, N(`data`), tt, N(L(He)), H);
                                        break;
                                    default:
                                        W(e, Be, Ve);
                                }
                        }
                    if ((Xe(e, c), e.push(G), dt(e, ze, Re), typeof Re == `string`)) {
                        e.push(N(L(Re)));
                        var Ue = null;
                    } else Ue = Re;
                    return Ue;
                case `title`:
                    var We = c.tagScope & 1,
                        Ge = c.tagScope & 4;
                    if (c.insertionMode === 4 || We || n.itemProp != null) var Ke = St(e, n);
                    else Ge ? (Ke = null) : (St(i.hoistableChunks, n), (Ke = void 0));
                    return Ke;
                case `link`:
                    var qe = c.tagScope & 1,
                        Ye = c.tagScope & 4,
                        B = n.rel,
                        Ze = n.href,
                        Qe = n.precedence;
                    if (
                        c.insertionMode === 4 ||
                        qe ||
                        n.itemProp != null ||
                        typeof B != `string` ||
                        typeof Ze != `string` ||
                        Ze === ``
                    ) {
                        vt(e, n);
                        var $e = null;
                    } else if (n.rel === `stylesheet`) {
                        if (typeof Qe != `string` || n.disabled != null || n.onLoad || n.onError) $e = vt(e, n);
                        else {
                            var nt = i.styles.get(Qe),
                                st = r.styleResources.hasOwnProperty(Ze) ? r.styleResources[Ze] : void 0;
                            if (st !== null) {
                                ((r.styleResources[Ze] = null),
                                    nt ||
                                        ((nt = { precedence: N(L(Qe)), rules: [], hrefs: [], sheets: new Map() }),
                                        i.styles.set(Qe, nt)));
                                var mt = {
                                    state: 0,
                                    props: le({}, n, { 'data-precedence': n.precedence, precedence: null }),
                                };
                                if (st) {
                                    st.length === 2 && Or(mt.props, st);
                                    var gt = i.preloads.stylesheets.get(Ze);
                                    gt && 0 < gt.length ? (gt.length = 0) : (mt.state = 1);
                                }
                                (nt.sheets.set(Ze, mt), s && s.stylesheets.add(mt));
                            } else if (nt) {
                                var _t = nt.sheets.get(Ze);
                                _t && s && s.stylesheets.add(_t);
                            }
                            (l && e.push(Je), ($e = null));
                        }
                    } else
                        n.onLoad || n.onError
                            ? ($e = vt(e, n))
                            : (l && e.push(Je), ($e = Ye ? null : vt(i.hoistableChunks, n)));
                    return $e;
                case `script`:
                    var At = c.tagScope & 1,
                        jt = n.async;
                    if (
                        typeof n.src != `string` ||
                        !n.src ||
                        !jt ||
                        typeof jt == `function` ||
                        typeof jt == `symbol` ||
                        n.onLoad ||
                        n.onError ||
                        c.insertionMode === 4 ||
                        At ||
                        n.itemProp != null
                    )
                        var Pt = Et(e, n);
                    else {
                        var Ft = n.src;
                        if (n.type === `module`)
                            var Lt = r.moduleScriptResources,
                                Rt = i.preloads.moduleScripts;
                        else ((Lt = r.scriptResources), (Rt = i.preloads.scripts));
                        var zt = Lt.hasOwnProperty(Ft) ? Lt[Ft] : void 0;
                        if (zt !== null) {
                            Lt[Ft] = null;
                            var Bt = n;
                            if (zt) {
                                zt.length === 2 && ((Bt = le({}, n)), Or(Bt, zt));
                                var Vt = Rt.get(Ft);
                                Vt && (Vt.length = 0);
                            }
                            var Ht = [];
                            (i.scripts.add(Ht), Et(Ht, Bt));
                        }
                        (l && e.push(Je), (Pt = null));
                    }
                    return Pt;
                case `style`:
                    var Ut = c.tagScope & 1,
                        Wt = n.precedence,
                        Gt = n.href,
                        Kt = n.nonce;
                    if (
                        c.insertionMode === 4 ||
                        Ut ||
                        n.itemProp != null ||
                        typeof Wt != `string` ||
                        typeof Gt != `string` ||
                        Gt === ``
                    ) {
                        e.push(Mt(`style`));
                        var qt = null,
                            K = null,
                            Jt;
                        for (Jt in n)
                            if (I.call(n, Jt)) {
                                var Yt = n[Jt];
                                if (Yt != null)
                                    switch (Jt) {
                                        case `children`:
                                            qt = Yt;
                                            break;
                                        case `dangerouslySetInnerHTML`:
                                            K = Yt;
                                            break;
                                        default:
                                            W(e, Jt, Yt);
                                    }
                            }
                        e.push(G);
                        var Xt = Array.isArray(qt) ? (2 > qt.length ? qt[0] : null) : qt;
                        (typeof Xt != `function` &&
                            typeof Xt != `symbol` &&
                            Xt != null &&
                            e.push(N((`` + Xt).replace(yt, bt))),
                            dt(e, K, qt),
                            e.push(It(`style`)));
                        var Zt = null;
                    } else {
                        var Qt = i.styles.get(Wt);
                        if ((r.styleResources.hasOwnProperty(Gt) ? r.styleResources[Gt] : void 0) !== null) {
                            ((r.styleResources[Gt] = null),
                                Qt ||
                                    ((Qt = { precedence: N(L(Wt)), rules: [], hrefs: [], sheets: new Map() }),
                                    i.styles.set(Wt, Qt)));
                            var $t = i.nonce.style;
                            if (!$t || $t === Kt) {
                                Qt.hrefs.push(N(L(Gt)));
                                var en = Qt.rules,
                                    tn = null,
                                    nn = null,
                                    rn;
                                for (rn in n)
                                    if (I.call(n, rn)) {
                                        var q = n[rn];
                                        if (q != null)
                                            switch (rn) {
                                                case `children`:
                                                    tn = q;
                                                    break;
                                                case `dangerouslySetInnerHTML`:
                                                    nn = q;
                                            }
                                    }
                                var an = Array.isArray(tn) ? (2 > tn.length ? tn[0] : null) : tn;
                                (typeof an != `function` &&
                                    typeof an != `symbol` &&
                                    an != null &&
                                    en.push(N((`` + an).replace(yt, bt))),
                                    dt(en, nn, tn));
                            }
                        }
                        (Qt && s && s.styles.add(Qt), l && e.push(Je), (Zt = void 0));
                    }
                    return Zt;
                case `meta`:
                    var on = c.tagScope & 1,
                        sn = c.tagScope & 4;
                    if (c.insertionMode === 4 || on || n.itemProp != null) var cn = xt(e, n, `meta`, c);
                    else
                        (l && e.push(Je),
                            (cn = sn
                                ? null
                                : typeof n.charSet == `string`
                                  ? xt(i.charsetChunks, n, `meta`, c)
                                  : n.name === `viewport`
                                    ? xt(i.viewportChunks, n, `meta`, c)
                                    : xt(i.hoistableChunks, n, `meta`, c)));
                    return cn;
                case `listing`:
                case `pre`:
                    e.push(Mt(t));
                    var ln = null,
                        un = null,
                        dn;
                    for (dn in n)
                        if (I.call(n, dn)) {
                            var fn = n[dn];
                            if (fn != null)
                                switch (dn) {
                                    case `children`:
                                        ln = fn;
                                        break;
                                    case `dangerouslySetInnerHTML`:
                                        un = fn;
                                        break;
                                    default:
                                        W(e, dn, fn);
                                }
                        }
                    if ((Xe(e, c), e.push(G), un != null)) {
                        if (ln != null) throw Error(a(60));
                        if (typeof un != `object` || !(`__html` in un)) throw Error(a(61));
                        var pn = un.__html;
                        pn != null &&
                            (typeof pn == `string` &&
                            0 < pn.length &&
                            pn[0] ===
                                `
`
                                ? e.push(kt, N(pn))
                                : e.push(N(`` + pn)));
                    }
                    return (
                        typeof ln == `string` &&
                            ln[0] ===
                                `
` &&
                            e.push(kt),
                        ln
                    );
                case `img`:
                    var mn = c.tagScope & 3,
                        hn = n.src,
                        gn = n.srcSet;
                    if (
                        !(
                            n.loading === `lazy` ||
                            (!hn && !gn) ||
                            (typeof hn != `string` && hn != null) ||
                            (typeof gn != `string` && gn != null) ||
                            n.fetchPriority === `low` ||
                            mn
                        ) &&
                        (typeof hn != `string` ||
                            hn[4] !== `:` ||
                            (hn[0] !== `d` && hn[0] !== `D`) ||
                            (hn[1] !== `a` && hn[1] !== `A`) ||
                            (hn[2] !== `t` && hn[2] !== `T`) ||
                            (hn[3] !== `a` && hn[3] !== `A`)) &&
                        (typeof gn != `string` ||
                            gn[4] !== `:` ||
                            (gn[0] !== `d` && gn[0] !== `D`) ||
                            (gn[1] !== `a` && gn[1] !== `A`) ||
                            (gn[2] !== `t` && gn[2] !== `T`) ||
                            (gn[3] !== `a` && gn[3] !== `A`))
                    ) {
                        s !== null && c.tagScope & 64 && (s.suspenseyImages = !0);
                        var _n = typeof n.sizes == `string` ? n.sizes : void 0,
                            vn = gn
                                ? gn +
                                  `
` +
                                  (_n || ``)
                                : hn,
                            yn = i.preloads.images,
                            bn = yn.get(vn);
                        if (bn)
                            (n.fetchPriority === `high` || 10 > i.highImagePreloads.size) &&
                                (yn.delete(vn), i.highImagePreloads.add(bn));
                        else if (!r.imageResources.hasOwnProperty(vn)) {
                            r.imageResources[vn] = we;
                            var xn = n.crossOrigin,
                                Sn = typeof xn == `string` ? (xn === `use-credentials` ? xn : ``) : void 0,
                                Cn = i.headers,
                                wn;
                            Cn &&
                            0 < Cn.remainingCapacity &&
                            typeof n.srcSet != `string` &&
                            (n.fetchPriority === `high` || 500 > Cn.highImagePreloads.length) &&
                            ((wn = kr(hn, `image`, {
                                imageSrcSet: n.srcSet,
                                imageSizes: n.sizes,
                                crossOrigin: Sn,
                                integrity: n.integrity,
                                nonce: n.nonce,
                                type: n.type,
                                fetchPriority: n.fetchPriority,
                                referrerPolicy: n.referrerPolicy,
                            })),
                            0 <= (Cn.remainingCapacity -= wn.length + 2))
                                ? ((i.resets.image[vn] = we),
                                  Cn.highImagePreloads && (Cn.highImagePreloads += `, `),
                                  (Cn.highImagePreloads += wn))
                                : ((bn = []),
                                  vt(bn, {
                                      rel: `preload`,
                                      as: `image`,
                                      href: gn ? void 0 : hn,
                                      imageSrcSet: gn,
                                      imageSizes: _n,
                                      crossOrigin: Sn,
                                      integrity: n.integrity,
                                      type: n.type,
                                      fetchPriority: n.fetchPriority,
                                      referrerPolicy: n.referrerPolicy,
                                  }),
                                  n.fetchPriority === `high` || 10 > i.highImagePreloads.size
                                      ? i.highImagePreloads.add(bn)
                                      : (i.bulkPreloads.add(bn), yn.set(vn, bn)));
                        }
                    }
                    return xt(e, n, `img`, c);
                case `base`:
                case `area`:
                case `br`:
                case `col`:
                case `embed`:
                case `hr`:
                case `keygen`:
                case `param`:
                case `source`:
                case `track`:
                case `wbr`:
                    return xt(e, n, t, c);
                case `annotation-xml`:
                case `color-profile`:
                case `font-face`:
                case `font-face-src`:
                case `font-face-uri`:
                case `font-face-format`:
                case `font-face-name`:
                case `missing-glyph`:
                    break;
                case `head`:
                    if (2 > c.insertionMode) {
                        var Tn = o || i.preamble;
                        if (Tn.headChunks) throw Error(a(545, '`<head>`'));
                        (o !== null && e.push(Ct), (Tn.headChunks = []));
                        var En = Dt(Tn.headChunks, n, `head`, c);
                    } else En = Ot(e, n, `head`, c);
                    return En;
                case `body`:
                    if (2 > c.insertionMode) {
                        var Dn = o || i.preamble;
                        if (Dn.bodyChunks) throw Error(a(545, '`<body>`'));
                        (o !== null && e.push(wt), (Dn.bodyChunks = []));
                        var On = Dt(Dn.bodyChunks, n, `body`, c);
                    } else On = Ot(e, n, `body`, c);
                    return On;
                case `html`:
                    if (c.insertionMode === 0) {
                        var kn = o || i.preamble;
                        if (kn.htmlChunks) throw Error(a(545, '`<html>`'));
                        (o !== null && e.push(Tt), (kn.htmlChunks = [Nt]));
                        var An = Dt(kn.htmlChunks, n, `html`, c);
                    } else An = Ot(e, n, `html`, c);
                    return An;
                default:
                    if (t.indexOf(`-`) !== -1) {
                        e.push(Mt(t));
                        var jn = null,
                            Mn = null,
                            Nn;
                        for (Nn in n)
                            if (I.call(n, Nn)) {
                                var Pn = n[Nn];
                                if (Pn != null) {
                                    var Fn = Nn;
                                    switch (Nn) {
                                        case `children`:
                                            jn = Pn;
                                            break;
                                        case `dangerouslySetInnerHTML`:
                                            Mn = Pn;
                                            break;
                                        case `style`:
                                            V(e, Pn);
                                            break;
                                        case `suppressContentEditableWarning`:
                                        case `suppressHydrationWarning`:
                                        case `ref`:
                                            break;
                                        case `className`:
                                            Fn = `class`;
                                        default:
                                            if (
                                                pe(Nn) &&
                                                typeof Pn != `function` &&
                                                typeof Pn != `symbol` &&
                                                !1 !== Pn
                                            ) {
                                                if (!0 === Pn) Pn = ``;
                                                else if (typeof Pn == `object`) continue;
                                                e.push(et, N(Fn), tt, N(L(Pn)), H);
                                            }
                                    }
                                }
                            }
                        return (Xe(e, c), e.push(G), dt(e, Mn, jn), jn);
                    }
            }
            return Ot(e, n, t, c);
        }
        var Ft = new Map();
        function It(e) {
            var t = Ft.get(e);
            return (t === void 0 && ((t = P(`</` + e + `>`)), Ft.set(e, t)), t);
        }
        function Lt(e, t) {
            ((e = e.preamble),
                e.htmlChunks === null && t.htmlChunks && (e.htmlChunks = t.htmlChunks),
                e.headChunks === null && t.headChunks && (e.headChunks = t.headChunks),
                e.bodyChunks === null && t.bodyChunks && (e.bodyChunks = t.bodyChunks));
        }
        function Rt(e, t) {
            t = t.bootstrapChunks;
            for (var n = 0; n < t.length - 1; n++) j(e, t[n]);
            return n < t.length ? ((n = t[n]), (t.length = 0), M(e, n)) : !0;
        }
        var zt = P(`requestAnimationFrame(function(){$RT=performance.now()});`),
            Bt = P(`<template id="`),
            Vt = P(`"></template>`),
            Ht = P(`<!--&-->`),
            Ut = P(`<!--/&-->`),
            Wt = P(`<!--$-->`),
            Gt = P(`<!--$?--><template id="`),
            Kt = P(`"></template>`),
            qt = P(`<!--$!-->`),
            K = P(`<!--/$-->`),
            Jt = P(`<template`),
            Yt = P(`"`),
            Xt = P(` data-dgst="`);
        (P(` data-msg="`), P(` data-stck="`), P(` data-cstck="`));
        var Zt = P(`></template>`);
        function Qt(e, t, n) {
            if ((j(e, Gt), n === null)) throw Error(a(395));
            return (j(e, t.boundaryPrefix), j(e, N(n.toString(16))), M(e, Kt));
        }
        var $t = P(`<div hidden id="`),
            en = P(`">`),
            tn = P(`</div>`),
            nn = P(`<svg aria-hidden="true" style="display:none" id="`),
            rn = P(`">`),
            q = P(`</svg>`),
            an = P(`<math aria-hidden="true" style="display:none" id="`),
            on = P(`">`),
            sn = P(`</math>`),
            cn = P(`<table hidden id="`),
            ln = P(`">`),
            un = P(`</table>`),
            dn = P(`<table hidden><tbody id="`),
            fn = P(`">`),
            pn = P(`</tbody></table>`),
            mn = P(`<table hidden><tr id="`),
            hn = P(`">`),
            gn = P(`</tr></table>`),
            _n = P(`<table hidden><colgroup id="`),
            vn = P(`">`),
            yn = P(`</colgroup></table>`);
        function bn(e, t, n, r) {
            switch (n.insertionMode) {
                case 0:
                case 1:
                case 3:
                case 2:
                    return (j(e, $t), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, en));
                case 4:
                    return (j(e, nn), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, rn));
                case 5:
                    return (j(e, an), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, on));
                case 6:
                    return (j(e, cn), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, ln));
                case 7:
                    return (j(e, dn), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, fn));
                case 8:
                    return (j(e, mn), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, hn));
                case 9:
                    return (j(e, _n), j(e, t.segmentPrefix), j(e, N(r.toString(16))), M(e, vn));
                default:
                    throw Error(a(397));
            }
        }
        function xn(e, t) {
            switch (t.insertionMode) {
                case 0:
                case 1:
                case 3:
                case 2:
                    return M(e, tn);
                case 4:
                    return M(e, q);
                case 5:
                    return M(e, sn);
                case 6:
                    return M(e, un);
                case 7:
                    return M(e, pn);
                case 8:
                    return M(e, gn);
                case 9:
                    return M(e, yn);
                default:
                    throw Error(a(397));
            }
        }
        var Sn = P(
                `$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("`,
            ),
            Cn = P(`$RS("`),
            wn = P(`","`),
            Tn = P(`")<\/script>`);
        (P(`<template data-rsi="" data-sid="`), P(`" data-pid="`));
        var En =
                P(`$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};
$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};`),
            Dn =
                N(`$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`),
            On = P(`$RC("`),
            kn =
                P(`$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll("link[data-precedence],style[data-precedence]"),v=[],k=0;b=e[k++];)"not all"===b.getAttribute("media")?v.push(b):("LINK"===b.tagName&&$RM.set(b.getAttribute("href"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement("link");a.href=d;a.rel=
"stylesheet";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute("media");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute("data-precedence");a.removeAttribute("media")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=
"$~";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,"CSS failed to load"))};$RR("`),
            An = P(`$RR("`),
            jn = P(`","`),
            Mn = P(`",`),
            Nn = P(`"`),
            Pn = P(`)<\/script>`);
        (P(`<template data-rci="" data-bid="`),
            P(`<template data-rri="" data-bid="`),
            P(`" data-sid="`),
            P(`" data-sty="`));
        var Fn = P(
                `$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};`,
            ),
            In = P(
                `$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX("`,
            ),
            Ln = P(`$RX("`),
            Rn = P(`"`),
            zn = P(`,`),
            Bn = P(`null`),
            Vn = P(`)<\/script>`);
        (P(`<template data-rxi="" data-bid="`),
            P(`" data-dgst="`),
            P(`" data-msg="`),
            P(`" data-stck="`),
            P(`" data-cstck="`));
        var Hn = /[<\u2028\u2029]/g;
        function Un(e) {
            return JSON.stringify(e).replace(Hn, function (e) {
                switch (e) {
                    case `<`:
                        return `\\u003c`;
                    case `\u2028`:
                        return `\\u2028`;
                    case `\u2029`:
                        return `\\u2029`;
                    default:
                        throw Error(
                            `escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                        );
                }
            });
        }
        var Wn = /[&><\u2028\u2029]/g;
        function Gn(e) {
            return JSON.stringify(e).replace(Wn, function (e) {
                switch (e) {
                    case `&`:
                        return `\\u0026`;
                    case `>`:
                        return `\\u003e`;
                    case `<`:
                        return `\\u003c`;
                    case `\u2028`:
                        return `\\u2028`;
                    case `\u2029`:
                        return `\\u2029`;
                    default:
                        throw Error(
                            `escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                        );
                }
            });
        }
        var Kn = P(` media="not all" data-precedence="`),
            qn = P(`" data-href="`),
            Jn = P(`">`),
            Yn = P(`</style>`),
            Xn = !1,
            Zn = !0;
        function Qn(e) {
            var t = e.rules,
                n = e.hrefs,
                r = 0;
            if (n.length) {
                for (
                    j(this, Te.startInlineStyle), j(this, Kn), j(this, e.precedence), j(this, qn);
                    r < n.length - 1;
                    r++
                )
                    (j(this, n[r]), j(this, or));
                for (j(this, n[r]), j(this, Jn), r = 0; r < t.length; r++) j(this, t[r]);
                ((Zn = M(this, Yn)), (Xn = !0), (t.length = 0), (n.length = 0));
            }
        }
        function $n(e) {
            return e.state === 2 ? !1 : (Xn = !0);
        }
        function er(e, t, n) {
            return (
                (Xn = !1),
                (Zn = !0),
                (Te = n),
                t.styles.forEach(Qn, e),
                (Te = null),
                t.stylesheets.forEach($n),
                Xn && (n.stylesToHoist = !0),
                Zn
            );
        }
        function tr(e) {
            for (var t = 0; t < e.length; t++) j(this, e[t]);
            e.length = 0;
        }
        var nr = [];
        function rr(e) {
            vt(nr, e.props);
            for (var t = 0; t < nr.length; t++) j(this, nr[t]);
            ((nr.length = 0), (e.state = 2));
        }
        var ir = P(` data-precedence="`),
            ar = P(`" data-href="`),
            or = P(` `),
            sr = P(`">`),
            cr = P(`</style>`);
        function lr(e) {
            var t = 0 < e.sheets.size;
            (e.sheets.forEach(rr, this), e.sheets.clear());
            var n = e.rules,
                r = e.hrefs;
            if (!t || r.length) {
                if ((j(this, Te.startInlineStyle), j(this, ir), j(this, e.precedence), (e = 0), r.length)) {
                    for (j(this, ar); e < r.length - 1; e++) (j(this, r[e]), j(this, or));
                    j(this, r[e]);
                }
                for (j(this, sr), e = 0; e < n.length; e++) j(this, n[e]);
                (j(this, cr), (n.length = 0), (r.length = 0));
            }
        }
        function ur(e) {
            if (e.state === 0) {
                e.state = 1;
                var t = e.props;
                for (
                    vt(nr, {
                        rel: `preload`,
                        as: `style`,
                        href: e.props.href,
                        crossOrigin: t.crossOrigin,
                        fetchPriority: t.fetchPriority,
                        integrity: t.integrity,
                        media: t.media,
                        hrefLang: t.hrefLang,
                        referrerPolicy: t.referrerPolicy,
                    }),
                        e = 0;
                    e < nr.length;
                    e++
                )
                    j(this, nr[e]);
                nr.length = 0;
            }
        }
        function dr(e) {
            (e.sheets.forEach(ur, this), e.sheets.clear());
        }
        (P(`<link rel="expect" href="#`), P(`" blocking="render"/>`));
        var fr = P(` id="`);
        function pr(e, t) {
            !(t.instructions & 32) && ((t.instructions |= 32), e.push(fr, N(L(`_` + t.idPrefix + `R_`)), H));
        }
        var mr = P(`[`),
            hr = P(`,[`),
            gr = P(`,`),
            _r = P(`]`);
        function vr(e, t) {
            j(e, mr);
            var n = mr;
            (t.stylesheets.forEach(function (t) {
                if (t.state !== 2) {
                    if (t.state === 3) (j(e, n), j(e, N(Gn(`` + t.props.href))), j(e, _r), (n = hr));
                    else {
                        j(e, n);
                        var r = t.props[`data-precedence`],
                            i = t.props;
                        for (var o in (j(e, N(Gn(be(`` + t.props.href)))), (r = `` + r), j(e, gr), j(e, N(Gn(r))), i))
                            if (I.call(i, o) && ((r = i[o]), r != null))
                                switch (o) {
                                    case `href`:
                                    case `rel`:
                                    case `precedence`:
                                    case `data-precedence`:
                                        break;
                                    case `children`:
                                    case `dangerouslySetInnerHTML`:
                                        throw Error(a(399, `link`));
                                    default:
                                        yr(e, o, r);
                                }
                        (j(e, _r), (n = hr), (t.state = 3));
                    }
                }
            }),
                j(e, _r));
        }
        function yr(e, t, n) {
            var r = t.toLowerCase();
            switch (typeof n) {
                case `function`:
                case `symbol`:
                    return;
            }
            switch (t) {
                case `innerHTML`:
                case `dangerouslySetInnerHTML`:
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `style`:
                case `ref`:
                    return;
                case `className`:
                    ((r = `class`), (t = `` + n));
                    break;
                case `hidden`:
                    if (!1 === n) return;
                    t = ``;
                    break;
                case `src`:
                case `href`:
                    ((n = be(n)), (t = `` + n));
                    break;
                default:
                    if ((2 < t.length && (t[0] === `o` || t[0] === `O`) && (t[1] === `n` || t[1] === `N`)) || !pe(t))
                        return;
                    t = `` + n;
            }
            (j(e, gr), j(e, N(Gn(r))), j(e, gr), j(e, N(Gn(t))));
        }
        function br() {
            return { styles: new Set(), stylesheets: new Set(), suspenseyImages: !1 };
        }
        function xr(e) {
            var t = oa || null;
            if (t) {
                var n = t.resumableState,
                    r = t.renderState;
                if (typeof e == `string` && e) {
                    if (!n.dnsResources.hasOwnProperty(e)) {
                        ((n.dnsResources[e] = null), (n = r.headers));
                        var i, a;
                        ((a = n && 0 < n.remainingCapacity) &&
                            (a =
                                ((i = `<` + (`` + e).replace(Ar, jr) + `>; rel=dns-prefetch`),
                                0 <= (n.remainingCapacity -= i.length + 2))),
                            a
                                ? ((r.resets.dns[e] = null),
                                  n.preconnects && (n.preconnects += `, `),
                                  (n.preconnects += i))
                                : ((i = []), vt(i, { href: e, rel: `dns-prefetch` }), r.preconnects.add(i)));
                    }
                    ao(t);
                }
            } else R.D(e);
        }
        function Sr(e, t) {
            var n = oa || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (typeof e == `string` && e) {
                    var a = t === `use-credentials` ? `credentials` : typeof t == `string` ? `anonymous` : `default`;
                    if (!r.connectResources[a].hasOwnProperty(e)) {
                        ((r.connectResources[a][e] = null), (r = i.headers));
                        var o, s;
                        if ((s = r && 0 < r.remainingCapacity)) {
                            if (((s = `<` + (`` + e).replace(Ar, jr) + `>; rel=preconnect`), typeof t == `string`)) {
                                var c = (`` + t).replace(Mr, Nr);
                                s += `; crossorigin="` + c + `"`;
                            }
                            s = ((o = s), 0 <= (r.remainingCapacity -= o.length + 2));
                        }
                        s
                            ? ((i.resets.connect[a][e] = null),
                              r.preconnects && (r.preconnects += `, `),
                              (r.preconnects += o))
                            : ((a = []), vt(a, { rel: `preconnect`, href: e, crossOrigin: t }), i.preconnects.add(a));
                    }
                    ao(n);
                }
            } else R.C(e, t);
        }
        function Cr(e, t, n) {
            var r = oa || null;
            if (r) {
                var i = r.resumableState,
                    a = r.renderState;
                if (t && e) {
                    switch (t) {
                        case `image`:
                            if (n)
                                var o = n.imageSrcSet,
                                    s = n.imageSizes,
                                    c = n.fetchPriority;
                            var l = o
                                ? o +
                                  `
` +
                                  (s || ``)
                                : e;
                            if (i.imageResources.hasOwnProperty(l)) return;
                            ((i.imageResources[l] = we), (i = a.headers));
                            var u;
                            i &&
                            0 < i.remainingCapacity &&
                            typeof o != `string` &&
                            c === `high` &&
                            ((u = kr(e, t, n)), 0 <= (i.remainingCapacity -= u.length + 2))
                                ? ((a.resets.image[l] = we),
                                  i.highImagePreloads && (i.highImagePreloads += `, `),
                                  (i.highImagePreloads += u))
                                : ((i = []),
                                  vt(i, le({ rel: `preload`, href: o ? void 0 : e, as: t }, n)),
                                  c === `high`
                                      ? a.highImagePreloads.add(i)
                                      : (a.bulkPreloads.add(i), a.preloads.images.set(l, i)));
                            break;
                        case `style`:
                            if (i.styleResources.hasOwnProperty(e)) return;
                            ((o = []),
                                vt(o, le({ rel: `preload`, href: e, as: t }, n)),
                                (i.styleResources[e] =
                                    !n || (typeof n.crossOrigin != `string` && typeof n.integrity != `string`)
                                        ? we
                                        : [n.crossOrigin, n.integrity]),
                                a.preloads.stylesheets.set(e, o),
                                a.bulkPreloads.add(o));
                            break;
                        case `script`:
                            if (i.scriptResources.hasOwnProperty(e)) return;
                            ((o = []),
                                a.preloads.scripts.set(e, o),
                                a.bulkPreloads.add(o),
                                vt(o, le({ rel: `preload`, href: e, as: t }, n)),
                                (i.scriptResources[e] =
                                    !n || (typeof n.crossOrigin != `string` && typeof n.integrity != `string`)
                                        ? we
                                        : [n.crossOrigin, n.integrity]));
                            break;
                        default:
                            if (i.unknownResources.hasOwnProperty(t)) {
                                if (((o = i.unknownResources[t]), o.hasOwnProperty(e))) return;
                            } else ((o = {}), (i.unknownResources[t] = o));
                            if (
                                ((o[e] = we),
                                (i = a.headers) &&
                                    0 < i.remainingCapacity &&
                                    t === `font` &&
                                    ((l = kr(e, t, n)), 0 <= (i.remainingCapacity -= l.length + 2)))
                            )
                                ((a.resets.font[e] = we),
                                    i.fontPreloads && (i.fontPreloads += `, `),
                                    (i.fontPreloads += l));
                            else
                                switch (((i = []), (e = le({ rel: `preload`, href: e, as: t }, n)), vt(i, e), t)) {
                                    case `font`:
                                        a.fontPreloads.add(i);
                                        break;
                                    default:
                                        a.bulkPreloads.add(i);
                                }
                    }
                    ao(r);
                }
            } else R.L(e, t, n);
        }
        function wr(e, t) {
            var n = oa || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = t && typeof t.as == `string` ? t.as : `script`;
                    switch (a) {
                        case `script`:
                            if (r.moduleScriptResources.hasOwnProperty(e)) return;
                            ((a = []),
                                (r.moduleScriptResources[e] =
                                    !t || (typeof t.crossOrigin != `string` && typeof t.integrity != `string`)
                                        ? we
                                        : [t.crossOrigin, t.integrity]),
                                i.preloads.moduleScripts.set(e, a));
                            break;
                        default:
                            if (r.moduleUnknownResources.hasOwnProperty(a)) {
                                var o = r.moduleUnknownResources[a];
                                if (o.hasOwnProperty(e)) return;
                            } else ((o = {}), (r.moduleUnknownResources[a] = o));
                            ((a = []), (o[e] = we));
                    }
                    (vt(a, le({ rel: `modulepreload`, href: e }, t)), i.bulkPreloads.add(a), ao(n));
                }
            } else R.m(e, t);
        }
        function Tr(e, t, n) {
            var r = oa || null;
            if (r) {
                var i = r.resumableState,
                    a = r.renderState;
                if (e) {
                    t ||= `default`;
                    var o = a.styles.get(t),
                        s = i.styleResources.hasOwnProperty(e) ? i.styleResources[e] : void 0;
                    s !== null &&
                        ((i.styleResources[e] = null),
                        o ||
                            ((o = { precedence: N(L(t)), rules: [], hrefs: [], sheets: new Map() }),
                            a.styles.set(t, o)),
                        (t = { state: 0, props: le({ rel: `stylesheet`, href: e, 'data-precedence': t }, n) }),
                        s &&
                            (s.length === 2 && Or(t.props, s),
                            (a = a.preloads.stylesheets.get(e)) && 0 < a.length ? (a.length = 0) : (t.state = 1)),
                        o.sheets.set(e, t),
                        ao(r));
                }
            } else R.S(e, t, n);
        }
        function Er(e, t) {
            var n = oa || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = r.scriptResources.hasOwnProperty(e) ? r.scriptResources[e] : void 0;
                    a !== null &&
                        ((r.scriptResources[e] = null),
                        (t = le({ src: e, async: !0 }, t)),
                        a && (a.length === 2 && Or(t, a), (e = i.preloads.scripts.get(e))) && (e.length = 0),
                        (e = []),
                        i.scripts.add(e),
                        Et(e, t),
                        ao(n));
                }
            } else R.X(e, t);
        }
        function Dr(e, t) {
            var n = oa || null;
            if (n) {
                var r = n.resumableState,
                    i = n.renderState;
                if (e) {
                    var a = r.moduleScriptResources.hasOwnProperty(e) ? r.moduleScriptResources[e] : void 0;
                    a !== null &&
                        ((r.moduleScriptResources[e] = null),
                        (t = le({ src: e, type: `module`, async: !0 }, t)),
                        a && (a.length === 2 && Or(t, a), (e = i.preloads.moduleScripts.get(e))) && (e.length = 0),
                        (e = []),
                        i.scripts.add(e),
                        Et(e, t),
                        ao(n));
                }
            } else R.M(e, t);
        }
        function Or(e, t) {
            ((e.crossOrigin ??= t[0]), (e.integrity ??= t[1]));
        }
        function kr(e, t, n) {
            for (var r in ((e = (`` + e).replace(Ar, jr)),
            (t = (`` + t).replace(Mr, Nr)),
            (t = `<` + e + `>; rel=preload; as="` + t + `"`),
            n))
                I.call(n, r) &&
                    ((e = n[r]),
                    typeof e == `string` && (t += `; ` + r.toLowerCase() + `="` + (`` + e).replace(Mr, Nr) + `"`));
            return t;
        }
        var Ar = /[<>\r\n]/g;
        function jr(e) {
            switch (e) {
                case `<`:
                    return `%3C`;
                case `>`:
                    return `%3E`;
                case `
`:
                    return `%0A`;
                case `\r`:
                    return `%0D`;
                default:
                    throw Error(
                        `escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                    );
            }
        }
        var Mr = /["';,\r\n]/g;
        function Nr(e) {
            switch (e) {
                case `"`:
                    return `%22`;
                case `'`:
                    return `%27`;
                case `;`:
                    return `%3B`;
                case `,`:
                    return `%2C`;
                case `
`:
                    return `%0A`;
                case `\r`:
                    return `%0D`;
                default:
                    throw Error(
                        `escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React`,
                    );
            }
        }
        function Pr(e) {
            this.styles.add(e);
        }
        function Fr(e) {
            this.stylesheets.add(e);
        }
        function Ir(e, t) {
            (t.styles.forEach(Pr, e), t.stylesheets.forEach(Fr, e), t.suspenseyImages && (e.suspenseyImages = !0));
        }
        function Lr(e, t) {
            return t ? e.suspenseyImages : 0 < e.stylesheets.size || e.suspenseyImages;
        }
        var Rr = Function.prototype.bind,
            zr = Symbol.for(`react.client.reference`);
        function Br(e) {
            if (e == null) return null;
            if (typeof e == `function`) return e.$$typeof === zr ? null : e.displayName || e.name || null;
            if (typeof e == `string`) return e;
            switch (e) {
                case c:
                    return `Fragment`;
                case u:
                    return `Profiler`;
                case l:
                    return `StrictMode`;
                case m:
                    return `Suspense`;
                case h:
                    return `SuspenseList`;
                case y:
                    return `Activity`;
                case S:
                    return `ViewTransition`;
            }
            if (typeof e == `object`)
                switch (e.$$typeof) {
                    case s:
                        return `Portal`;
                    case f:
                        return e.displayName || `Context`;
                    case d:
                        return (e._context.displayName || `Context`) + `.Consumer`;
                    case p:
                        var t = e.render;
                        return (
                            (e = e.displayName),
                            (e ||=
                                ((e = t.displayName || t.name || ``),
                                e === `` ? `ForwardRef` : `ForwardRef(` + e + `)`)),
                            e
                        );
                    case g:
                        return ((t = e.displayName || null), t === null ? Br(e.type) || `Memo` : t);
                    case _:
                        ((t = e._payload), (e = e._init));
                        try {
                            return Br(e(t));
                        } catch {}
                }
            return null;
        }
        var Vr = {},
            Hr = null;
        function Ur(e, t) {
            if (e !== t) {
                ((e.context._currentValue = e.parentValue), (e = e.parent));
                var n = t.parent;
                if (e === null) {
                    if (n !== null) throw Error(a(401));
                } else {
                    if (n === null) throw Error(a(401));
                    Ur(e, n);
                }
                t.context._currentValue = t.value;
            }
        }
        function Wr(e) {
            ((e.context._currentValue = e.parentValue), (e = e.parent), e !== null && Wr(e));
        }
        function Gr(e) {
            var t = e.parent;
            (t !== null && Gr(t), (e.context._currentValue = e.value));
        }
        function Kr(e, t) {
            if (((e.context._currentValue = e.parentValue), (e = e.parent), e === null)) throw Error(a(402));
            e.depth === t.depth ? Ur(e, t) : Kr(e, t);
        }
        function qr(e, t) {
            var n = t.parent;
            if (n === null) throw Error(a(402));
            (e.depth === n.depth ? Ur(e, n) : qr(e, n), (t.context._currentValue = t.value));
        }
        function Jr(e) {
            var t = Hr;
            t !== e &&
                (t === null
                    ? Gr(e)
                    : e === null
                      ? Wr(t)
                      : t.depth === e.depth
                        ? Ur(t, e)
                        : t.depth > e.depth
                          ? Kr(t, e)
                          : qr(t, e),
                (Hr = e));
        }
        var Yr = {
                enqueueSetState: function (e, t) {
                    ((e = e._reactInternals), e.queue !== null && e.queue.push(t));
                },
                enqueueReplaceState: function (e, t) {
                    ((e = e._reactInternals), (e.replace = !0), (e.queue = [t]));
                },
                enqueueForceUpdate: function () {},
            },
            Xr = { id: 1, overflow: `` };
        function Zr(e) {
            var t = e.overflow;
            return ((e = e.id), (e & ~(1 << (32 - $r(e) - 1))).toString(32) + t);
        }
        function Qr(e, t, n) {
            var r = e.id;
            e = e.overflow;
            var i = 32 - $r(r) - 1;
            ((r &= ~(1 << i)), (n += 1));
            var a = 32 - $r(t) + i;
            if (30 < a) {
                var o = i - (i % 5);
                return (
                    (a = (r & ((1 << o) - 1)).toString(32)),
                    (r >>= o),
                    (i -= o),
                    { id: (1 << (32 - $r(t) + i)) | (n << i) | r, overflow: a + e }
                );
            }
            return { id: (1 << a) | (n << i) | r, overflow: e };
        }
        var $r = Math.clz32 ? Math.clz32 : ni,
            ei = Math.log,
            ti = Math.LN2;
        function ni(e) {
            return ((e >>>= 0), e === 0 ? 32 : (31 - ((ei(e) / ti) | 0)) | 0);
        }
        function ri() {}
        var ii = Error(a(460));
        function ai(e, t, n) {
            switch (((n = e[n]), n === void 0 ? e.push(t) : n !== t && (t.then(ri, ri), (t = n)), t.status)) {
                case `fulfilled`:
                    return t.value;
                case `rejected`:
                    throw ((e = t.reason), e === void 0 && !(`reason` in t) ? Error(a(600)) : e);
                default:
                    switch (
                        (typeof t.status == `string`
                            ? t.then(ri, ri)
                            : ((e = t),
                              (e.status = `pending`),
                              e.then(
                                  function (e) {
                                      if (t.status === `pending`) {
                                          var n = t;
                                          ((n.status = `fulfilled`), (n.value = e));
                                      }
                                  },
                                  function (e) {
                                      if (t.status === `pending`) {
                                          var n = t;
                                          ((n.status = `rejected`), (n.reason = e));
                                      }
                                  },
                              )),
                        t.status)
                    ) {
                        case `fulfilled`:
                            return t.value;
                        case `rejected`:
                            throw t.reason;
                    }
                    throw ((oi = t), ii);
            }
        }
        var oi = null;
        function si() {
            if (oi === null) throw Error(a(459));
            var e = oi;
            return ((oi = null), e);
        }
        function ci(e, t) {
            return (e === t && (e !== 0 || 1 / e == 1 / t)) || (e !== e && t !== t);
        }
        var li = typeof Object.is == `function` ? Object.is : ci,
            ui = null,
            di = null,
            fi = null,
            pi = null,
            mi = null,
            hi = null,
            gi = !1,
            _i = !1,
            vi = 0,
            yi = 0,
            bi = -1,
            xi = 0,
            Si = null;
        function Ci(e) {
            if (((e = e._reason), typeof e == `function`))
                try {
                    var t = e();
                } catch {
                    t = `The reason for browser-only rendering could not be determined because its initializer threw.`;
                }
            else t = e;
            return (
                (t = Error(a(603), e === void 0 ? void 0 : { cause: t })), Object.defineProperty(t, C, { value: !0 }), t
            );
        }
        function wi(e) {
            return typeof e != `object` || !e ? !1 : !0 === e[C];
        }
        function Ti(e) {
            var t = Error(a(604), I.call(e, `cause`) ? { cause: e.cause } : void 0);
            if (((e = e.stack), e !== void 0)) {
                var n = e.indexOf(`
`);
                t.stack = t.name + `: ` + t.message + (n === -1 ? `` : e.slice(n));
            } else t.stack = void 0;
            return t;
        }
        var Ei = null,
            Di = 0;
        function Oi() {
            if (ui === null) throw Error(a(321));
            return ui;
        }
        function ki() {
            if (0 < Di) throw Error(a(312));
            return { memoizedState: null, queue: null, next: null };
        }
        function Ai() {
            return (
                hi === null
                    ? mi === null
                        ? ((gi = !1), (mi = hi = ki()))
                        : ((gi = !0), (hi = mi))
                    : hi.next === null
                      ? ((gi = !1), (hi = hi.next = ki()))
                      : ((gi = !0), (hi = hi.next)),
                hi
            );
        }
        function ji() {
            var e = Si;
            return ((Si = null), e);
        }
        function Mi() {
            ((pi = fi = di = ui = null), (_i = !1), (mi = null), (Di = 0), (hi = Ei = null));
        }
        function Ni(e, t) {
            return typeof t == `function` ? t(e) : t;
        }
        function Pi(e, t, n) {
            if (((ui = Oi()), (hi = Ai()), gi)) {
                var r = hi.queue;
                if (((t = r.dispatch), Ei !== null && ((n = Ei.get(r)), n !== void 0))) {
                    (Ei.delete(r), (r = hi.memoizedState));
                    do ((r = e(r, n.action)), (n = n.next));
                    while (n !== null);
                    return ((hi.memoizedState = r), [r, t]);
                }
                return [hi.memoizedState, t];
            }
            return (
                (e = e === Ni ? (typeof t == `function` ? t() : t) : n === void 0 ? t : n(t)),
                (hi.memoizedState = e),
                (e = hi.queue = { last: null, dispatch: null }),
                (e = e.dispatch = Ii.bind(null, ui, e)),
                [hi.memoizedState, e]
            );
        }
        function Fi(e, t) {
            if (((ui = Oi()), (hi = Ai()), (t = t === void 0 ? null : t), hi !== null)) {
                var n = hi.memoizedState;
                if (n !== null && t !== null) {
                    var r = n[1];
                    a: if (r === null) r = !1;
                    else {
                        for (var i = 0; i < r.length && i < t.length; i++)
                            if (!li(t[i], r[i])) {
                                r = !1;
                                break a;
                            }
                        r = !0;
                    }
                    if (r) return n[0];
                }
            }
            return ((e = e()), (hi.memoizedState = [e, t]), e);
        }
        function Ii(e, t, n) {
            if (25 <= Di) throw Error(a(301));
            if (e === ui) {
                if (
                    ((_i = !0),
                    (e = { action: n, next: null }),
                    Ei === null && (Ei = new Map()),
                    (n = Ei.get(t)),
                    n === void 0)
                )
                    Ei.set(t, e);
                else {
                    for (t = n; t.next !== null;) t = t.next;
                    t.next = e;
                }
            }
        }
        function Li() {
            throw Error(a(440));
        }
        function Ri() {
            throw Error(a(394));
        }
        function zi() {
            throw Error(a(479));
        }
        function Bi(e, t, n) {
            Oi();
            var r = yi++,
                i = fi;
            if (typeof e.$$FORM_ACTION == `function`) {
                var a = null,
                    o = pi;
                i = i.formState;
                var s = e.$$IS_SIGNATURE_EQUAL;
                if (i !== null && typeof s == `function`) {
                    var c = i[1];
                    s.call(e, i[2], i[3]) &&
                        ((a = n === void 0 ? `k` + ne(JSON.stringify([o, null, r]), 0) : `p` + n),
                        c === a && ((bi = r), (t = i[0])));
                }
                var l = e.bind(null, t);
                return (
                    (e = function (e) {
                        l(e);
                    }),
                    typeof l.$$FORM_ACTION == `function` &&
                        (e.$$FORM_ACTION = function (e) {
                            ((e = l.$$FORM_ACTION(e)), n !== void 0 && ((n += ``), (e.action = n)));
                            var t = e.data;
                            return (
                                t &&
                                    (a === null &&
                                        (a = n === void 0 ? `k` + ne(JSON.stringify([o, null, r]), 0) : `p` + n),
                                    t.append(`$ACTION_KEY`, a)),
                                e
                            );
                        }),
                    [t, e, !1]
                );
            }
            var u = e.bind(null, t);
            return [
                t,
                function (e) {
                    u(e);
                },
                !1,
            ];
        }
        function Vi(e) {
            var t = xi;
            return ((xi += 1), Si === null && (Si = []), ai(Si, e, t));
        }
        function Hi() {
            throw Error(a(393));
        }
        var Ui = {
                readContext: function (e) {
                    return e._currentValue;
                },
                use: function (e) {
                    if (typeof e == `object` && e) {
                        if (typeof e.then == `function`) return Vi(e);
                        if (e.$$typeof === C) throw Ci(e);
                        if (e.$$typeof === f) return e._currentValue;
                    }
                    throw Error(a(438, String(e)));
                },
                useContext: function (e) {
                    return (Oi(), e._currentValue);
                },
                useMemo: Fi,
                useReducer: Pi,
                useRef: function (e) {
                    ((ui = Oi()), (hi = Ai()));
                    var t = hi.memoizedState;
                    return t === null ? ((e = { current: e }), (hi.memoizedState = e)) : t;
                },
                useState: function (e) {
                    return Pi(Ni, e);
                },
                useInsertionEffect: ri,
                useLayoutEffect: ri,
                useCallback: function (e, t) {
                    return Fi(function () {
                        return e;
                    }, t);
                },
                useImperativeHandle: ri,
                useEffect: ri,
                useDebugValue: ri,
                useDeferredValue: function (e, t) {
                    return (Oi(), t === void 0 ? e : t);
                },
                useTransition: function () {
                    return (Oi(), [!1, Ri]);
                },
                useId: function () {
                    var e = Zr(di.treeContext),
                        t = Wi;
                    if (t === null) throw Error(a(404));
                    return qe(t, e, vi++);
                },
                useSyncExternalStore: function (e, t, n) {
                    if (n === void 0) throw Error(a(407));
                    return n();
                },
                useOptimistic: function (e) {
                    return (Oi(), [e, zi]);
                },
                useActionState: Bi,
                useFormState: Bi,
                useHostTransitionStatus: function () {
                    return (Oi(), Ce);
                },
                useMemoCache: function (e) {
                    for (var t = Array(e), n = 0; n < e; n++) t[n] = x;
                    return t;
                },
                useCacheRefresh: function () {
                    return Hi;
                },
                useEffectEvent: function () {
                    return Li;
                },
            },
            Wi = null,
            Gi = {
                getCacheForType: function () {
                    throw Error(a(248));
                },
                cacheSignal: function () {
                    throw Error(a(248));
                },
            },
            Ki,
            qi;
        function Ji(e) {
            if (Ki === void 0)
                try {
                    throw Error();
                } catch (e) {
                    var t = e.stack.trim().match(/\n( *(at )?)/);
                    ((Ki = (t && t[1]) || ``),
                        (qi =
                            -1 <
                            e.stack.indexOf(`
    at`)
                                ? ` (<anonymous>)`
                                : -1 < e.stack.indexOf(`@`)
                                  ? `@unknown:0:0`
                                  : ``));
                }
            return (
                `
` +
                Ki +
                e +
                qi
            );
        }
        var Yi = !1;
        function Xi(e, t) {
            if (!e || Yi) return ``;
            Yi = !0;
            var n = Error.prepareStackTrace;
            Error.prepareStackTrace = void 0;
            try {
                var r = {
                    DetermineComponentFrameRoot: function () {
                        try {
                            if (t) {
                                var n = function () {
                                    throw Error();
                                };
                                if (
                                    (Object.defineProperty(n.prototype, 'props', {
                                        set: function () {
                                            throw Error();
                                        },
                                    }),
                                    typeof Reflect == `object` && Reflect.construct)
                                ) {
                                    try {
                                        Reflect.construct(n, []);
                                    } catch (e) {
                                        var r = e;
                                    }
                                    Reflect.construct(e, [], n);
                                } else {
                                    try {
                                        n.call();
                                    } catch (e) {
                                        r = e;
                                    }
                                    n = !1;
                                    try {
                                        var i = Object.getOwnPropertyDescriptor(e.prototype, `props`);
                                        (Object.defineProperty(e.prototype, 'props', {
                                            configurable: !0,
                                            set: function () {
                                                throw Error();
                                            },
                                        }),
                                            (n = !0),
                                            new e());
                                    } finally {
                                        n &&
                                            (i === void 0
                                                ? delete e.prototype.props
                                                : Object.defineProperty(e.prototype, 'props', i));
                                    }
                                }
                            } else {
                                try {
                                    throw Error();
                                } catch (e) {
                                    r = e;
                                }
                                (n = e()) && typeof n.catch == `function` && n.catch(function () {});
                            }
                        } catch (e) {
                            if (e && r && typeof e.stack == `string`) return [e.stack, r.stack];
                        }
                        return [null, null];
                    },
                };
                r.DetermineComponentFrameRoot.displayName = `DetermineComponentFrameRoot`;
                var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, `name`);
                i &&
                    i.configurable &&
                    Object.defineProperty(r.DetermineComponentFrameRoot, 'name', {
                        value: `DetermineComponentFrameRoot`,
                    });
                var a = r.DetermineComponentFrameRoot(),
                    o = a[0],
                    s = a[1];
                if (o && s) {
                    var c = o.split(`
`),
                        l = s.split(`
`);
                    for (i = r = 0; r < c.length && !c[r].includes(`DetermineComponentFrameRoot`);) r++;
                    for (; i < l.length && !l[i].includes(`DetermineComponentFrameRoot`);) i++;
                    if (r === c.length || i === l.length)
                        for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
                    for (; 1 <= r && 0 <= i; r--, i--)
                        if (c[r] !== l[i]) {
                            if (r !== 1 || i !== 1)
                                do
                                    if ((r--, i--, 0 > i || c[r] !== l[i])) {
                                        var u =
                                            `
` + c[r].replace(` at new `, ` at `);
                                        return (
                                            e.displayName &&
                                                u.includes(`<anonymous>`) &&
                                                (u = u.replace(`<anonymous>`, e.displayName)),
                                            u
                                        );
                                    }
                                while (1 <= r && 0 <= i);
                            break;
                        }
                }
            } finally {
                ((Yi = !1), (Error.prepareStackTrace = n));
            }
            return (n = e ? e.displayName || e.name : ``) ? Ji(n) : ``;
        }
        function Zi(e) {
            if (typeof e == `string`) return Ji(e);
            if (typeof e == `function`) return e.prototype && e.prototype.isReactComponent ? Xi(e, !0) : Xi(e, !1);
            if (typeof e == `object` && e) {
                switch (e.$$typeof) {
                    case p:
                        return Xi(e.render, !1);
                    case g:
                        return Xi(e.type, !1);
                    case _:
                        var t = e,
                            n = t._payload;
                        t = t._init;
                        try {
                            e = t(n);
                        } catch {
                            return Ji(`Lazy`);
                        }
                        return Zi(e);
                }
                if (typeof e.name == `string`) {
                    a: {
                        ((n = e.name), (t = e.env));
                        var r = e.debugLocation;
                        if (
                            r != null &&
                            ((e = Error.prepareStackTrace),
                            (Error.prepareStackTrace = void 0),
                            (r = r.stack),
                            (Error.prepareStackTrace = e),
                            r.startsWith(`Error: react-stack-top-frame
`) && (r = r.slice(29)),
                            (e = r.indexOf(`
`)),
                            e !== -1 && (r = r.slice(e + 1)),
                            (e = r.indexOf(`react_stack_bottom_frame`)),
                            e !== -1 &&
                                (e = r.lastIndexOf(
                                    `
`,
                                    e,
                                )),
                            (e = e === -1 ? `` : (r = r.slice(0, e))),
                            (r = e.lastIndexOf(`
`)),
                            (e = r === -1 ? e : e.slice(r + 1)),
                            e.indexOf(n) !== -1)
                        ) {
                            n =
                                `
` + e;
                            break a;
                        }
                        n = Ji(n + (t ? ` [` + t + `]` : ``));
                    }
                    return n;
                }
            }
            switch (e) {
                case h:
                    return Ji(`SuspenseList`);
                case m:
                    return Ji(`Suspense`);
                case S:
                    return Ji(`ViewTransition`);
            }
            return ``;
        }
        function Qi(e, t) {
            return (
                (e = e == null || typeof e == `string` ? e : e.default),
                (t = t == null || typeof t == `string` ? t : t.default),
                t == null ? (e === `auto` ? null : e) : t === `auto` ? null : t
            );
        }
        function $i(e, t) {
            return (500 < t.byteSize || Lr(t.contentState, !1) || t.defer) && t.preamble === null;
        }
        function ea(e) {
            if (typeof e == `object` && e && typeof e.environmentName == `string`) {
                var t = e.environmentName;
                ((e = [e].slice(0)),
                    typeof e[0] == `string`
                        ? e.splice(
                              0,
                              1,
                              `%c%s%c ` + e[0],
                              `background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px`,
                              ` ` + t + ` `,
                              ``,
                          )
                        : e.splice(
                              0,
                              0,
                              `%c%s%c`,
                              `background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px`,
                              ` ` + t + ` `,
                              ``,
                          ),
                    e.unshift(console),
                    (t = Rr.apply(console.error, e)),
                    t());
            } else console.error(e);
            return null;
        }
        function ta(e, t, n, r, i, a, o, s, c, l, u) {
            var d = new Set();
            ((this.destination = null),
                (this.flushScheduled = !1),
                (this.resumableState = e),
                (this.renderState = t),
                (this.rootFormatContext = n),
                (this.progressiveChunkSize = r === void 0 ? 12800 : r),
                (this.status = 10),
                (this.fatalError = null),
                (this.aborted = !1),
                (this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0),
                (this.completedPreambleSegments = this.completedRootSegment = null),
                (this.byteSize = 0),
                (this.abortableTasks = d),
                (this.pingedTasks = []),
                (this.currentTask = null),
                (this.clientRenderedBoundaries = []),
                (this.completedBoundaries = []),
                (this.partialBoundaries = []),
                (this.postponedState = this.trackedPostpones = null),
                (this.onError = i === void 0 ? ea : i),
                (this.onBrowserBailout = a === void 0 ? ri : a),
                (this.onAllReady = o === void 0 ? ri : o),
                (this.onShellReady = s === void 0 ? ri : s),
                (this.onShellError = c === void 0 ? ri : c),
                (this.onFatalError = l === void 0 ? ri : l),
                (this.renderLifetimeController = null),
                (this.formState = u === void 0 ? null : u));
        }
        function na(e, t, n, r, i, a, o, s, c, l, u, d) {
            return (
                (t = new ta(t, n, r, i, a, o, s, c, l, u, d)),
                (n = da(t, 0, null, r, !1, !1)),
                (n.parentFlushed = !0),
                (e = la(t, null, e, -1, null, n, null, null, t.abortableTasks, null, r, null, Xr, null, null)),
                fa(e),
                t.pingedTasks.push(e),
                t
            );
        }
        function ra(e, t, n, r, i, a, o, s, c, l, u) {
            return (
                (e = na(e, t, n, r, i, a, o, s, c, l, u, void 0)),
                (e.trackedPostpones = { workingMap: new Map(), rootNodes: [], rootSlots: null }),
                e
            );
        }
        function ia(e, t, n, r, i, a, o, s, c) {
            return (
                (n = new ta(t.resumableState, n, t.rootFormatContext, t.progressiveChunkSize, r, i, a, o, s, c, null)),
                (n.nextSegmentId = t.nextSegmentId),
                typeof t.replaySlots == `number`
                    ? ((r = da(n, 0, null, t.rootFormatContext, !1, !1)),
                      (r.parentFlushed = !0),
                      (e = la(
                          n,
                          null,
                          e,
                          -1,
                          null,
                          r,
                          null,
                          null,
                          n.abortableTasks,
                          null,
                          t.rootFormatContext,
                          null,
                          Xr,
                          null,
                          null,
                      )),
                      fa(e),
                      n.pingedTasks.push(e),
                      n)
                    : ((e = ua(
                          n,
                          null,
                          { nodes: t.replayNodes, slots: t.replaySlots, pendingTasks: 0 },
                          e,
                          -1,
                          null,
                          null,
                          n.abortableTasks,
                          null,
                          t.rootFormatContext,
                          null,
                          Xr,
                          null,
                          null,
                      )),
                      fa(e),
                      n.pingedTasks.push(e),
                      n)
            );
        }
        function aa(e, t, n, r, i, a, o, s, c) {
            return (
                (e = ia(e, t, n, r, i, a, o, s, c)),
                (e.trackedPostpones = { workingMap: new Map(), rootNodes: [], rootSlots: null }),
                e
            );
        }
        var oa = null;
        function sa(e, t) {
            (e.pingedTasks.push(t),
                e.pingedTasks.length === 1 &&
                    ((e.flushScheduled = e.destination !== null),
                    e.trackedPostpones !== null || e.status === 10
                        ? ie(function () {
                              return Ga(e);
                          })
                        : O(function () {
                              return Ga(e);
                          })));
        }
        function ca(e, t, n, r, i) {
            return (
                (n = {
                    status: 0,
                    rootSegmentID: -1,
                    parentFlushed: !1,
                    pendingTasks: 0,
                    row: t,
                    completedSegments: [],
                    byteSize: 0,
                    defer: i,
                    fallbackAbortableTasks: n,
                    errorDigest: null,
                    contentState: br(),
                    fallbackState: br(),
                    preamble: r,
                    tracked: null,
                }),
                t !== null &&
                    (t.pendingTasks++,
                    (r = t.boundaries),
                    r !== null && (e.allPendingTasks++, n.pendingTasks++, r.push(n)),
                    (e = t.inheritedHoistables),
                    e !== null && Ir(n.contentState, e)),
                n
            );
        }
        function la(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
            (e.allPendingTasks++, i === null ? e.pendingRootTasks++ : i.pendingTasks++, p !== null && p.pendingTasks++);
            var h = {
                replay: null,
                node: n,
                childIndex: r,
                ping: {
                    resolve: function () {
                        return sa(e, h);
                    },
                    reject: function (t) {
                        e.aborted ? h.abortSet.delete(h) && Ra(h, e, t) : sa(e, h);
                    },
                },
                blockedBoundary: i,
                blockedSegment: a,
                blockedPreamble: o,
                hoistableState: s,
                abortSet: c,
                keyPath: l,
                formatContext: u,
                context: d,
                treeContext: f,
                row: p,
                componentStack: m,
                thenableState: t,
            };
            return (c.add(h), h);
        }
        function ua(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
            (e.allPendingTasks++,
                a === null ? e.pendingRootTasks++ : a.pendingTasks++,
                f !== null && f.pendingTasks++,
                n.pendingTasks++);
            var m = {
                replay: n,
                node: r,
                childIndex: i,
                ping: {
                    resolve: function () {
                        return sa(e, m);
                    },
                    reject: function (t) {
                        e.aborted ? m.abortSet.delete(m) && Ra(m, e, t) : sa(e, m);
                    },
                },
                blockedBoundary: a,
                blockedSegment: null,
                blockedPreamble: null,
                hoistableState: o,
                abortSet: s,
                keyPath: c,
                formatContext: l,
                context: u,
                treeContext: d,
                row: f,
                componentStack: p,
                thenableState: t,
            };
            return (s.add(m), m);
        }
        function da(e, t, n, r, i, a) {
            return {
                status: 0,
                parentFlushed: !1,
                id: -1,
                index: t,
                chunks: [],
                children: [],
                preambleChildren: [],
                parentFormatContext: r,
                boundary: n,
                lastPushedText: i,
                textEmbedded: a,
            };
        }
        function fa(e) {
            var t = e.node;
            if (typeof t == `object` && t)
                switch (t.$$typeof) {
                    case o:
                        e.componentStack = { parent: e.componentStack, type: t.type };
                }
        }
        function pa(e) {
            return e === null ? null : { parent: e.parent, type: `Suspense Fallback` };
        }
        function ma(e) {
            var t = {};
            return (
                e &&
                    Object.defineProperty(t, 'componentStack', {
                        configurable: !0,
                        enumerable: !0,
                        get: function () {
                            try {
                                var n = ``,
                                    r = e;
                                do ((n += Zi(r.type)), (r = r.parent));
                                while (r);
                                var i = n;
                            } catch (e) {
                                i =
                                    `
Error generating stack: ` +
                                    e.message +
                                    `
` +
                                    e.stack;
                            }
                            return (Object.defineProperty(t, 'componentStack', { value: i }), i);
                        },
                    }),
                t
            );
        }
        function ha(e, t, n) {
            if (wi(t)) return ((e = e.onBrowserBailout), e(t, n), ``);
            if (((e = e.onError), (t = e(t, n)), t == null || typeof t == `string`)) return t === `` ? void 0 : t;
        }
        function ga(e, t) {
            var n = e.onShellError,
                r = e.onFatalError;
            (e.pendingRootTasks !== 0 && n(t),
                r(t),
                co(e),
                e.destination === null
                    ? ((e.status = 12), e.aborted || (e.fatalError = t))
                    : ((e.status = 13), ce(e.destination, t)));
        }
        function _a(e, t) {
            va(e, t.next, t.hoistables);
        }
        function va(e, t, n) {
            for (; t !== null;) {
                n !== null && (Ir(t.hoistables, n), (t.inheritedHoistables = n));
                var r = t.boundaries;
                if (r !== null) {
                    t.boundaries = null;
                    for (var i = 0; i < r.length; i++) {
                        var a = r[i];
                        (n !== null && Ir(a.contentState, n), Wa(e, a, null, null));
                    }
                }
                if ((t.pendingTasks--, 0 < t.pendingTasks)) break;
                ((n = t.hoistables), (t = t.next));
            }
        }
        function ya(e, t) {
            var n = t.boundaries;
            if (n !== null && t.pendingTasks === n.length) {
                for (var r = !0, i = 0; i < n.length; i++) {
                    var a = n[i];
                    if (a.pendingTasks !== 1 || a.parentFlushed || $i(e, a)) {
                        r = !1;
                        break;
                    }
                }
                r && va(e, t, t.hoistables);
            }
        }
        function ba(e) {
            var t = {
                pendingTasks: 1,
                boundaries: null,
                hoistables: br(),
                inheritedHoistables: null,
                together: !1,
                next: null,
            };
            return (e !== null && 0 < e.pendingTasks && (t.pendingTasks++, (t.boundaries = []), (e.next = t)), t);
        }
        function xa(e, t, n, r, i) {
            var a = t.keyPath,
                o = t.treeContext,
                s = t.row;
            ((t.keyPath = n), (n = r.length));
            var c = null;
            if (t.replay !== null) {
                var l = t.replay.slots;
                if (typeof l == `object` && l)
                    for (var u = 0; u < n; u++) {
                        var d = i !== `backwards` && i !== `unstable_legacy-backwards` ? u : n - 1 - u,
                            f = r[d];
                        ((t.row = c = ba(c)), (t.treeContext = Qr(o, n, d)));
                        var p = l[d];
                        (typeof p == `number` ? (Ta(e, t, p, f, d), delete l[d]) : Pa(e, t, f, d),
                            --c.pendingTasks === 0 && _a(e, c));
                    }
                else
                    for (l = 0; l < n; l++)
                        ((u = i !== `backwards` && i !== `unstable_legacy-backwards` ? l : n - 1 - l),
                            (d = r[u]),
                            (t.row = c = ba(c)),
                            (t.treeContext = Qr(o, n, u)),
                            Pa(e, t, d, u),
                            --c.pendingTasks === 0 && _a(e, c));
            } else if (i !== `backwards` && i !== `unstable_legacy-backwards`)
                for (i = 0; i < n; i++)
                    ((l = r[i]),
                        (t.row = c = ba(c)),
                        (t.treeContext = Qr(o, n, i)),
                        Pa(e, t, l, i),
                        --c.pendingTasks === 0 && _a(e, c));
            else {
                for (l = t.blockedSegment, u = l.children.length, d = l.chunks.length, f = 0; f < n; f++) {
                    p = i === `unstable_legacy-backwards` ? n - 1 - f : f;
                    var m = r[p];
                    ((t.row = c = ba(c)), (t.treeContext = Qr(o, n, p)));
                    var h = da(e, d, null, t.formatContext, p !== 0 || l.lastPushedText, !0);
                    (l.children.splice(u, 0, h), (t.blockedSegment = h));
                    try {
                        (Pa(e, t, m, p),
                            h.lastPushedText && h.textEmbedded && h.chunks.push(Je),
                            (h.status = 1),
                            Ua(e, t.blockedBoundary, h),
                            --c.pendingTasks === 0 && _a(e, c));
                    } catch (t) {
                        throw ((h.status = e.aborted ? 3 : 4), t);
                    }
                }
                ((t.blockedSegment = l), (l.lastPushedText = !1));
            }
            (s !== null && c !== null && 0 < c.pendingTasks && (s.pendingTasks++, (c.next = s)),
                (t.treeContext = o),
                (t.row = s),
                (t.keyPath = a));
        }
        function Sa(e, t, n, r, i, a) {
            var o = t.thenableState;
            for (
                t.thenableState = null,
                    ui = {},
                    di = t,
                    fi = e,
                    pi = n,
                    yi = vi = 0,
                    bi = -1,
                    xi = 0,
                    Si = o,
                    e = r(i, a);
                _i;
            )
                ((_i = !1), (yi = vi = 0), (bi = -1), (xi = 0), (Di += 1), (hi = null), (e = r(i, a)));
            return (Mi(), e);
        }
        function Ca(e, t, n, r, i, a, o) {
            var s = !1;
            if (a !== 0 && e.formState !== null) {
                var c = t.blockedSegment;
                if (c !== null) {
                    ((s = !0), (c = c.chunks));
                    for (var l = 0; l < a; l++) l === o ? c.push(gt) : c.push(_t);
                }
            }
            ((a = t.keyPath),
                (t.keyPath = n),
                i
                    ? ((n = t.treeContext), (t.treeContext = Qr(n, 1, 0)), Pa(e, t, r, -1), (t.treeContext = n))
                    : s
                      ? Pa(e, t, r, -1)
                      : Ea(e, t, r, -1),
                (t.keyPath = a));
        }
        function wa(e, t, n, r, i, o) {
            if (typeof r == `function`) {
                if (r.prototype && r.prototype.isReactComponent) {
                    var s = i;
                    if (`ref` in i) for (var x in ((s = {}), i)) x !== `ref` && (s[x] = i[x]);
                    var C = r.defaultProps;
                    if (C) for (var w in (s === i && (s = le({}, s, i)), C)) s[w] === void 0 && (s[w] = C[w]);
                    var ee = s,
                        ne = Vr,
                        E = r.contextType;
                    typeof E == `object` && E && (ne = E._currentValue);
                    var D = new r(ee, ne),
                        O = D.state === void 0 ? null : D.state;
                    ((D.updater = Yr), (D.props = ee), (D.state = O));
                    var re = { queue: [], replace: !1 };
                    D._reactInternals = re;
                    var k = r.contextType;
                    D.context = typeof k == `object` && k ? k._currentValue : Vr;
                    var ie = r.getDerivedStateFromProps;
                    if (typeof ie == `function`) {
                        var ae = ie(ee, O);
                        D.state = ae == null ? O : le({}, O, ae);
                    }
                    if (
                        typeof r.getDerivedStateFromProps != `function` &&
                        typeof D.getSnapshotBeforeUpdate != `function` &&
                        (typeof D.UNSAFE_componentWillMount == `function` || typeof D.componentWillMount == `function`)
                    ) {
                        var A = D.state;
                        if (
                            (typeof D.componentWillMount == `function` && D.componentWillMount(),
                            typeof D.UNSAFE_componentWillMount == `function` && D.UNSAFE_componentWillMount(),
                            A !== D.state && Yr.enqueueReplaceState(D, D.state, null),
                            re.queue !== null && 0 < re.queue.length)
                        ) {
                            var j = re.queue,
                                M = re.replace;
                            if (((re.queue = null), (re.replace = !1), M && j.length === 1)) D.state = j[0];
                            else {
                                for (var oe = M ? j[0] : D.state, se = !0, N = +!!M; N < j.length; N++) {
                                    var P = j[N],
                                        F = typeof P == `function` ? P.call(D, oe, ee, void 0) : P;
                                    F != null && (se ? ((se = !1), (oe = le({}, oe, F))) : le(oe, F));
                                }
                                D.state = oe;
                            }
                        } else re.queue = null;
                    }
                    var ce = D.render();
                    if (e.aborted) throw null;
                    var I = t.keyPath;
                    ((t.keyPath = n), Ea(e, t, ce, -1), (t.keyPath = I));
                } else {
                    var ue = Sa(e, t, n, r, i, void 0);
                    if (e.aborted) throw null;
                    Ca(e, t, n, ue, vi !== 0, yi, bi);
                }
            } else if (typeof r == `string`) {
                var de = t.blockedSegment;
                if (de === null) {
                    var fe = i.children,
                        pe = t.formatContext,
                        me = t.keyPath;
                    ((t.formatContext = Ue(pe, r, i)),
                        (t.keyPath = n),
                        Pa(e, t, fe, -1),
                        (t.formatContext = pe),
                        (t.keyPath = me));
                } else {
                    var he = Pt(
                        de.chunks,
                        r,
                        i,
                        e.resumableState,
                        e.renderState,
                        t.blockedPreamble,
                        t.hoistableState,
                        t.formatContext,
                        de.lastPushedText,
                    );
                    de.lastPushedText = !1;
                    var ge = t.formatContext,
                        L = t.keyPath;
                    if (((t.keyPath = n), (t.formatContext = Ue(ge, r, i)).insertionMode === 3)) {
                        var _e = da(e, 0, null, t.formatContext, !1, !1);
                        (de.preambleChildren.push(_e), (t.blockedSegment = _e));
                        try {
                            (Pa(e, t, he, -1),
                                _e.lastPushedText && _e.textEmbedded && _e.chunks.push(Je),
                                (_e.status = 1),
                                Ua(e, t.blockedBoundary, _e));
                        } finally {
                            t.blockedSegment = de;
                        }
                    } else Pa(e, t, he, -1);
                    ((t.formatContext = ge), (t.keyPath = L));
                    a: {
                        var ve = de.chunks,
                            ye = e.resumableState;
                        switch (r) {
                            case `title`:
                            case `style`:
                            case `script`:
                            case `area`:
                            case `base`:
                            case `br`:
                            case `col`:
                            case `embed`:
                            case `hr`:
                            case `img`:
                            case `input`:
                            case `keygen`:
                            case `link`:
                            case `meta`:
                            case `param`:
                            case `source`:
                            case `track`:
                            case `wbr`:
                                break a;
                            case `body`:
                                if (1 >= ge.insertionMode) {
                                    ye.hasBody = !0;
                                    break a;
                                }
                                break;
                            case `html`:
                                if (ge.insertionMode === 0) {
                                    ye.hasHtml = !0;
                                    break a;
                                }
                                break;
                            case `head`:
                                if (1 >= ge.insertionMode) break a;
                        }
                        ve.push(It(r));
                    }
                    de.lastPushedText = !1;
                }
            } else {
                switch (r) {
                    case b:
                    case l:
                    case u:
                    case c:
                        var be = t.keyPath;
                        ((t.keyPath = n), Ea(e, t, i.children, -1), (t.keyPath = be));
                        return;
                    case y:
                        var xe = t.blockedSegment;
                        if (xe === null) {
                            if (i.mode !== `hidden`) {
                                var Se = t.keyPath;
                                ((t.keyPath = n), Pa(e, t, i.children, -1), (t.keyPath = Se));
                            }
                        } else if (i.mode !== `hidden`) {
                            (xe.chunks.push(Ht), (xe.lastPushedText = !1));
                            var Ce = t.keyPath;
                            ((t.keyPath = n),
                                Pa(e, t, i.children, -1),
                                (t.keyPath = Ce),
                                xe.chunks.push(Ut),
                                (xe.lastPushedText = !1));
                        }
                        return;
                    case h:
                        a: {
                            var R = i.children,
                                we = i.revealOrder;
                            if (we !== `independent` && we !== `together`) {
                                if (te(R)) {
                                    xa(e, t, n, R, we);
                                    break a;
                                }
                                var Te = T(R);
                                if (Te) {
                                    var Ee = Te.call(R);
                                    if (Ee) {
                                        var De = Ee.next();
                                        if (!De.done) {
                                            do De = Ee.next();
                                            while (!De.done);
                                            xa(e, t, n, R, we);
                                        }
                                        break a;
                                    }
                                }
                            }
                            if (we === `together`) {
                                var Oe = t.keyPath,
                                    z = t.row,
                                    ke = (t.row = ba(null));
                                ((ke.boundaries = []),
                                    (ke.together = !0),
                                    (t.keyPath = n),
                                    Ea(e, t, R, -1),
                                    --ke.pendingTasks === 0 && _a(e, ke),
                                    (t.keyPath = Oe),
                                    (t.row = z),
                                    z !== null && 0 < ke.pendingTasks && (z.pendingTasks++, (ke.next = z)));
                            } else {
                                var Ae = t.keyPath;
                                ((t.keyPath = n), Ea(e, t, R, -1), (t.keyPath = Ae));
                            }
                        }
                        return;
                    case S:
                        var je = t.formatContext,
                            Me = t.keyPath,
                            Ne = e.resumableState;
                        if (i.name != null && i.name !== `auto`) var Pe = i.name;
                        else Pe = qe(Ne, Zr(t.treeContext), 0);
                        var Fe = Pe,
                            Ie = e.resumableState,
                            Le = Qi(i.default, i.update),
                            Re = Qi(i.default, i.enter),
                            ze = Qi(i.default, i.exit),
                            He = Qi(i.default, i.share),
                            We = i.name;
                        if (((Le ??= `auto`), (Re ??= `auto`), (ze ??= `auto`), We == null)) {
                            var Ye = je.viewTransition;
                            Ye === null ? ((We = `auto`), (He = `none`)) : ((We = Ye.name), (He = Ye.share));
                        } else ((He ??= `auto`), je.tagScope & 4 && (Ie.instructions |= 128));
                        (je.tagScope & 8 ? (Ie.instructions |= 128) : (ze = `none`),
                            je.tagScope & 16 ? (Ie.instructions |= 128) : (Re = `none`));
                        var Xe = {
                                update: Le,
                                enter: Re,
                                exit: ze,
                                share: He,
                                parentEnter: `none`,
                                parentExit: `none`,
                                name: We,
                                autoName: Fe,
                                nameIdx: 0,
                            },
                            B = je.tagScope & -25;
                        if (
                            ((B = Le === `none` ? B & -33 : B | 32),
                            Re !== `none` && (B |= 64),
                            (t.formatContext = Ve(je.insertionMode, je.selectedValue, B, Xe)),
                            (t.keyPath = n),
                            i.name != null && i.name !== `auto`)
                        )
                            Ea(e, t, i.children, -1);
                        else {
                            var Ze = t.treeContext;
                            ((t.treeContext = Qr(Ze, 1, 0)), Pa(e, t, i.children, -1), (t.treeContext = Ze));
                        }
                        ((t.formatContext = je), (t.keyPath = Me));
                        return;
                    case v:
                        throw Error(a(343));
                    case m:
                        a: if (t.replay !== null) {
                            var Qe = t.keyPath,
                                $e = t.formatContext,
                                V = t.row;
                            ((t.keyPath = n), (t.formatContext = Ke(e.resumableState, $e)), (t.row = null));
                            var et = i.children;
                            try {
                                Pa(e, t, et, -1);
                            } finally {
                                ((t.keyPath = Qe), (t.formatContext = $e), (t.row = V));
                            }
                        } else {
                            var tt = t.keyPath,
                                H = t.formatContext,
                                nt = t.row,
                                rt = t.blockedBoundary,
                                U = t.blockedPreamble,
                                it = t.hoistableState,
                                at = t.blockedSegment,
                                ot = i.fallback,
                                st = i.children,
                                ct = new Set(),
                                lt = ca(
                                    e,
                                    t.row,
                                    ct,
                                    2 > t.formatContext.insertionMode ? { content: Be(), fallback: Be() } : null,
                                    !1,
                                ),
                                W = da(e, at.chunks.length, lt, t.formatContext, !1, !1);
                            (at.children.push(W), (at.lastPushedText = !1));
                            var G = da(e, 0, null, t.formatContext, !1, !1);
                            G.parentFlushed = !0;
                            var ut = e.trackedPostpones;
                            if (ut !== null) {
                                var dt = t.componentStack,
                                    ft = [n[0], `Suspense Fallback`, n[2]];
                                if (ut !== null) {
                                    var pt = [ft[1], ft[2], [], null];
                                    (ut.workingMap.set(ft, pt), (lt.tracked = { contentKeyPath: n, fallbackNode: pt }));
                                }
                                ((t.blockedSegment = W),
                                    (t.blockedPreamble = lt.preamble === null ? null : lt.preamble.fallback),
                                    (t.keyPath = ft),
                                    (t.formatContext = Ge(e.resumableState, H)),
                                    (t.componentStack = pa(dt)));
                                try {
                                    (Pa(e, t, ot, -1),
                                        W.lastPushedText && W.textEmbedded && W.chunks.push(Je),
                                        (W.status = 1),
                                        Ua(e, rt, W));
                                } catch (t) {
                                    throw ((W.status = e.aborted ? 3 : 4), t);
                                } finally {
                                    ((t.blockedSegment = at),
                                        (t.blockedPreamble = U),
                                        (t.keyPath = tt),
                                        (t.formatContext = H));
                                }
                                var mt = la(
                                    e,
                                    null,
                                    st,
                                    -1,
                                    lt,
                                    G,
                                    lt.preamble === null ? null : lt.preamble.content,
                                    lt.contentState,
                                    t.abortSet,
                                    n,
                                    Ke(e.resumableState, t.formatContext),
                                    t.context,
                                    t.treeContext,
                                    null,
                                    dt,
                                );
                                (fa(mt), e.pingedTasks.push(mt));
                            } else {
                                ((t.blockedBoundary = lt),
                                    (t.blockedPreamble = lt.preamble === null ? null : lt.preamble.content),
                                    (t.hoistableState = lt.contentState),
                                    (t.blockedSegment = G),
                                    (t.keyPath = n),
                                    (t.formatContext = Ke(e.resumableState, H)),
                                    (t.row = null));
                                try {
                                    if (
                                        (Pa(e, t, st, -1),
                                        G.lastPushedText && G.textEmbedded && G.chunks.push(Je),
                                        (G.status = 1),
                                        Ua(e, lt, G),
                                        Ha(lt, G),
                                        lt.pendingTasks === 0 && lt.status === 0)
                                    ) {
                                        if (((lt.status = 1), !$i(e, lt))) {
                                            (nt !== null && --nt.pendingTasks === 0 && _a(e, nt),
                                                e.pendingRootTasks === 0 && t.blockedPreamble && Ja(e));
                                            break a;
                                        }
                                    } else nt !== null && nt.together && ya(e, nt);
                                } catch (n) {
                                    if (((lt.status = 4), e.aborted)) {
                                        G.status = 3;
                                        var ht = e.fatalError;
                                    } else ((G.status = 4), (ht = n));
                                    var gt = ma(t.componentStack);
                                    ((lt.errorDigest = ha(e, ht, gt)), ja(e, lt));
                                } finally {
                                    ((t.blockedBoundary = rt),
                                        (t.blockedPreamble = U),
                                        (t.hoistableState = it),
                                        (t.blockedSegment = at),
                                        (t.keyPath = tt),
                                        (t.formatContext = H),
                                        (t.row = nt));
                                }
                                var _t = la(
                                    e,
                                    null,
                                    ot,
                                    -1,
                                    rt,
                                    W,
                                    lt.preamble === null ? null : lt.preamble.fallback,
                                    lt.fallbackState,
                                    ct,
                                    [n[0], `Suspense Fallback`, n[2]],
                                    Ge(e.resumableState, t.formatContext),
                                    t.context,
                                    t.treeContext,
                                    t.row,
                                    pa(t.componentStack),
                                );
                                (fa(_t), e.pingedTasks.push(_t));
                            }
                        }
                        return;
                }
                if (typeof r == `object` && r)
                    switch (r.$$typeof) {
                        case p:
                            if (`ref` in i) {
                                var vt = {};
                                for (var yt in i) yt !== `ref` && (vt[yt] = i[yt]);
                            } else vt = i;
                            Ca(e, t, n, Sa(e, t, n, r.render, vt, o), vi !== 0, yi, bi);
                            return;
                        case g:
                            wa(e, t, n, r.type, i, o);
                            return;
                        case f:
                            var bt = i.children,
                                xt = t.keyPath,
                                St = i.value,
                                Ct = r._currentValue;
                            r._currentValue = St;
                            var wt = Hr,
                                Tt = {
                                    parent: wt,
                                    depth: wt === null ? 0 : wt.depth + 1,
                                    context: r,
                                    parentValue: Ct,
                                    value: St,
                                };
                            ((Hr = Tt), (t.context = Tt), (t.keyPath = n), Ea(e, t, bt, -1));
                            var Et = Hr;
                            if (Et === null) throw Error(a(403));
                            ((Et.context._currentValue = Et.parentValue),
                                (t.context = Hr = Et.parent),
                                (t.keyPath = xt));
                            return;
                        case d:
                            var Dt = i.children,
                                Ot = Dt(r._context._currentValue),
                                kt = t.keyPath;
                            ((t.keyPath = n), Ea(e, t, Ot, -1), (t.keyPath = kt));
                            return;
                        case _:
                            var At = r._init,
                                jt = At(r._payload);
                            if (e.aborted) throw null;
                            wa(e, t, n, jt, i, o);
                            return;
                    }
                throw Error(a(130, r == null ? r : typeof r, ``));
            }
        }
        function Ta(e, t, n, r, i) {
            var a = t.replay,
                o = t.blockedBoundary,
                s = da(e, 0, null, t.formatContext, !1, !1);
            ((s.id = n), (s.parentFlushed = !0));
            try {
                ((t.replay = null),
                    (t.blockedSegment = s),
                    Pa(e, t, r, i),
                    (s.status = 1),
                    Ua(e, o, s),
                    o === null
                        ? (e.completedRootSegment = s)
                        : (Ha(o, s), o.parentFlushed && e.partialBoundaries.push(o)));
            } finally {
                ((t.replay = a), (t.blockedSegment = null));
            }
        }
        function Ea(e, t, n, r) {
            t.replay !== null && typeof t.replay.slots == `number`
                ? Ta(e, t, t.replay.slots, n, r)
                : ((t.node = n), (t.childIndex = r), (n = t.componentStack), fa(t), Da(e, t), (t.componentStack = n));
        }
        function Da(e, t) {
            var n = t.node,
                r = t.childIndex;
            if (n !== null) {
                if (typeof n == `object`) {
                    switch (n.$$typeof) {
                        case o:
                            var i = n.type,
                                c = n.key,
                                l = n.props;
                            n = l.ref;
                            var u = n === void 0 ? null : n,
                                d = Br(i),
                                p = c == null || c === ee ? (r === -1 ? 0 : r) : c;
                            if (((c = [t.keyPath, d, p]), t.replay !== null))
                                a: {
                                    var h = t.replay;
                                    for (r = h.nodes, n = 0; n < r.length; n++) {
                                        var g = r[n];
                                        if (p === g[1]) {
                                            if (g.length === 4) {
                                                if (d !== null && d !== g[0]) throw Error(a(490, g[0], d));
                                                var v = g[2],
                                                    y = g[3],
                                                    b = t.node;
                                                t.replay = { nodes: v, slots: y, pendingTasks: 1 };
                                                try {
                                                    if (
                                                        (wa(e, t, c, i, l, u),
                                                        t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length)
                                                    )
                                                        throw Error(a(488));
                                                    t.replay.pendingTasks--;
                                                } catch (i) {
                                                    if (
                                                        typeof i == `object` &&
                                                        i &&
                                                        (i === ii ||
                                                            typeof i.then == `function` ||
                                                            i.message === `Maximum call stack size exceeded`)
                                                    )
                                                        throw (t.node === b ? (t.replay = h) : r.splice(n, 1), i);
                                                    (t.replay.pendingTasks--,
                                                        (c = ma(t.componentStack)),
                                                        (b = e),
                                                        (l = t.blockedBoundary),
                                                        (e = e.aborted ? e.fatalError : i),
                                                        (c = ha(b, e, c)),
                                                        Ia(b, l, v, y, e, c));
                                                }
                                                t.replay = h;
                                            } else {
                                                if (i !== m) throw Error(a(490, `Suspense`, Br(i) || `Unknown`));
                                                b: {
                                                    ((h = g[5]),
                                                        (i = g[2]),
                                                        (u = g[3]),
                                                        (d = g[4] === null ? [] : g[4][2]),
                                                        (g = g[4] === null ? null : g[4][3]),
                                                        (p = t.keyPath));
                                                    var x = t.formatContext,
                                                        S = t.row,
                                                        C = t.replay,
                                                        w = t.blockedBoundary,
                                                        ne = t.hoistableState,
                                                        E = l.children;
                                                    l = l.fallback;
                                                    var D = new Set(),
                                                        O = ca(
                                                            e,
                                                            t.row,
                                                            D,
                                                            2 > t.formatContext.insertionMode
                                                                ? { content: Be(), fallback: Be() }
                                                                : null,
                                                            !1,
                                                        );
                                                    ((O.parentFlushed = !0),
                                                        (O.rootSegmentID = h),
                                                        (t.blockedBoundary = O),
                                                        (t.hoistableState = O.contentState),
                                                        (t.keyPath = c),
                                                        (t.formatContext = Ke(e.resumableState, x)),
                                                        (t.row = null),
                                                        (t.replay = { nodes: i, slots: u, pendingTasks: 1 }));
                                                    try {
                                                        if (
                                                            (Pa(e, t, E, -1),
                                                            t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length)
                                                        )
                                                            throw Error(a(488));
                                                        if (
                                                            (t.replay.pendingTasks--,
                                                            O.pendingTasks === 0 && O.status === 0)
                                                        ) {
                                                            ((O.status = 1), e.completedBoundaries.push(O));
                                                            break b;
                                                        }
                                                    } catch (n) {
                                                        ((O.status = 4),
                                                            (v = e.aborted ? e.fatalError : n),
                                                            (y = ma(t.componentStack)),
                                                            (b = ha(e, v, y)),
                                                            (O.errorDigest = b),
                                                            t.replay.pendingTasks--,
                                                            e.clientRenderedBoundaries.push(O));
                                                    } finally {
                                                        ((t.blockedBoundary = w),
                                                            (t.hoistableState = ne),
                                                            (t.replay = C),
                                                            (t.keyPath = p),
                                                            (t.formatContext = x),
                                                            (t.row = S));
                                                    }
                                                    ((v = ua(
                                                        e,
                                                        null,
                                                        { nodes: d, slots: g, pendingTasks: 0 },
                                                        l,
                                                        -1,
                                                        w,
                                                        O.fallbackState,
                                                        D,
                                                        [c[0], `Suspense Fallback`, c[2]],
                                                        Ge(e.resumableState, t.formatContext),
                                                        t.context,
                                                        t.treeContext,
                                                        t.row,
                                                        pa(t.componentStack),
                                                    )),
                                                        fa(v),
                                                        e.pingedTasks.push(v));
                                                }
                                            }
                                            r.splice(n, 1);
                                            break a;
                                        }
                                    }
                                }
                            else wa(e, t, c, i, l, u);
                            return;
                        case s:
                            throw Error(a(257));
                        case _:
                            if (((v = n._init), (n = v(n._payload)), e.aborted)) throw null;
                            Ea(e, t, n, r);
                            return;
                    }
                    if (te(n)) {
                        Oa(e, t, n, r);
                        return;
                    }
                    if ((v = T(n)) && (v = v.call(n))) {
                        if (((n = v.next()), !n.done)) {
                            y = [];
                            do (y.push(n.value), (n = v.next()));
                            while (!n.done);
                            Oa(e, t, y, r);
                        }
                        return;
                    }
                    if (typeof n.then == `function`) return ((t.thenableState = null), Ea(e, t, Vi(n), r));
                    if (n.$$typeof === f) return Ea(e, t, n._currentValue, r);
                    throw (
                        (r = Object.prototype.toString.call(n)),
                        Error(
                            a(31, r === `[object Object]` ? `object with keys {` + Object.keys(n).join(`, `) + `}` : r),
                        )
                    );
                }
                typeof n == `string`
                    ? ((r = t.blockedSegment),
                      r !== null && (r.lastPushedText = Ye(r.chunks, n, e.renderState, r.lastPushedText)))
                    : (typeof n == `number` || typeof n == `bigint`) &&
                      ((r = t.blockedSegment),
                      r !== null && (r.lastPushedText = Ye(r.chunks, `` + n, e.renderState, r.lastPushedText)));
            }
        }
        function Oa(e, t, n, r) {
            var i = t.keyPath;
            if (r !== -1 && ((t.keyPath = [t.keyPath, `Fragment`, r]), t.replay !== null)) {
                for (var o = t.replay, s = o.nodes, c = 0; c < s.length; c++) {
                    var l = s[c];
                    if (l[1] === r) {
                        ((r = l[2]), (l = l[3]), (t.replay = { nodes: r, slots: l, pendingTasks: 1 }));
                        try {
                            if ((Oa(e, t, n, -1), t.replay.pendingTasks === 1 && 0 < t.replay.nodes.length))
                                throw Error(a(488));
                            t.replay.pendingTasks--;
                        } catch (i) {
                            if (typeof i == `object` && i && (i === ii || typeof i.then == `function`)) throw i;
                            t.replay.pendingTasks--;
                            var u = ma(t.componentStack);
                            n = e;
                            var d = t.blockedBoundary;
                            ((e = e.aborted ? e.fatalError : i), (u = ha(n, e, u)), Ia(n, d, r, l, e, u));
                        }
                        ((t.replay = o), s.splice(c, 1));
                        break;
                    }
                }
                t.keyPath = i;
            } else if (
                ((o = t.treeContext),
                (s = n.length),
                t.replay !== null && ((c = t.replay.slots), typeof c == `object` && c))
            ) {
                for (r = 0; r < s; r++)
                    ((l = n[r]),
                        (t.treeContext = Qr(o, s, r)),
                        (d = c[r]),
                        typeof d == `number` ? (Ta(e, t, d, l, r), delete c[r]) : Pa(e, t, l, r));
                ((t.treeContext = o), (t.keyPath = i));
            } else {
                for (c = 0; c < s; c++) ((r = n[c]), (t.treeContext = Qr(o, s, c)), Pa(e, t, r, c));
                ((t.treeContext = o), (t.keyPath = i));
            }
        }
        function ka(e, t, n) {
            ((n.status = 5), (n.rootSegmentID = e.nextSegmentId++));
            var r = n.tracked;
            if (r === null || ((e = r.contentKeyPath), e === null)) throw Error(a(486));
            r = r.fallbackNode;
            var i = [],
                o = t.workingMap.get(e);
            return o === void 0
                ? ((n = [e[1], e[2], i, null, r, n.rootSegmentID]), t.workingMap.set(e, n), fo(n, e[0], t), n)
                : ((o[4] = r), (o[5] = n.rootSegmentID), o);
        }
        function Aa(e, t, n, r) {
            r.status = 5;
            var i = n.keyPath,
                o = n.blockedBoundary;
            if (o === null)
                ((r.id = e.nextSegmentId++),
                    (t.rootSlots = r.id),
                    e.completedRootSegment !== null && (e.completedRootSegment.status = 5));
            else {
                if (o !== null && o.status === 0) {
                    var s = ka(e, t, o);
                    if (o.tracked !== null && o.tracked.contentKeyPath === i && n.childIndex === -1) {
                        (r.id === -1 && (r.id = r.parentFlushed ? o.rootSegmentID : e.nextSegmentId++), (s[3] = r.id));
                        return;
                    }
                }
                if (
                    (r.id === -1 && (r.id = r.parentFlushed && o !== null ? o.rootSegmentID : e.nextSegmentId++),
                    n.childIndex === -1)
                )
                    i === null
                        ? (t.rootSlots = r.id)
                        : ((n = t.workingMap.get(i)),
                          n === void 0 ? ((n = [i[1], i[2], [], r.id]), fo(n, i[0], t)) : (n[3] = r.id));
                else {
                    if (i === null) {
                        if (((e = t.rootSlots), e === null)) e = t.rootSlots = {};
                        else if (typeof e == `number`) throw Error(a(491));
                    } else if (((o = t.workingMap), (s = o.get(i)), s === void 0))
                        ((e = {}), (s = [i[1], i[2], [], e]), o.set(i, s), fo(s, i[0], t));
                    else if (((e = s[3]), e === null)) e = s[3] = {};
                    else if (typeof e == `number`) throw Error(a(491));
                    e[n.childIndex] = r.id;
                }
            }
        }
        function ja(e, t) {
            ((e = e.trackedPostpones),
                e !== null &&
                    ((t = t.tracked),
                    t !== null &&
                        ((t = t.contentKeyPath),
                        t !== null &&
                            ((e = e.workingMap.get(t)),
                            e !== void 0 && ((e.length = 4), (e[2] = []), (e[3] = null))))));
        }
        function Ma(e, t, n) {
            return ua(
                e,
                n,
                t.replay,
                t.node,
                t.childIndex,
                t.blockedBoundary,
                t.hoistableState,
                t.abortSet,
                t.keyPath,
                t.formatContext,
                t.context,
                t.treeContext,
                t.row,
                t.componentStack,
            );
        }
        function Na(e, t, n) {
            var r = t.blockedSegment,
                i = da(e, r.chunks.length, null, t.formatContext, r.lastPushedText, !0);
            return (
                r.children.push(i),
                (r.lastPushedText = !1),
                la(
                    e,
                    n,
                    t.node,
                    t.childIndex,
                    t.blockedBoundary,
                    i,
                    t.blockedPreamble,
                    t.hoistableState,
                    t.abortSet,
                    t.keyPath,
                    t.formatContext,
                    t.context,
                    t.treeContext,
                    t.row,
                    t.componentStack,
                )
            );
        }
        function Pa(e, t, n, r) {
            var i = t.formatContext,
                a = t.context,
                o = t.keyPath,
                s = t.treeContext,
                c = t.componentStack,
                l = t.blockedSegment;
            if (l === null) {
                l = t.replay;
                try {
                    return Ea(e, t, n, r);
                } catch (u) {
                    if ((Mi(), (n = u === ii ? si() : u), !e.aborted && typeof n == `object` && n)) {
                        if (typeof n.then == `function`) {
                            ((r = u === ii ? ji() : null),
                                (e = Ma(e, t, r).ping),
                                n.then(e.resolve, e.reject),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                (t.replay = l),
                                Jr(a));
                            return;
                        }
                        if (n.message === `Maximum call stack size exceeded`) {
                            ((n = u === ii ? ji() : null),
                                (n = Ma(e, t, n)),
                                e.pingedTasks.push(n),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                (t.replay = l),
                                Jr(a));
                            return;
                        }
                    }
                }
            } else {
                var u = l.children.length,
                    d = l.chunks.length;
                try {
                    return Ea(e, t, n, r);
                } catch (r) {
                    if (
                        (Mi(),
                        (l.children.length = u),
                        (l.chunks.length = d),
                        (n = r === ii ? si() : r),
                        !e.aborted && typeof n == `object` && n)
                    ) {
                        if (typeof n.then == `function`) {
                            ((l = n),
                                (n = r === ii ? ji() : null),
                                (e = Na(e, t, n).ping),
                                l.then(e.resolve, e.reject),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                Jr(a));
                            return;
                        }
                        if (n.message === `Maximum call stack size exceeded`) {
                            ((l = r === ii ? ji() : null),
                                (l = Na(e, t, l)),
                                e.pingedTasks.push(l),
                                (t.formatContext = i),
                                (t.context = a),
                                (t.keyPath = o),
                                (t.treeContext = s),
                                (t.componentStack = c),
                                Jr(a));
                            return;
                        }
                    }
                }
            }
            throw ((t.formatContext = i), (t.context = a), (t.keyPath = o), (t.treeContext = s), Jr(a), n);
        }
        function Fa(e) {
            var t = e.blockedBoundary,
                n = e.blockedSegment;
            n !== null && ((n.status = 3), Wa(this, t, e.row, n));
        }
        function Ia(e, t, n, r, i, o) {
            for (var s = 0; s < n.length; s++) {
                var c = n[s];
                if (c.length === 4) Ia(e, t, c[2], c[3], i, o);
                else {
                    c = c[5];
                    var l = e,
                        u = o,
                        d = ca(l, null, new Set(), null, !1);
                    ((d.parentFlushed = !0),
                        (d.rootSegmentID = c),
                        (d.status = 4),
                        (d.errorDigest = u),
                        d.parentFlushed && l.clientRenderedBoundaries.push(d));
                }
            }
            if (((n.length = 0), r !== null)) {
                if (t === null) throw Error(a(487));
                if (
                    (t.status !== 4 &&
                        ((t.status = 4), (t.errorDigest = o), t.parentFlushed && e.clientRenderedBoundaries.push(t)),
                    typeof r == `object`)
                )
                    for (var f in r) delete r[f];
            }
        }
        function La(e, t) {
            if (e !== t.currentTask) {
                var n = e.blockedBoundary;
                ((e = e.blockedSegment),
                    e !== null && (e.status = 3),
                    n !== null &&
                        n.fallbackAbortableTasks.forEach(function (e) {
                            return La(e, t);
                        }));
            }
        }
        function Ra(e, t, n) {
            if (e !== t.currentTask) {
                var r = e.blockedBoundary,
                    i = e.blockedSegment;
                if (i === null || i.status === 3) {
                    var a = ma(e.componentStack),
                        o = wi(n);
                    if (r === null) {
                        if (((r = e.replay), r === null)) {
                            o || t.trackedPostpones === null || i === null
                                ? o
                                    ? ((e = Ti(n)), ha(t, e, a), t.status !== 12 && t.status !== 13 && ga(t, e))
                                    : (ha(t, n, a), t.status !== 12 && t.status !== 13 && ga(t, n))
                                : ((r = t.trackedPostpones), ha(t, n, a), Aa(t, r, e, i), Wa(t, null, e.row, i));
                            return;
                        }
                        t.status !== 12 &&
                            t.status !== 13 &&
                            (r.pendingTasks--,
                            r.pendingTasks === 0 &&
                                0 < r.nodes.length &&
                                ((a = ha(t, n, a)), Ia(t, null, r.nodes, r.slots, n, a)),
                            t.pendingRootTasks--,
                            t.pendingRootTasks === 0 && Ba(t));
                    } else {
                        var s = t.trackedPostpones;
                        if (r.status !== 4) {
                            if (!o && s !== null && i !== null)
                                return (
                                    ha(t, n, a),
                                    Aa(t, s, e, i),
                                    r.fallbackAbortableTasks.forEach(function (e) {
                                        return Ra(e, t, n);
                                    }),
                                    r.fallbackAbortableTasks.clear(),
                                    Wa(t, r, e.row, i)
                                );
                            ((r.status = 4),
                                (a = ha(t, n, a)),
                                (r.errorDigest = a),
                                ja(t, r),
                                r.parentFlushed && t.clientRenderedBoundaries.push(r));
                        }
                        (r.pendingTasks--,
                            (a = r.row),
                            a !== null && --a.pendingTasks === 0 && _a(t, a),
                            r.fallbackAbortableTasks.forEach(function (e) {
                                return Ra(e, t, n);
                            }),
                            r.fallbackAbortableTasks.clear());
                    }
                    ((e = e.row),
                        e !== null && --e.pendingTasks === 0 && _a(t, e),
                        t.allPendingTasks--,
                        t.allPendingTasks === 0 && Va(t));
                }
            }
        }
        function za(e, t) {
            try {
                var n = e.renderState,
                    r = n.onHeaders;
                if (r) {
                    var i = n.headers;
                    if (i) {
                        n.headers = null;
                        var a = i.preconnects;
                        if (
                            (i.fontPreloads && (a && (a += `, `), (a += i.fontPreloads)),
                            i.highImagePreloads && (a && (a += `, `), (a += i.highImagePreloads)),
                            !t)
                        ) {
                            var o = n.styles.values(),
                                s = o.next();
                            b: for (; 0 < i.remainingCapacity && !s.done; s = o.next())
                                for (
                                    var c = s.value.sheets.values(), l = c.next();
                                    0 < i.remainingCapacity && !l.done;
                                    l = c.next()
                                ) {
                                    var u = l.value,
                                        d = u.props,
                                        f = d.href,
                                        p = u.props,
                                        m = kr(p.href, `style`, {
                                            crossOrigin: p.crossOrigin,
                                            integrity: p.integrity,
                                            nonce: p.nonce,
                                            type: p.type,
                                            fetchPriority: p.fetchPriority,
                                            referrerPolicy: p.referrerPolicy,
                                            media: p.media,
                                        });
                                    if (0 <= (i.remainingCapacity -= m.length + 2))
                                        ((n.resets.style[f] = we),
                                            a && (a += `, `),
                                            (a += m),
                                            (n.resets.style[f] =
                                                typeof d.crossOrigin == `string` || typeof d.integrity == `string`
                                                    ? [d.crossOrigin, d.integrity]
                                                    : we));
                                    else break b;
                                }
                        }
                        r(a ? { Link: a } : {});
                    }
                }
            } catch (t) {
                ha(e, t, {});
            }
        }
        function Ba(e) {
            (e.trackedPostpones === null && za(e, !0), e.trackedPostpones === null && Ja(e), (e = e.onShellReady), e());
        }
        function Va(e) {
            (za(
                e,
                e.trackedPostpones === null || e.completedRootSegment === null || e.completedRootSegment.status !== 5,
            ),
                Ja(e),
                (e = e.onAllReady),
                e());
        }
        function Ha(e, t) {
            if (
                t.chunks.length === 0 &&
                t.children.length === 1 &&
                t.children[0].boundary === null &&
                t.children[0].id === -1
            ) {
                var n = t.children[0];
                ((n.id = t.id),
                    (n.parentFlushed = !0),
                    (n.status !== 1 && n.status !== 3 && n.status !== 4) || Ha(e, n));
            } else e.completedSegments.push(t);
        }
        function Ua(e, t, n) {
            if (F !== null) {
                n = n.chunks;
                for (var r = 0, i = 0; i < n.length; i++) r += n[i].byteLength;
                t === null ? (e.byteSize += r) : (t.byteSize += r);
            }
        }
        function Wa(e, t, n, r) {
            if (
                (n !== null && (--n.pendingTasks === 0 ? _a(e, n) : n.together && ya(e, n)),
                e.allPendingTasks--,
                t === null)
            ) {
                if (r !== null && r.parentFlushed) {
                    if (e.completedRootSegment !== null) throw Error(a(389));
                    e.completedRootSegment = r;
                }
                (e.pendingRootTasks--, e.pendingRootTasks === 0 && Ba(e));
            } else if ((t.pendingTasks--, t.status !== 4)) {
                if (t.pendingTasks === 0) {
                    if (
                        (t.status === 0 && (t.status = 1),
                        r !== null && r.parentFlushed && (r.status === 1 || r.status === 3) && Ha(t, r),
                        t.parentFlushed && e.completedBoundaries.push(t),
                        t.status === 1)
                    )
                        ((n = t.row),
                            n !== null && Ir(n.hoistables, t.contentState),
                            $i(e, t) ||
                                (e.allPendingTasks++,
                                t.fallbackAbortableTasks.forEach(Fa, e),
                                t.fallbackAbortableTasks.clear(),
                                n !== null && --n.pendingTasks === 0 && _a(e, n),
                                e.allPendingTasks--),
                            e.pendingRootTasks === 0 && e.trackedPostpones === null && t.preamble !== null && Ja(e));
                    else if (t.status === 5 && ((t = t.row), t !== null)) {
                        if (e.trackedPostpones !== null) {
                            n = e.trackedPostpones;
                            var i = t.next;
                            if (i !== null && ((r = i.boundaries), r !== null))
                                for (i.boundaries = null, i = 0; i < r.length; i++) {
                                    var o = r[i];
                                    (ka(e, n, o), Wa(e, o, null, null));
                                }
                        }
                        (e.allPendingTasks++, --t.pendingTasks === 0 && _a(e, t), e.allPendingTasks--);
                    }
                } else
                    (r === null ||
                        !r.parentFlushed ||
                        (r.status !== 1 && r.status !== 3) ||
                        (Ha(t, r), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)),
                        (t = t.row),
                        t !== null && t.together && ya(e, t));
            }
            e.allPendingTasks === 0 && Va(e);
        }
        function Ga(e) {
            if (!(e.aborted || 11 < e.status)) {
                var t = Hr,
                    n = xe.H;
                xe.H = Ui;
                var r = xe.A;
                xe.A = Gi;
                var i = oa;
                oa = e;
                var o = Wi;
                Wi = e.resumableState;
                try {
                    for (var s = e.pingedTasks, c = 0; c < s.length; c++) {
                        var l = s[c],
                            u = e,
                            d = l.blockedSegment;
                        if (d === null) {
                            a: if (l.replay.pendingTasks !== 0) {
                                var f = u.currentTask;
                                ((u.currentTask = l), Jr(l.context));
                                var p = l.node;
                                try {
                                    if (
                                        (typeof l.replay.slots == `number`
                                            ? Ta(u, l, l.replay.slots, l.node, l.childIndex)
                                            : Da(u, l),
                                        l.replay.pendingTasks === 1 && 0 < l.replay.nodes.length)
                                    )
                                        throw Error(a(488));
                                    (l.replay.pendingTasks--,
                                        l.abortSet.delete(l),
                                        Wa(u, l.blockedBoundary, l.row, null));
                                } catch (e) {
                                    Mi();
                                    var m = e === ii ? si() : e;
                                    if (u.aborted) {
                                        (e === ii && (l.thenableState = ji()), (u.currentTask = f));
                                        var h = u;
                                        (La(l, h), l.abortSet.delete(l), Ra(l, h, h.fatalError));
                                    } else {
                                        if (typeof m == `object` && m) {
                                            if (typeof m.then == `function`) {
                                                var g = l.ping;
                                                (m.then(g.resolve, g.reject),
                                                    (l.thenableState = e === ii ? ji() : null));
                                                break a;
                                            }
                                            if (m.message === `Maximum call stack size exceeded` && l.node !== p) {
                                                ((l.thenableState = null), u.pingedTasks.push(l));
                                                break a;
                                            }
                                        }
                                        (l.replay.pendingTasks--, l.abortSet.delete(l));
                                        var _ = ma(l.componentStack);
                                        h = u;
                                        var v = l.blockedBoundary,
                                            y = u.aborted ? u.fatalError : m,
                                            b = l.replay.nodes,
                                            x = l.replay.slots,
                                            S = ha(h, y, _);
                                        (Ia(h, v, b, x, y, S),
                                            u.pendingRootTasks--,
                                            u.pendingRootTasks === 0 && Ba(u),
                                            u.allPendingTasks--,
                                            u.allPendingTasks === 0 && Va(u));
                                    }
                                } finally {
                                    u.currentTask = f;
                                }
                            }
                        } else
                            a: if (((h = d), h.status === 0)) {
                                var C = u.currentTask;
                                ((u.currentTask = l), Jr(l.context));
                                var w = h.children.length,
                                    T = h.chunks.length,
                                    ee = l.node;
                                try {
                                    (Da(u, l),
                                        h.lastPushedText && h.textEmbedded && h.chunks.push(Je),
                                        l.abortSet.delete(l),
                                        (h.status = 1),
                                        Ua(u, l.blockedBoundary, h),
                                        Wa(u, l.blockedBoundary, l.row, h));
                                } catch (e) {
                                    (Mi(), (h.children.length = w), (h.chunks.length = T));
                                    var te = e === ii ? si() : e;
                                    if (u.aborted)
                                        (e === ii && (l.thenableState = ji()),
                                            (u.currentTask = C),
                                            (h = u),
                                            La(l, h),
                                            l.abortSet.delete(l),
                                            Ra(l, h, h.fatalError));
                                    else {
                                        if (typeof te == `object` && te) {
                                            if (typeof te.then == `function`) {
                                                ((h.status = 0), (l.thenableState = e === ii ? ji() : null));
                                                var ne = l.ping;
                                                te.then(ne.resolve, ne.reject);
                                                break a;
                                            }
                                            if (te.message === `Maximum call stack size exceeded` && l.node !== ee) {
                                                ((h.status = 0), (l.thenableState = null), u.pingedTasks.push(l));
                                                break a;
                                            }
                                        }
                                        var E = ma(l.componentStack);
                                        (l.abortSet.delete(l), (h.status = 4));
                                        var D = l.blockedBoundary,
                                            O = l.row;
                                        if (
                                            (O !== null && --O.pendingTasks === 0 && _a(u, O),
                                            u.allPendingTasks--,
                                            D === null)
                                        ) {
                                            if (wi(te)) {
                                                var re = Ti(te);
                                                (ha(u, re, E), ga(u, re));
                                            } else (ha(u, te, E), ga(u, te));
                                        } else {
                                            var k = ha(u, te, E);
                                            if ((D.pendingTasks--, D.status !== 4)) {
                                                ((D.status = 4), (D.errorDigest = k), ja(u, D));
                                                var ie = D.row;
                                                (ie !== null &&
                                                    (u.allPendingTasks++,
                                                    --ie.pendingTasks === 0 && _a(u, ie),
                                                    u.allPendingTasks--),
                                                    D.parentFlushed && u.clientRenderedBoundaries.push(D),
                                                    u.pendingRootTasks === 0 &&
                                                        u.trackedPostpones === null &&
                                                        D.preamble !== null &&
                                                        Ja(u));
                                            }
                                            u.allPendingTasks === 0 && Va(u);
                                        }
                                    }
                                } finally {
                                    u.currentTask = C;
                                }
                            }
                    }
                    (s.splice(0, c), e.destination !== null && ro(e, e.destination));
                } catch (t) {
                    (ha(e, t, {}), ga(e, t));
                } finally {
                    ((Wi = o), (xe.H = n), (xe.A = r), n === Ui && Jr(t), (oa = i));
                }
            }
        }
        function Ka(e, t, n) {
            t.preambleChildren.length && n.push(t.preambleChildren);
            for (var r = !1, i = 0; i < t.children.length; i++) r = qa(e, t.children[i], n) || r;
            return r;
        }
        function qa(e, t, n) {
            var r = t.boundary;
            if (r === null) return Ka(e, t, n);
            var i = r.preamble;
            if (i === null) return !1;
            switch (r.status) {
                case 1:
                    if ((Lt(e.renderState, i.content), (e.byteSize += r.byteSize), (t = r.completedSegments[0]), !t))
                        throw Error(a(391));
                    return Ka(e, t, n);
                case 5:
                    if (e.trackedPostpones !== null) return !0;
                case 4:
                    if (t.status === 1) return (Lt(e.renderState, i.fallback), Ka(e, t, n));
                default:
                    return !0;
            }
        }
        function Ja(e) {
            if (e.completedRootSegment && e.completedPreambleSegments === null) {
                var t = [],
                    n = e.byteSize,
                    r = qa(e, e.completedRootSegment, t),
                    i = e.renderState.preamble;
                !1 === r || (i.headChunks && i.bodyChunks) ? (e.completedPreambleSegments = t) : (e.byteSize = n);
            }
        }
        function Ya(e, t, n, r) {
            switch (((n.parentFlushed = !0), n.status)) {
                case 0:
                    n.id = e.nextSegmentId++;
                case 5:
                    return (
                        (r = n.id),
                        (n.lastPushedText = !1),
                        (n.textEmbedded = !1),
                        (e = e.renderState),
                        j(t, Bt),
                        j(t, e.placeholderPrefix),
                        (e = N(r.toString(16))),
                        j(t, e),
                        M(t, Vt)
                    );
                case 1:
                    n.status = 2;
                    var i = !0,
                        o = n.chunks,
                        s = 0;
                    n = n.children;
                    for (var c = 0; c < n.length; c++) {
                        for (i = n[c]; s < i.index; s++) j(t, o[s]);
                        i = Za(e, t, i, r);
                    }
                    for (; s < o.length - 1; s++) j(t, o[s]);
                    return (s < o.length && (i = M(t, o[s])), i);
                case 3:
                    return !0;
                default:
                    throw Error(a(390));
            }
        }
        var Xa = 0;
        function Za(e, t, n, r) {
            var i = n.boundary;
            if (i === null) return Ya(e, t, n, r);
            if (((n.boundary = null), (i.parentFlushed = !0), i.status === 4)) {
                var o = i.row;
                (o !== null && --o.pendingTasks === 0 && _a(e, o),
                    (i = i.errorDigest),
                    M(t, qt),
                    j(t, Jt),
                    i != null && (j(t, Xt), j(t, N(L(i))), j(t, Yt)),
                    M(t, Zt),
                    Ya(e, t, n, r));
            } else if (i.status !== 1)
                (i.status === 0 && (i.rootSegmentID = e.nextSegmentId++),
                    0 < i.completedSegments.length && e.partialBoundaries.push(i),
                    Qt(t, e.renderState, i.rootSegmentID),
                    r && Ir(r, i.fallbackState),
                    Ya(e, t, n, r));
            else if (!to && $i(e, i) && (Xa + i.byteSize > e.progressiveChunkSize || Lr(i.contentState, no) || i.defer))
                ((i.rootSegmentID = e.nextSegmentId++),
                    e.completedBoundaries.push(i),
                    Qt(t, e.renderState, i.rootSegmentID),
                    Ya(e, t, n, r));
            else {
                if (
                    ((Xa += i.byteSize),
                    r && Ir(r, i.contentState),
                    (n = i.row),
                    n !== null && $i(e, i) && --n.pendingTasks === 0 && _a(e, n),
                    M(t, Wt),
                    (n = i.completedSegments),
                    n.length !== 1)
                )
                    throw Error(a(391));
                Za(e, t, n[0], r);
            }
            return M(t, K);
        }
        function Qa(e, t, n, r) {
            return (bn(t, e.renderState, n.parentFormatContext, n.id), Za(e, t, n, r), xn(t, n.parentFormatContext));
        }
        function $a(e, t, n) {
            Xa = n.byteSize;
            for (var r = n.completedSegments, i = 0; i < r.length; i++) eo(e, t, n, r[i]);
            ((r.length = 0),
                (r = n.row),
                r !== null && $i(e, n) && --r.pendingTasks === 0 && _a(e, r),
                er(t, n.contentState, e.renderState),
                (r = e.resumableState),
                (e = e.renderState),
                (i = n.rootSegmentID),
                (n = n.contentState));
            var a = e.stylesToHoist,
                o = !!(r.instructions & 128);
            return (
                (e.stylesToHoist = !1),
                j(t, e.startInlineScript),
                j(t, G),
                a
                    ? (!(r.instructions & 4) && ((r.instructions |= 4), j(t, Fn)),
                      !(r.instructions & 2) && ((r.instructions |= 2), j(t, En)),
                      o && !(r.instructions & 256) && ((r.instructions |= 256), j(t, Dn)),
                      r.instructions & 8 ? j(t, An) : ((r.instructions |= 8), j(t, kn)))
                    : (!(r.instructions & 2) && ((r.instructions |= 2), j(t, En)),
                      o && !(r.instructions & 256) && ((r.instructions |= 256), j(t, Dn)),
                      j(t, On)),
                (r = N(i.toString(16))),
                j(t, e.boundaryPrefix),
                j(t, r),
                j(t, jn),
                j(t, e.segmentPrefix),
                j(t, r),
                a ? (j(t, Mn), vr(t, n)) : j(t, Nn),
                (n = M(t, Pn)),
                Rt(t, e) && n
            );
        }
        function eo(e, t, n, r) {
            if (r.status === 2) return !0;
            var i = n.contentState,
                o = r.id;
            if (o === -1) {
                if ((r.id = n.rootSegmentID) === -1) throw Error(a(392));
                return Qa(e, t, r, i);
            }
            return o === n.rootSegmentID
                ? Qa(e, t, r, i)
                : (Qa(e, t, r, i),
                  (n = e.resumableState),
                  (e = e.renderState),
                  j(t, e.startInlineScript),
                  j(t, G),
                  n.instructions & 1 ? j(t, Cn) : ((n.instructions |= 1), j(t, Sn)),
                  j(t, e.segmentPrefix),
                  (o = N(o.toString(16))),
                  j(t, o),
                  j(t, wn),
                  j(t, e.placeholderPrefix),
                  j(t, o),
                  (t = M(t, Tn)),
                  t);
        }
        var to = !1,
            no = !1;
        function ro(e, t) {
            ((ae = new Uint8Array(2048)), (A = 0));
            try {
                if (!(0 < e.pendingRootTasks)) {
                    var n,
                        r = e.completedRootSegment;
                    if (r !== null) {
                        if (r.status === 5) return;
                        var i = e.completedPreambleSegments;
                        if (i === null) return;
                        Xa = e.byteSize;
                        var a = e.resumableState,
                            o = e.renderState,
                            s = o.preamble,
                            c = s.htmlChunks,
                            l = s.headChunks,
                            u;
                        if (c) {
                            for (u = 0; u < c.length; u++) j(t, c[u]);
                            if (l) for (u = 0; u < l.length; u++) j(t, l[u]);
                            else (j(t, Mt(`head`)), j(t, G));
                        } else if (l) for (u = 0; u < l.length; u++) j(t, l[u]);
                        var d = o.charsetChunks;
                        for (u = 0; u < d.length; u++) j(t, d[u]);
                        ((d.length = 0), o.preconnects.forEach(tr, t), o.preconnects.clear());
                        var f = o.viewportChunks;
                        for (u = 0; u < f.length; u++) j(t, f[u]);
                        ((f.length = 0),
                            o.fontPreloads.forEach(tr, t),
                            o.fontPreloads.clear(),
                            o.highImagePreloads.forEach(tr, t),
                            o.highImagePreloads.clear(),
                            (Te = o),
                            o.styles.forEach(lr, t),
                            (Te = null));
                        var p = o.importMapChunks;
                        for (u = 0; u < p.length; u++) j(t, p[u]);
                        ((p.length = 0),
                            o.bootstrapScripts.forEach(tr, t),
                            o.scripts.forEach(tr, t),
                            o.scripts.clear(),
                            o.bulkPreloads.forEach(tr, t),
                            o.bulkPreloads.clear(),
                            c || l || (a.instructions |= 32));
                        var m = o.hoistableChunks;
                        for (u = 0; u < m.length; u++) j(t, m[u]);
                        for (a = m.length = 0; a < i.length; a++) {
                            var h = i[a];
                            for (o = 0; o < h.length; o++) Za(e, t, h[o], null);
                        }
                        var g = e.renderState.preamble,
                            _ = g.headChunks;
                        (g.htmlChunks || _) && j(t, It(`head`));
                        var v = g.bodyChunks;
                        if (v) for (i = 0; i < v.length; i++) j(t, v[i]);
                        ((no = !0), Za(e, t, r, null), (no = !1), (e.completedRootSegment = null));
                        var y = e.renderState;
                        if (
                            e.allPendingTasks !== 0 ||
                            e.clientRenderedBoundaries.length !== 0 ||
                            e.completedBoundaries.length !== 0 ||
                            (e.trackedPostpones !== null &&
                                (e.trackedPostpones.rootNodes.length !== 0 || e.trackedPostpones.rootSlots !== null))
                        ) {
                            var b = e.resumableState;
                            if (!(b.instructions & 64)) {
                                if (((b.instructions |= 64), j(t, y.startInlineScript), !(b.instructions & 32))) {
                                    b.instructions |= 32;
                                    var x = `_` + b.idPrefix + `R_`;
                                    (j(t, fr), j(t, N(L(x))), j(t, H));
                                }
                                (j(t, G), j(t, zt), M(t, De));
                            }
                        }
                        Rt(t, y);
                    }
                    var S = e.renderState;
                    r = 0;
                    var C = S.viewportChunks;
                    for (r = 0; r < C.length; r++) j(t, C[r]);
                    ((C.length = 0),
                        S.preconnects.forEach(tr, t),
                        S.preconnects.clear(),
                        S.fontPreloads.forEach(tr, t),
                        S.fontPreloads.clear(),
                        S.highImagePreloads.forEach(tr, t),
                        S.highImagePreloads.clear(),
                        S.styles.forEach(dr, t),
                        S.scripts.forEach(tr, t),
                        S.scripts.clear(),
                        S.bulkPreloads.forEach(tr, t),
                        S.bulkPreloads.clear());
                    var w = S.hoistableChunks;
                    for (r = 0; r < w.length; r++) j(t, w[r]);
                    w.length = 0;
                    var T = e.clientRenderedBoundaries;
                    for (n = 0; n < T.length; n++) {
                        var ee = T[n];
                        S = t;
                        var te = e.resumableState,
                            ne = e.renderState,
                            E = ee.rootSegmentID,
                            D = ee.errorDigest;
                        (j(S, ne.startInlineScript),
                            j(S, G),
                            te.instructions & 4 ? j(S, Ln) : ((te.instructions |= 4), j(S, In)),
                            j(S, ne.boundaryPrefix),
                            j(S, N(E.toString(16))),
                            j(S, Rn),
                            D != null && (j(S, zn), D == null ? j(S, Bn) : j(S, N(Un(D)))));
                        var O = M(S, Vn);
                        if (!O) {
                            ((e.destination = null), n++, T.splice(0, n));
                            return;
                        }
                    }
                    T.splice(0, n);
                    var re = e.completedBoundaries;
                    for (n = 0; n < re.length; n++)
                        if (!$a(e, t, re[n])) {
                            ((e.destination = null), n++, re.splice(0, n));
                            return;
                        }
                    (re.splice(0, n), oe(t), (ae = new Uint8Array(2048)), (A = 0), (to = !0));
                    var k = e.partialBoundaries;
                    for (n = 0; n < k.length; n++) {
                        var ie = k[n];
                        a: {
                            ((T = e), (ee = t), (Xa = ie.byteSize));
                            var se = ie.completedSegments;
                            for (O = 0; O < se.length; O++)
                                if (!eo(T, ee, ie, se[O])) {
                                    (O++, se.splice(0, O));
                                    var P = !1;
                                    break a;
                                }
                            se.splice(0, O);
                            var F = ie.row;
                            (F !== null &&
                                F.together &&
                                ie.pendingTasks === 1 &&
                                (F.pendingTasks === 1 ? va(T, F, F.hoistables) : F.pendingTasks--),
                                (P = er(ee, ie.contentState, T.renderState)));
                        }
                        if (!P) {
                            ((e.destination = null), n++, k.splice(0, n));
                            return;
                        }
                    }
                    (k.splice(0, n), (to = !1));
                    var ce = e.completedBoundaries;
                    for (n = 0; n < ce.length; n++)
                        if (!$a(e, t, ce[n])) {
                            ((e.destination = null), n++, ce.splice(0, n));
                            return;
                        }
                    ce.splice(0, n);
                }
            } finally {
                ((to = !1),
                    (n = e.postponedState),
                    n !== null && (n.nextSegmentId = e.nextSegmentId),
                    e.allPendingTasks === 0 &&
                    e.clientRenderedBoundaries.length === 0 &&
                    e.completedBoundaries.length === 0
                        ? ((e.flushScheduled = !1),
                          (n = e.resumableState),
                          n.hasBody && j(t, It(`body`)),
                          n.hasHtml && j(t, It(`html`)),
                          oe(t),
                          co(e),
                          (e.status = 13),
                          t.close(),
                          (e.destination = null))
                        : oe(t));
            }
        }
        function io(e) {
            ((e.flushScheduled = e.destination !== null),
                ie(function () {
                    return Ga(e);
                }),
                O(function () {
                    (e.status === 10 && (e.status = 11),
                        e.trackedPostpones === null && za(e, e.pendingRootTasks === 0));
                }));
        }
        function ao(e) {
            !1 === e.flushScheduled &&
                e.pingedTasks.length === 0 &&
                e.destination !== null &&
                ((e.flushScheduled = !0),
                O(function () {
                    var t = e.destination;
                    t ? ro(e, t) : (e.flushScheduled = !1);
                }));
        }
        function oo(e, t) {
            if (e.status === 12) ((e.status = 13), (e = e.fatalError), wi(e) && (e = Ti(e)), ce(t, e));
            else if (e.status !== 13 && e.destination === null) {
                e.destination = t;
                try {
                    ro(e, t);
                } catch (t) {
                    (ha(e, t, {}), ga(e, t));
                }
            }
        }
        function so(e, t) {
            try {
                if (0 < t.size) {
                    var n = e.fatalError;
                    (t.forEach(function (t) {
                        return Ra(t, e, n);
                    }),
                        t.clear());
                }
                e.destination !== null && ro(e, e.destination);
            } catch (t) {
                (ha(e, t, {}), ga(e, t));
            }
        }
        function co(e) {
            ((e = e.renderLifetimeController), e !== null && e.abort(`The render ended.`));
        }
        function lo(e, t) {
            if (t.aborted) uo(e, t.reason);
            else {
                var n = new AbortController();
                ((e.renderLifetimeController = n),
                    t.addEventListener(
                        `abort`,
                        function () {
                            uo(e, t.reason);
                        },
                        { signal: n.signal },
                    ));
            }
        }
        function uo(e, t) {
            if (!(e.aborted || (e.status !== 11 && e.status !== 10))) {
                co(e);
                var n = typeof t == `object` && !!t && t.$$typeof === C;
                ((e.aborted = !0),
                    (t = n
                        ? Ci(t)
                        : t === void 0
                          ? Error(a(432))
                          : typeof t == `object` && t && typeof t.then == `function`
                            ? Error(a(530))
                            : t),
                    (e.fatalError = t));
                var r = e.abortableTasks;
                (r.forEach(function (t) {
                    return La(t, e);
                }),
                    O(function () {
                        return so(e, r);
                    }));
            }
        }
        function fo(e, t, n) {
            if (t === null) n.rootNodes.push(e);
            else {
                var r = n.workingMap,
                    i = r.get(t);
                (i === void 0 && ((i = [t[1], t[2], [], null]), r.set(t, i), fo(i, t[0], n)), i[2].push(e));
            }
        }
        function po(e) {
            var t = e.trackedPostpones;
            if (t === null || (t.rootNodes.length === 0 && t.rootSlots === null)) return (e.trackedPostpones = null);
            var n =
                e.completedRootSegment === null ||
                (e.completedRootSegment.status !== 5 && e.completedPreambleSegments !== null);
            if (n) {
                var r = e.nextSegmentId,
                    i = t.rootSlots,
                    a = e.resumableState;
                ((a.bootstrapScriptContent = void 0), (a.bootstrapScripts = void 0), (a.bootstrapModules = void 0));
            } else {
                ((r = 0), (i = -1), (a = e.resumableState));
                var o = e.renderState;
                ((a.nextFormID = 0),
                    (a.hasBody = !1),
                    (a.hasHtml = !1),
                    (a.unknownResources = { font: o.resets.font }),
                    (a.dnsResources = o.resets.dns),
                    (a.connectResources = o.resets.connect),
                    (a.imageResources = o.resets.image),
                    (a.styleResources = o.resets.style),
                    (a.scriptResources = {}),
                    (a.moduleUnknownResources = {}),
                    (a.moduleScriptResources = {}),
                    (a.instructions = 0));
            }
            return (
                (t = {
                    nextSegmentId: r,
                    rootFormatContext: e.rootFormatContext,
                    progressiveChunkSize: e.progressiveChunkSize,
                    resumableState: e.resumableState,
                    replayNodes: t.rootNodes,
                    replaySlots: i,
                }),
                n && (e.postponedState = t),
                t
            );
        }
        function mo() {
            var e = r.version;
            if (e !== `19.3.0`) throw Error(a(527, e, `19.3.0`));
        }
        (mo(),
            mo(),
            (e.prerender = function (e, t) {
                return new Promise(function (n, r) {
                    var i = t ? t.onHeaders : void 0,
                        a;
                    i &&
                        (a = function (e) {
                            i(new Headers(e));
                        });
                    var o = ze(
                            t ? t.identifierPrefix : void 0,
                            t ? t.unstable_externalRuntimeSrc : void 0,
                            t ? t.bootstrapScriptContent : void 0,
                            t ? t.bootstrapScripts : void 0,
                            t ? t.bootstrapModules : void 0,
                        ),
                        s = ra(
                            e,
                            o,
                            Re(
                                o,
                                void 0,
                                t ? t.unstable_externalRuntimeSrc : void 0,
                                t ? t.importMap : void 0,
                                a,
                                t ? t.maxHeadersLength : void 0,
                            ),
                            He(t ? t.namespaceURI : void 0),
                            t ? t.progressiveChunkSize : void 0,
                            t ? t.onError : void 0,
                            t ? t.onBrowserBailout : void 0,
                            function () {
                                var e = new ReadableStream(
                                    {
                                        type: `bytes`,
                                        pull: function (e) {
                                            oo(s, e);
                                        },
                                        cancel: function (e) {
                                            ((s.destination = null), uo(s, e));
                                        },
                                    },
                                    { highWaterMark: 0 },
                                );
                                ((e = { postponed: po(s), prelude: e }), n(e));
                            },
                            void 0,
                            void 0,
                            r,
                        );
                    (t && t.signal && lo(s, t.signal), io(s));
                });
            }),
            (e.renderToReadableStream = function (e, t) {
                return new Promise(function (n, r) {
                    var i,
                        a,
                        o = new Promise(function (e, t) {
                            ((a = e), (i = t));
                        }),
                        s = t ? t.onHeaders : void 0,
                        c;
                    s &&
                        (c = function (e) {
                            s(new Headers(e));
                        });
                    var l = ze(
                            t ? t.identifierPrefix : void 0,
                            t ? t.unstable_externalRuntimeSrc : void 0,
                            t ? t.bootstrapScriptContent : void 0,
                            t ? t.bootstrapScripts : void 0,
                            t ? t.bootstrapModules : void 0,
                        ),
                        u = na(
                            e,
                            l,
                            Re(
                                l,
                                t ? t.nonce : void 0,
                                t ? t.unstable_externalRuntimeSrc : void 0,
                                t ? t.importMap : void 0,
                                c,
                                t ? t.maxHeadersLength : void 0,
                            ),
                            He(t ? t.namespaceURI : void 0),
                            t ? t.progressiveChunkSize : void 0,
                            t ? t.onError : void 0,
                            t ? t.onBrowserBailout : void 0,
                            a,
                            function () {
                                var e = new ReadableStream(
                                    {
                                        type: `bytes`,
                                        pull: function (e) {
                                            oo(u, e);
                                        },
                                        cancel: function (e) {
                                            ((u.destination = null), uo(u, e));
                                        },
                                    },
                                    { highWaterMark: 0 },
                                );
                                ((e.allReady = o), n(e));
                            },
                            function (e) {
                                (o.catch(function () {}), r(e));
                            },
                            i,
                            t ? t.formState : void 0,
                        );
                    (t && t.signal && lo(u, t.signal), io(u));
                });
            }),
            (e.resume = function (e, t, n) {
                return new Promise(function (r, i) {
                    var a,
                        o,
                        s = new Promise(function (e, t) {
                            ((o = e), (a = t));
                        }),
                        c = ia(
                            e,
                            t,
                            Re(t.resumableState, n ? n.nonce : void 0, void 0, void 0, void 0, void 0),
                            n ? n.onError : void 0,
                            n ? n.onBrowserBailout : void 0,
                            o,
                            function () {
                                var e = new ReadableStream(
                                    {
                                        type: `bytes`,
                                        pull: function (e) {
                                            oo(c, e);
                                        },
                                        cancel: function (e) {
                                            ((c.destination = null), uo(c, e));
                                        },
                                    },
                                    { highWaterMark: 0 },
                                );
                                ((e.allReady = s), r(e));
                            },
                            function (e) {
                                (s.catch(function () {}), i(e));
                            },
                            a,
                        );
                    (n && n.signal && lo(c, n.signal), io(c));
                });
            }),
            (e.resumeAndPrerender = function (e, t, n) {
                return new Promise(function (r, i) {
                    var a = aa(
                        e,
                        t,
                        Re(t.resumableState, void 0, void 0, void 0, void 0, void 0),
                        n ? n.onError : void 0,
                        n ? n.onBrowserBailout : void 0,
                        function () {
                            var e = new ReadableStream(
                                {
                                    type: `bytes`,
                                    pull: function (e) {
                                        oo(a, e);
                                    },
                                    cancel: function (e) {
                                        ((a.destination = null), uo(a, e));
                                    },
                                },
                                { highWaterMark: 0 },
                            );
                            ((e = { postponed: po(a), prelude: e }), r(e));
                        },
                        void 0,
                        void 0,
                        i,
                    );
                    (n && n.signal && lo(a, n.signal), io(a));
                });
            }),
            (e.version = `19.3.0`));
    }),
    o = e((e) => {
        var t = i(),
            n = a();
        ((e.version = t.version),
            (e.renderToString = t.renderToString),
            (e.renderToStaticMarkup = t.renderToStaticMarkup),
            (e.renderToReadableStream = n.renderToReadableStream),
            (e.resume = n.resume));
    }),
    s = (e) => String(e);
s.open = s.close = ``;
var c = () => s,
    l = `\x1B[39m`,
    u = `\x1B[49m`,
    d = (e, t, n, r, i) => {
        let a = ``,
            o = 0;
        do ((a += e.substring(o, r) + n), (o = r + i), (r = e.indexOf(t, o)));
        while (~r);
        return a + e.substring(o);
    },
    f = (e, t, n = e, r = e.length) => {
        let i = t.length,
            a = (a) => {
                let o = a + ``,
                    s = o.indexOf(t, r);
                return ~s ? e + d(o, t, n, s, i) + t : e + o + t;
            };
        return ((a.open = e), (a.close = t), a);
    },
    p = (e, t) => f(e, t, e, 5),
    m = (e) => {
        let t = e.charCodeAt(0) === 35 ? e.slice(1) : e,
            n = parseInt(t, 16) || 0;
        return t.length < 6
            ? `${((n >> 8) & 15) * 17};${((n >> 4) & 15) * 17};${(n & 15) * 17}`
            : `${(n >> 16) & 255};${(n >> 8) & 255};${n & 255}`;
    };
function h(e) {
    let t = e ? f : c;
    return {
        isColorSupported: e,
        reset: t(`\x1B[0m`, `\x1B[0m`),
        bold: t(`\x1B[1m`, `\x1B[22m`, `\x1B[22m\x1B[1m`),
        dim: t(`\x1B[2m`, `\x1B[22m`, `\x1B[22m\x1B[2m`),
        italic: t(`\x1B[3m`, `\x1B[23m`),
        underline: t(`\x1B[4m`, `\x1B[24m`),
        inverse: t(`\x1B[7m`, `\x1B[27m`),
        hidden: t(`\x1B[8m`, `\x1B[28m`),
        strikethrough: t(`\x1B[9m`, `\x1B[29m`),
        black: t(`\x1B[30m`, l),
        red: t(`\x1B[31m`, l),
        green: t(`\x1B[32m`, l),
        yellow: t(`\x1B[33m`, l),
        blue: t(`\x1B[34m`, l),
        magenta: t(`\x1B[35m`, l),
        cyan: t(`\x1B[36m`, l),
        white: t(`\x1B[37m`, l),
        gray: t(`\x1B[90m`, l),
        bgBlack: t(`\x1B[40m`, u),
        bgRed: t(`\x1B[41m`, u),
        bgGreen: t(`\x1B[42m`, u),
        bgYellow: t(`\x1B[43m`, u),
        bgBlue: t(`\x1B[44m`, u),
        bgMagenta: t(`\x1B[45m`, u),
        bgCyan: t(`\x1B[46m`, u),
        bgWhite: t(`\x1B[47m`, u),
        blackBright: t(`\x1B[90m`, l),
        redBright: t(`\x1B[91m`, l),
        greenBright: t(`\x1B[92m`, l),
        yellowBright: t(`\x1B[93m`, l),
        blueBright: t(`\x1B[94m`, l),
        magentaBright: t(`\x1B[95m`, l),
        cyanBright: t(`\x1B[96m`, l),
        whiteBright: t(`\x1B[97m`, l),
        bgBlackBright: t(`\x1B[100m`, u),
        bgRedBright: t(`\x1B[101m`, u),
        bgGreenBright: t(`\x1B[102m`, u),
        bgYellowBright: t(`\x1B[103m`, u),
        bgBlueBright: t(`\x1B[104m`, u),
        bgMagentaBright: t(`\x1B[105m`, u),
        bgCyanBright: t(`\x1B[106m`, u),
        bgWhiteBright: t(`\x1B[107m`, u),
        rgb: e ? (e, t, n) => p(`\x1B[38;2;${e};${t};${n}m`, l) : c,
        bgRgb: e ? (e, t, n) => p(`\x1B[48;2;${e};${t};${n}m`, u) : c,
        hex: e ? (e) => p(`\x1B[38;2;${m(e)}m`, l) : c,
        bgHex: e ? (e) => p(`\x1B[48;2;${m(e)}m`, u) : c,
    };
}
function g() {
    let e = typeof process < `u` ? process : void 0,
        t = e?.env || {},
        n = t.FORCE_TTY !== `false`,
        r = e?.argv || [];
    return (
        (!(`NO_COLOR` in t || r.includes(`--no-color`)) &&
            (`FORCE_COLOR` in t ||
                r.includes(`--color`) ||
                e?.platform === `win32` ||
                (n && t.TERM !== `dumb`) ||
                `CI` in t)) ||
        (typeof window < `u` && !!window.chrome)
    );
}
function _({ force: e } = {}) {
    return h(e || g());
}
var v = _();
function y(e, t) {
    return (
        t.forEach(function (t) {
            t &&
                typeof t != `string` &&
                !Array.isArray(t) &&
                Object.keys(t).forEach(function (n) {
                    if (n !== 'default' && !(n in e)) {
                        var r = Object.getOwnPropertyDescriptor(t, n);
                        Object.defineProperty(
                            e,
                            n,
                            r.get
                                ? r
                                : {
                                      enumerable: !0,
                                      get: function () {
                                          return t[n];
                                      },
                                  },
                        );
                    }
                });
        }),
        Object.freeze(e)
    );
}
function b(e, t) {
    let n = Object.keys(e),
        r = t === null ? n : n.sort(t);
    if (Object.getOwnPropertySymbols)
        for (let t of Object.getOwnPropertySymbols(e)) Object.getOwnPropertyDescriptor(e, t).enumerable && r.push(t);
    return r;
}
function x(e, t, n, r, i, a, o = `: `, s) {
    let c = ``,
        l = 0,
        u = e.next();
    if (!u.done) {
        c += t.spacingOuter;
        let d = n + t.indent;
        for (; !u.done;) {
            if (((c += d), l++ === t.maxWidth)) {
                c += typeof s == `number` ? `…(${s - l + 1})` : `…`;
                break;
            }
            let n = a(u.value[0], t, d, r, i),
                f = a(u.value[1], t, d, r, i);
            ((c += n + o + f), (u = e.next()), u.done ? t.min || (c += `,`) : (c += `,${t.spacingInner}`));
        }
        c += t.spacingOuter + n;
    }
    return c;
}
function S(e, t, n, r, i, a, o) {
    let s = ``,
        c = 0,
        l = e.next();
    if (!l.done) {
        s += t.spacingOuter;
        let u = n + t.indent;
        for (; !l.done;) {
            if (((s += u), c++ === t.maxWidth)) {
                s += typeof o == `number` ? `…(${o - c + 1})` : `…`;
                break;
            }
            ((s += a(l.value, t, u, r, i)), (l = e.next()), l.done ? t.min || (s += `,`) : (s += `,${t.spacingInner}`));
        }
        s += t.spacingOuter + n;
    }
    return s;
}
function C(e, t, n, r, i, a) {
    let o = ``;
    e = e instanceof ArrayBuffer ? new DataView(e) : e;
    let s = (e) => e instanceof DataView,
        c = s(e) ? e.byteLength : e.length;
    if (c > 0) {
        o += t.spacingOuter;
        let l = n + t.indent;
        for (let n = 0; n < c; n++) {
            if (((o += l), n === t.maxWidth)) {
                o += `…(${c - n})`;
                break;
            }
            ((s(e) || n in e) && (o += a(s(e) ? e.getInt8(n) : e[n], t, l, r, i)),
                n < c - 1 ? (o += `,${t.spacingInner}`) : t.min || (o += `,`));
        }
        o += t.spacingOuter + n;
    }
    return o;
}
function w(e, t, n, r, i, a, o = t.compareKeys) {
    let s = ``,
        c = b(e, o);
    if (c.length > 0) {
        s += t.spacingOuter;
        let o = n + t.indent;
        for (let n = 0; n < c.length; n++) {
            if (((s += o), n === t.maxWidth)) {
                s += `…(${c.length - n})`;
                break;
            }
            let l = c[n],
                u = !t.quoteKeys && ee(l) ? l : a(l, t, o, r, i),
                d = a(e[l], t, o, r, i);
            ((s += `${u}: ${d}`), n < c.length - 1 ? (s += `,${t.spacingInner}`) : t.min || (s += `,`));
        }
        s += t.spacingOuter + n;
    }
    return s;
}
var T = /^[a-z_]\w*$/i;
function ee(e) {
    return typeof e == `string` && e !== `__proto__` && T.test(e);
}
var te = typeof Symbol == `function` && Symbol.for ? Symbol.for(`jest.asymmetricMatcher`) : 1267621,
    ne = ` `,
    E = {
        serialize: (e, t, n, r, i, a) => {
            let o = e.toString();
            if (o === `ArrayContaining` || o === `ArrayNotContaining`)
                return ++r > t.maxDepth ? `[${o}]` : `${o + ne}[${C(e.sample, t, n, r, i, a)}]`;
            if (o === `ObjectContaining` || o === `ObjectNotContaining`)
                return ++r > t.maxDepth ? `[${o}]` : `${o + ne}{${w(e.sample, t, n, r, i, a)}}`;
            if (
                o === `StringMatching` ||
                o === `StringNotMatching` ||
                o === `StringContaining` ||
                o === `StringNotContaining`
            )
                return o + ne + a(e.sample, t, n, r, i);
            if (typeof e.toAsymmetricMatcher != `function`)
                throw TypeError(`Asymmetric matcher ${e.constructor.name} does not implement toAsymmetricMatcher()`);
            return e.toAsymmetricMatcher().replaceAll(
                `
`,
                `\n${n}`,
            );
        },
        test: (e) => e && e.$$typeof === te,
    },
    D = ` `,
    O = new Set([`DOMStringMap`, `NamedNodeMap`]),
    re = /^(?:HTML\w*Collection|NodeList)$/;
function k(e) {
    return O.has(e) || re.test(e);
}
var ie = (e) => e && e.constructor && !!e.constructor.name && k(e.constructor.name);
function ae(e) {
    return e.constructor.name === `NamedNodeMap`;
}
var A = {
    serialize: (e, t, n, r, i, a) => {
        let o = e.constructor.name;
        return ++r > t.maxDepth
            ? `[${o}]`
            : (t.min ? `` : o + D) +
                  (O.has(o)
                      ? `{${w(ae(e) ? [...e].reduce((e, t) => ((e[t.name] = t.value), e), {}) : { ...e }, t, n, r, i, a)}}`
                      : `[${C([...e], t, n, r, i, a)}]`);
    },
    test: ie,
};
function j(e) {
    return e.replaceAll(`<`, `&lt;`).replaceAll(`>`, `&gt;`);
}
function M(e, t, n, r, i, a, o) {
    let s = r + n.indent,
        c = n.colors;
    return e
        .map((e) => {
            let l = t[e];
            if (typeof l == `string` && l[0] === `_` && l.startsWith(`__vitest_`) && /__vitest_\d+__/.test(l))
                return ``;
            let u = o(l, n, s, i, a);
            return (
                typeof l != `string` &&
                    (u.includes(`
`) && (u = n.spacingOuter + s + u + n.spacingOuter + r),
                    (u = `{${u}}`)),
                `${n.spacingInner + r + c.prop.open + e + c.prop.close}=${c.value.open}${u}${c.value.close}`
            );
        })
        .join(``);
}
function oe(e, t, n, r, i, a) {
    return e.map((e) => t.spacingOuter + n + (typeof e == `string` ? N(e, t) : a(e, t, n, r, i))).join(``);
}
function se(e, t, n, r, i, a) {
    return t.printShadowRoot === !1
        ? ``
        : [`${t.spacingOuter + n}#shadow-root`, oe(e, t, n + t.indent, r, i, a)].join(``);
}
function N(e, t) {
    let n = t.colors.content;
    return n.open + j(e) + n.close;
}
function P(e, t) {
    let n = t.colors.comment;
    return `${n.open}<!--${j(e)}-->${n.close}`;
}
function F(e, t, n, r, i) {
    let a = r.colors.tag;
    return `${a.open}<${e}${t && a.close + t + r.spacingOuter + i + a.open}${n ? `>${a.close}${n}${r.spacingOuter}${i}${a.open}</${e}` : `${t && !r.min ? `` : ` `}/`}>${a.close}`;
}
function ce(e, t) {
    let n = t.colors.tag;
    return `${n.open}<${e}${n.close} …${n.open} />${n.close}`;
}
var le = 1,
    I = 3,
    ue = 8,
    de = 11,
    fe = /^(?:(?:HTML|SVG)\w*)?Element$/;
function pe(e) {
    try {
        return typeof e.hasAttribute == `function` && e.hasAttribute(`is`);
    } catch {
        return !1;
    }
}
function me(e) {
    let t = e.constructor.name,
        { nodeType: n, tagName: r } = e,
        i = (typeof r == `string` && r.includes(`-`)) || pe(e);
    return (
        (n === le && (fe.test(t) || i)) ||
        (n === I && t === `Text`) ||
        (n === ue && t === `Comment`) ||
        (n === de && t === `DocumentFragment`)
    );
}
var he = (e) => e?.constructor?.name && me(e);
function ge(e) {
    return e.nodeType === I;
}
function L(e) {
    return e.nodeType === ue;
}
function _e(e) {
    return e.nodeType === de;
}
function ve(e, t) {
    let n = e.filter((e) => e.nodeType !== I || (e.data || ``).trim().length > 0);
    return (t && (n = n.filter(t)), n);
}
function ye(e, t, n, r, i, a, o) {
    if (ge(e)) return N(e.data, t);
    if (L(e)) return P(e.data, t);
    let s = _e(e) ? `DocumentFragment` : e.tagName.toLowerCase();
    if (++r > t.maxDepth) return ce(s, t);
    let c = Array.prototype.slice.call(e.childNodes || e.children),
        l = _e(e) || !e.shadowRoot ? [] : Array.prototype.slice.call(e.shadowRoot.children),
        u = o ? ve(c, o) : c,
        d = o ? ve(l, o) : l;
    return F(
        s,
        M(
            _e(e) ? [] : Array.from(e.attributes, (e) => e.name).sort(),
            _e(e) ? {} : [...e.attributes].reduce((e, t) => ((e[t.name] = t.value), e), {}),
            t,
            n + t.indent,
            r,
            i,
            a,
        ),
        (d.length > 0 ? se(d, t, n + t.indent, r, i, a) : ``) + oe(u, t, n + t.indent, r, i, a),
        t,
        n,
    );
}
var be = (e, t, n, r, i, a) => ye(e, t, n, r, i, a);
function xe(e) {
    return { test: he, serialize: (t, n, r, i, a, o) => ye(t, n, r, i, a, o, e) };
}
var Se = { serialize: be, test: he },
    Ce = `@@__IMMUTABLE_ITERABLE__@@`,
    R = `@@__IMMUTABLE_LIST__@@`,
    we = `@@__IMMUTABLE_KEYED__@@`,
    Te = `@@__IMMUTABLE_MAP__@@`,
    Ee = `@@__IMMUTABLE_ORDERED__@@`,
    De = `@@__IMMUTABLE_RECORD__@@`,
    Oe = `@@__IMMUTABLE_SEQ__@@`,
    z = `@@__IMMUTABLE_SET__@@`,
    ke = `@@__IMMUTABLE_STACK__@@`,
    Ae = (e) => `Immutable.${e}`,
    je = (e) => `[${e}]`,
    Me = ` `,
    Ne = `…`;
function Pe(e, t, n, r, i, a, o) {
    return ++r > t.maxDepth ? je(Ae(o)) : `${Ae(o) + Me}{${x(e.entries(), t, n, r, i, a)}}`;
}
function Fe(e) {
    let t = 0;
    return {
        next() {
            if (t < e._keys.length) {
                let n = e._keys[t++];
                return { done: !1, value: [n, e.get(n)] };
            }
            return { done: !0, value: void 0 };
        },
    };
}
function Ie(e, t, n, r, i, a) {
    let o = Ae(e._name || `Record`);
    return ++r > t.maxDepth ? je(o) : `${o + Me}{${x(Fe(e), t, n, r, i, a)}}`;
}
function Le(e, t, n, r, i, a) {
    let o = Ae(`Seq`);
    return ++r > t.maxDepth
        ? je(o)
        : e[we]
          ? `${o + Me}{${e._iter || e._object ? x(e.entries(), t, n, r, i, a) : Ne}}`
          : `${o + Me}[${e._iter || e._array || e._collection || e._iterable ? S(e.values(), t, n, r, i, a) : Ne}]`;
}
function Re(e, t, n, r, i, a, o) {
    return ++r > t.maxDepth ? je(Ae(o)) : `${Ae(o) + Me}[${S(e.values(), t, n, r, i, a)}]`;
}
var ze = {
        serialize: (e, t, n, r, i, a) =>
            e[Te]
                ? Pe(e, t, n, r, i, a, e[Ee] ? `OrderedMap` : `Map`)
                : e[R]
                  ? Re(e, t, n, r, i, a, `List`)
                  : e[z]
                    ? Re(e, t, n, r, i, a, e[Ee] ? `OrderedSet` : `Set`)
                    : e[ke]
                      ? Re(e, t, n, r, i, a, `Stack`)
                      : e[Oe]
                        ? Le(e, t, n, r, i, a)
                        : Ie(e, t, n, r, i, a),
        test: (e) => e && (e[Ce] === !0 || e[De] === !0),
    },
    Be =
        typeof globalThis < `u`
            ? globalThis
            : typeof window < `u`
              ? window
              : typeof global < `u`
                ? global
                : typeof self < `u`
                  ? self
                  : {};
function Ve(e) {
    return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, `default`) ? e.default : e;
}
var He = { exports: {} },
    Ue = {},
    We;
function Ge() {
    if (We) return Ue;
    We = 1;
    var e = Symbol.for(`react.transitional.element`),
        t = Symbol.for(`react.portal`),
        n = Symbol.for(`react.fragment`),
        r = Symbol.for(`react.strict_mode`),
        i = Symbol.for(`react.profiler`),
        a = Symbol.for(`react.consumer`),
        o = Symbol.for(`react.context`),
        s = Symbol.for(`react.forward_ref`),
        c = Symbol.for(`react.suspense`),
        l = Symbol.for(`react.suspense_list`),
        u = Symbol.for(`react.memo`),
        d = Symbol.for(`react.lazy`),
        f = Symbol.for(`react.view_transition`),
        p = Symbol.for(`react.client.reference`);
    function m(p) {
        if (typeof p == `object` && p) {
            var m = p.$$typeof;
            switch (m) {
                case e:
                    switch (((p = p.type), p)) {
                        case n:
                        case i:
                        case r:
                        case c:
                        case l:
                        case f:
                            return p;
                        default:
                            switch (((p &&= p.$$typeof), p)) {
                                case o:
                                case s:
                                case d:
                                case u:
                                    return p;
                                case a:
                                    return p;
                                default:
                                    return m;
                            }
                    }
                case t:
                    return m;
            }
        }
    }
    return (
        (Ue.ContextConsumer = a),
        (Ue.ContextProvider = o),
        (Ue.Element = e),
        (Ue.ForwardRef = s),
        (Ue.Fragment = n),
        (Ue.Lazy = d),
        (Ue.Memo = u),
        (Ue.Portal = t),
        (Ue.Profiler = i),
        (Ue.StrictMode = r),
        (Ue.Suspense = c),
        (Ue.SuspenseList = l),
        (Ue.isContextConsumer = function (e) {
            return m(e) === a;
        }),
        (Ue.isContextProvider = function (e) {
            return m(e) === o;
        }),
        (Ue.isElement = function (t) {
            return typeof t == `object` && !!t && t.$$typeof === e;
        }),
        (Ue.isForwardRef = function (e) {
            return m(e) === s;
        }),
        (Ue.isFragment = function (e) {
            return m(e) === n;
        }),
        (Ue.isLazy = function (e) {
            return m(e) === d;
        }),
        (Ue.isMemo = function (e) {
            return m(e) === u;
        }),
        (Ue.isPortal = function (e) {
            return m(e) === t;
        }),
        (Ue.isProfiler = function (e) {
            return m(e) === i;
        }),
        (Ue.isStrictMode = function (e) {
            return m(e) === r;
        }),
        (Ue.isSuspense = function (e) {
            return m(e) === c;
        }),
        (Ue.isSuspenseList = function (e) {
            return m(e) === l;
        }),
        (Ue.isValidElementType = function (e) {
            return !!(
                typeof e == `string` ||
                typeof e == `function` ||
                e === n ||
                e === i ||
                e === r ||
                e === c ||
                e === l ||
                e === f ||
                (typeof e == `object` &&
                    e &&
                    (e.$$typeof === d ||
                        e.$$typeof === u ||
                        e.$$typeof === o ||
                        e.$$typeof === a ||
                        e.$$typeof === s ||
                        e.$$typeof === p ||
                        e.getModuleId !== void 0))
            );
        }),
        (Ue.typeOf = m),
        Ue
    );
}
var Ke;
function qe() {
    return (Ke || ((Ke = 1), (He.exports = Ge())), He.exports);
}
var Je = qe(),
    Ye = y({ __proto__: null, default: Ve(Je) }, [Je]),
    Xe = { exports: {} },
    B = {},
    Ze;
function Qe() {
    if (Ze) return B;
    Ze = 1;
    var e = Symbol.for(`react.element`),
        t = Symbol.for(`react.portal`),
        n = Symbol.for(`react.fragment`),
        r = Symbol.for(`react.strict_mode`),
        i = Symbol.for(`react.profiler`),
        a = Symbol.for(`react.provider`),
        o = Symbol.for(`react.context`),
        s = Symbol.for(`react.server_context`),
        c = Symbol.for(`react.forward_ref`),
        l = Symbol.for(`react.suspense`),
        u = Symbol.for(`react.suspense_list`),
        d = Symbol.for(`react.memo`),
        f = Symbol.for(`react.lazy`),
        p = Symbol.for(`react.offscreen`),
        m = Symbol.for(`react.module.reference`);
    function h(p) {
        if (typeof p == `object` && p) {
            var m = p.$$typeof;
            switch (m) {
                case e:
                    switch (((p = p.type), p)) {
                        case n:
                        case i:
                        case r:
                        case l:
                        case u:
                            return p;
                        default:
                            switch (((p &&= p.$$typeof), p)) {
                                case s:
                                case o:
                                case c:
                                case f:
                                case d:
                                case a:
                                    return p;
                                default:
                                    return m;
                            }
                    }
                case t:
                    return m;
            }
        }
    }
    return (
        (B.ContextConsumer = o),
        (B.ContextProvider = a),
        (B.Element = e),
        (B.ForwardRef = c),
        (B.Fragment = n),
        (B.Lazy = f),
        (B.Memo = d),
        (B.Portal = t),
        (B.Profiler = i),
        (B.StrictMode = r),
        (B.Suspense = l),
        (B.SuspenseList = u),
        (B.isAsyncMode = function () {
            return !1;
        }),
        (B.isConcurrentMode = function () {
            return !1;
        }),
        (B.isContextConsumer = function (e) {
            return h(e) === o;
        }),
        (B.isContextProvider = function (e) {
            return h(e) === a;
        }),
        (B.isElement = function (t) {
            return typeof t == `object` && !!t && t.$$typeof === e;
        }),
        (B.isForwardRef = function (e) {
            return h(e) === c;
        }),
        (B.isFragment = function (e) {
            return h(e) === n;
        }),
        (B.isLazy = function (e) {
            return h(e) === f;
        }),
        (B.isMemo = function (e) {
            return h(e) === d;
        }),
        (B.isPortal = function (e) {
            return h(e) === t;
        }),
        (B.isProfiler = function (e) {
            return h(e) === i;
        }),
        (B.isStrictMode = function (e) {
            return h(e) === r;
        }),
        (B.isSuspense = function (e) {
            return h(e) === l;
        }),
        (B.isSuspenseList = function (e) {
            return h(e) === u;
        }),
        (B.isValidElementType = function (e) {
            return !!(
                typeof e == `string` ||
                typeof e == `function` ||
                e === n ||
                e === i ||
                e === r ||
                e === l ||
                e === u ||
                e === p ||
                (typeof e == `object` &&
                    e &&
                    (e.$$typeof === f ||
                        e.$$typeof === d ||
                        e.$$typeof === a ||
                        e.$$typeof === o ||
                        e.$$typeof === c ||
                        e.$$typeof === m ||
                        e.getModuleId !== void 0))
            );
        }),
        (B.typeOf = h),
        B
    );
}
var $e;
function V() {
    return ($e || (($e = 1), (Xe.exports = Qe())), Xe.exports);
}
var et = V(),
    tt = y({ __proto__: null, default: Ve(et) }, [et]),
    H = Object.fromEntries(
        [
            `isAsyncMode`,
            `isConcurrentMode`,
            `isContextConsumer`,
            `isContextProvider`,
            `isElement`,
            `isForwardRef`,
            `isFragment`,
            `isLazy`,
            `isMemo`,
            `isPortal`,
            `isProfiler`,
            `isStrictMode`,
            `isSuspense`,
            `isSuspenseList`,
            `isValidElementType`,
        ].map((e) => [e, (t) => tt[e](t) || Ye[e](t)]),
    );
function nt(e, t = []) {
    if (Array.isArray(e)) for (let n of e) nt(n, t);
    else e != null && e !== !1 && e !== `` && t.push(e);
    return t;
}
function rt(e) {
    let t = e.type;
    if (typeof t == `string`) return t;
    if (typeof t == `function`) return t.displayName || t.name || `Unknown`;
    if (H.isFragment(e)) return `React.Fragment`;
    if (H.isSuspense(e)) return `React.Suspense`;
    if (typeof t == `object` && t) {
        if (H.isContextProvider(e)) return `Context.Provider`;
        if (H.isContextConsumer(e)) return `Context.Consumer`;
        if (H.isForwardRef(e)) {
            if (t.displayName) return t.displayName;
            let e = t.render.displayName || t.render.name || ``;
            return e === `` ? `ForwardRef` : `ForwardRef(${e})`;
        }
        if (H.isMemo(e)) {
            let e = t.displayName || t.type.displayName || t.type.name || ``;
            return e === `` ? `Memo` : `Memo(${e})`;
        }
    }
    return `UNDEFINED`;
}
function U(e) {
    let { props: t } = e;
    return Object.keys(t)
        .filter((e) => e !== `children` && t[e] !== void 0)
        .sort();
}
var it = {
        serialize: (e, t, n, r, i, a) =>
            ++r > t.maxDepth
                ? ce(rt(e), t)
                : F(
                      rt(e),
                      M(U(e), e.props, t, n + t.indent, r, i, a),
                      oe(nt(e.props.children), t, n + t.indent, r, i, a),
                      t,
                      n,
                  ),
        test: (e) => e != null && H.isElement(e),
    },
    at = typeof Symbol == `function` && Symbol.for ? Symbol.for(`react.test.json`) : 245830487;
function ot(e) {
    let { props: t } = e;
    return t
        ? Object.keys(t)
              .filter((e) => t[e] !== void 0)
              .sort()
        : [];
}
var st = {
        serialize: (e, t, n, r, i, a) =>
            ++r > t.maxDepth
                ? ce(e.type, t)
                : F(
                      e.type,
                      e.props ? M(ot(e), e.props, t, n + t.indent, r, i, a) : ``,
                      e.children ? oe(e.children, t, n + t.indent, r, i, a) : ``,
                      t,
                      n,
                  ),
        test: (e) => e && e.$$typeof === at,
    },
    ct = Object.prototype.toString,
    lt = Date.prototype.toISOString,
    W = Error.prototype.toString,
    G = RegExp.prototype.toString;
function ut(e) {
    return (typeof e.constructor == `function` && e.constructor.name) || `Object`;
}
function dt(e) {
    return typeof window < `u` && e === window;
}
var ft = /^Symbol\((.*)\)(.*)$/,
    pt = /\n/g,
    mt = class extends Error {
        constructor(e, t) {
            (super(e), (this.stack = t), (this.name = this.constructor.name));
        }
    };
function ht(e) {
    return (
        e === `[object Array]` ||
        e === `[object ArrayBuffer]` ||
        e === `[object DataView]` ||
        e === `[object Float32Array]` ||
        e === `[object Float64Array]` ||
        e === `[object Int8Array]` ||
        e === `[object Int16Array]` ||
        e === `[object Int32Array]` ||
        e === `[object Uint8Array]` ||
        e === `[object Uint8ClampedArray]` ||
        e === `[object Uint16Array]` ||
        e === `[object Uint32Array]`
    );
}
function gt(e) {
    return Object.is(e, -0) ? `-0` : String(e);
}
function _t(e) {
    return String(`${e}n`);
}
function vt(e, t) {
    return t ? `[Function ${e.name || `anonymous`}]` : `[Function]`;
}
function yt(e) {
    return Symbol.prototype.toString.call(e).replace(ft, `Symbol($1)`);
}
function bt(e) {
    return `[${W.call(e)}]`;
}
function xt(e, t, n, r, i) {
    if (e === !0 || e === !1) return `${e}`;
    if (e === void 0) return `undefined`;
    if (e === null) return `null`;
    let a = typeof e;
    if (a === `number`) return gt(e);
    if (a === `bigint`) return _t(e);
    if (a === `string`) {
        let t = i ? `'` : `"`;
        if (r) {
            let n = i ? /['\\]/g : /["\\]/g;
            return `${t}${e.replaceAll(n, `\\$&`)}${t}`;
        }
        return `${t}${e}${t}`;
    }
    if (a === `function`) return vt(e, t);
    if (a === `symbol`) return yt(e);
    let o = ct.call(e);
    return o === `[object WeakMap]`
        ? `WeakMap {}`
        : o === `[object WeakSet]`
          ? `WeakSet {}`
          : o === `[object Function]` || o === `[object GeneratorFunction]`
            ? vt(e, t)
            : o === `[object Symbol]`
              ? yt(e)
              : o === `[object Date]`
                ? Number.isNaN(+e)
                    ? `Date { NaN }`
                    : lt.call(e)
                : o === `[object Error]`
                  ? bt(e)
                  : o === `[object RegExp]`
                    ? n
                        ? G.call(e).replaceAll(/[$()*+.?[\\\]^{|}]/g, `\\$&`)
                        : G.call(e)
                    : e instanceof Error
                      ? bt(e)
                      : null;
}
function St(e, t, n, r, i, a) {
    if (i.includes(e)) return `[Circular]`;
    ((i = [...i]), i.push(e));
    let o = ++r > t.maxDepth,
        s = t.min;
    if (t.callToJSON && !o && e.toJSON && typeof e.toJSON == `function` && !a) return Dt(e.toJSON(), t, n, r, i, !0);
    let c = ct.call(e);
    return c === `[object Arguments]`
        ? o
            ? `[Arguments]`
            : `${s ? `` : `Arguments `}[${C(e, t, n, r, i, Dt)}]`
        : ht(c)
          ? o
              ? `[${e.constructor.name}]`
              : `${!t.printBasicPrototype && e.constructor.name === `Array` ? `` : `${e.constructor.name} `}[${C(e, t, n, r, i, Dt)}]`
          : c === `[object Map]`
            ? o
                ? `[Map]`
                : `Map {${x(e.entries(), t, n, r, i, Dt, ` => `, e.size)}}`
            : c === `[object Set]`
              ? o
                  ? `[Set]`
                  : `Set {${S(e.values(), t, n, r, i, Dt, e.size)}}`
              : o || dt(e)
                ? `[${ut(e)}]`
                : `${!t.printBasicPrototype && ut(e) === `Object` ? `` : `${ut(e)} `}{${w(e, t, n, r, i, Dt)}}`;
}
var Ct = {
    test: (e) => e && e instanceof Error,
    serialize(e, t, n, r, i, a) {
        if (i.includes(e)) return `[Circular]`;
        i = [...i, e];
        let o = ++r > t.maxDepth,
            { message: s, cause: c, ...l } = e,
            u = {
                message: s,
                ...(c === void 0 ? {} : { cause: c }),
                ...(e instanceof AggregateError ? { errors: e.errors } : {}),
                ...l,
            },
            d = e.name === `Error` ? ut(e) : e.name;
        return o ? `[${d}]` : `${d} {${w(u, t, n, r, i, a, null)}}`;
    },
};
function wt(e) {
    return e.serialize != null;
}
function Tt(e, t, n, r, i, a) {
    let o;
    try {
        o = wt(e)
            ? e.serialize(t, n, r, i, a, Dt)
            : e.print(
                  t,
                  (e) => Dt(e, n, r, i, a),
                  (e) => {
                      let t = r + n.indent;
                      return t + e.replaceAll(pt, `\n${t}`);
                  },
                  { edgeSpacing: n.spacingOuter, min: n.min, spacing: n.spacingInner },
                  n.colors,
              );
    } catch (e) {
        throw new mt(e.message, e.stack);
    }
    if (typeof o != `string`)
        throw TypeError(`pretty-format: Plugin must return type "string" but instead returned "${typeof o}".`);
    return o;
}
function Et(e, t) {
    for (let n of e)
        try {
            if (n.test(t)) return n;
        } catch (e) {
            throw new mt(e.message, e.stack);
        }
    return null;
}
function Dt(e, t, n, r, i, a) {
    let o,
        s = Et(t.plugins, e);
    if (s !== null) o = Tt(s, e, t, n, r, i);
    else {
        let s = xt(e, t.printFunctionName, t.escapeRegex, t.escapeString, t.singleQuote);
        o = s === null ? St(e, t, n, r, i, a) : s;
    }
    return (
        (t._outputLengthPerDepth[r] ??= 0),
        (t._outputLengthPerDepth[r] += o.length),
        t._outputLengthPerDepth[r] > t.maxOutputLength && (t.maxDepth = 0),
        o
    );
}
var Ot = { comment: `gray`, content: `reset`, prop: `yellow`, tag: `cyan`, value: `green` },
    kt = Object.keys(Ot),
    At = {
        callToJSON: !0,
        compareKeys: void 0,
        escapeRegex: !1,
        escapeString: !0,
        highlight: !1,
        indent: 2,
        maxDepth: 1 / 0,
        maxOutputLength: 1e6,
        maxWidth: 1 / 0,
        min: !1,
        plugins: [],
        printBasicPrototype: !0,
        printFunctionName: !0,
        printShadowRoot: !0,
        theme: Ot,
        singleQuote: !1,
        quoteKeys: !0,
        spacingInner: `
`,
        spacingOuter: `
`,
    };
function jt(e) {
    for (let t of Object.keys(e)) if (!Object.hasOwn(At, t)) throw Error(`pretty-format: Unknown option "${t}".`);
    if (e.min && e.indent !== void 0 && e.indent !== 0)
        throw Error(`pretty-format: Options "min" and "indent" cannot be used together.`);
}
function Mt() {
    return kt.reduce((e, t) => {
        let n = Ot[t],
            r = n && v[n];
        if (r && typeof r.close == `string` && typeof r.open == `string`) e[t] = r;
        else
            throw Error(
                `pretty-format: Option "theme" has a key "${t}" whose value "${n}" is undefined in ansi-styles.`,
            );
        return e;
    }, Object.create(null));
}
function Nt() {
    return kt.reduce((e, t) => ((e[t] = { close: ``, open: `` }), e), Object.create(null));
}
function Pt(e) {
    return e?.printFunctionName ?? At.printFunctionName;
}
function Ft(e) {
    return e?.escapeRegex ?? At.escapeRegex;
}
function It(e) {
    return e?.escapeString ?? At.escapeString;
}
function Lt(e) {
    return {
        callToJSON: e?.callToJSON ?? At.callToJSON,
        colors: e?.highlight ? Mt() : Nt(),
        compareKeys: typeof e?.compareKeys == `function` || e?.compareKeys === null ? e.compareKeys : At.compareKeys,
        escapeRegex: Ft(e),
        escapeString: It(e),
        indent: e?.min ? `` : Rt(e?.indent ?? At.indent),
        maxDepth: e?.maxDepth ?? At.maxDepth,
        maxWidth: e?.maxWidth ?? At.maxWidth,
        min: e?.min ?? At.min,
        plugins: e?.plugins ?? At.plugins,
        printBasicPrototype: e?.printBasicPrototype ?? !e?.min,
        printFunctionName: Pt(e),
        printShadowRoot: e?.printShadowRoot ?? !0,
        spacingInner:
            e?.spacingInner ??
            (e?.min
                ? ` `
                : `
`),
        spacingOuter:
            e?.spacingOuter ??
            (e?.min
                ? ``
                : `
`),
        singleQuote: e?.singleQuote ?? At.singleQuote,
        quoteKeys: e?.quoteKeys ?? At.quoteKeys,
        maxOutputLength: e?.maxOutputLength ?? At.maxOutputLength,
        _outputLengthPerDepth: [],
    };
}
function Rt(e) {
    return Array.from({ length: e + 1 }).join(` `);
}
function zt(e, t) {
    t && jt(t);
    let n = Lt(t),
        r = Et(n.plugins, e);
    if (r !== null) return Tt(r, e, n, ``, 0, []);
    let i = xt(e, n.printFunctionName, n.escapeRegex, n.escapeString, n.singleQuote);
    return i === null ? St(e, n, ``, 0, []) : i;
}
var Bt = {
        AsymmetricMatcher: E,
        DOMCollection: A,
        DOMElement: Se,
        Immutable: ze,
        ReactElement: it,
        ReactTestComponent: st,
        Error: Ct,
    },
    {
        AsymmetricMatcher: Vt,
        DOMCollection: Ht,
        DOMElement: Ut,
        Immutable: Wt,
        ReactElement: Gt,
        ReactTestComponent: Kt,
    } = Bt,
    qt = [Kt, Gt, Ut, Ht, Wt, Vt];
function K(e, t = 10, { maxLength: n, filterNode: r, ...i } = {}) {
    let a = n ?? 1e4,
        o,
        s = typeof r == `string` ? Jt(r) : r,
        c = s ? [Kt, Gt, xe(s), Ht, Wt, Vt] : qt;
    try {
        o = zt(e, { maxDepth: t, escapeString: !1, plugins: c, ...i });
    } catch {
        o = zt(e, { callToJSON: !1, maxDepth: t, escapeString: !1, plugins: c, ...i });
    }
    return o.length >= a && t > 1
        ? K(e, Math.floor(Math.min(t, 2 ** 53 - 1) / 2), { maxLength: n, filterNode: r, ...i })
        : o;
}
function Jt(e) {
    return (t) => {
        if (t.nodeType === 8) return !1;
        if (t.nodeType === 1 && t.matches)
            try {
                return !t.matches(e);
            } catch {
                return !0;
            }
        return !0;
    };
}
var Yt = /%[sdjifoOc%]/g;
function Xt(e, t = {}) {
    let n = (e) => Zt(e, t);
    if (typeof e[0] != `string`) {
        let t = [];
        for (let r = 0; r < e.length; r++) t.push(n(e[r]));
        return t.join(` `);
    }
    let r = e.length,
        i = 1,
        a = e[0],
        o = String(a).replace(Yt, (t) => {
            if (t === `%%`) return `%`;
            if (i >= r) return t;
            switch (t) {
                case `%s`: {
                    let t = e[i++];
                    return typeof t == `bigint`
                        ? `${t.toString()}n`
                        : typeof t == `number` && t === 0 && 1 / t < 0
                          ? `-0`
                          : typeof t == `object` && t
                            ? typeof t.toString == `function` && t.toString !== Object.prototype.toString
                                ? t.toString()
                                : n(t)
                            : String(t);
                }
                case `%d`: {
                    let t = e[i++];
                    return typeof t == `bigint`
                        ? `${t.toString()}n`
                        : typeof t == `symbol`
                          ? `NaN`
                          : Number(t).toString();
                }
                case `%i`: {
                    let t = e[i++];
                    return typeof t == `bigint` ? `${t.toString()}n` : Number.parseInt(String(t)).toString();
                }
                case `%f`:
                    return Number.parseFloat(String(e[i++])).toString();
                case `%o`:
                case `%O`:
                    return n(e[i++]);
                case `%c`:
                    return (i++, ``);
                case `%j`:
                    try {
                        return JSON.stringify(e[i++]);
                    } catch (e) {
                        let t = e.message;
                        if (
                            t.includes(`circular structure`) ||
                            t.includes(`cyclic structures`) ||
                            t.includes(`cyclic object`)
                        )
                            return `[Circular]`;
                        throw e;
                    }
                default:
                    return t;
            }
        });
    for (let t = e[i]; i < r; t = e[++i])
        o += typeof t != `object` || !t ? ` ${typeof t == `symbol` ? t.toString() : t}` : ` ${n(t)}`;
    return o;
}
function Zt(e, t) {
    let { truncate: n, multiline: r, ...i } = t ?? {},
        a = {
            singleQuote: !0,
            quoteKeys: !1,
            min: !0,
            spacingInner: ` `,
            spacingOuter: ` `,
            printBasicPrototype: !1,
            compareKeys: null,
            ...(r ? { min: !1, spacingInner: void 0, spacingOuter: void 0 } : {}),
        },
        o = n ?? 0,
        s = K(e, void 0, { ...a, ...i, maxLength: o || void 0 });
    if (o === 0 || s.length <= o) return s;
    let c = Object.prototype.toString.call(e);
    if (typeof e == `string`) {
        let e = o - 1;
        return (e > 0 && tn(s[e - 1]) && --e, `'${s.slice(1, e)}…'`);
    }
    return c === `[object Array]` || c === `[object Object]` || c === `[object Set]` || c === `[object Map]`
        ? $t(e, o, { ...a, ...i, maxDepth: 1 })
        : K(e, void 0, { ...a, ...i, maxDepth: 0 });
}
function Qt(e, t) {
    if (e.length <= t) return e;
    let n = t - 1;
    return (tn(e[n - 1]) && --n, `${e.slice(0, n)}…`);
}
function $t(e, t, n) {
    function r(t) {
        return K(e, void 0, { ...n, maxWidth: t });
    }
    return r(en(0, t, (e) => r(e).length <= t));
}
function en(e, t, n) {
    for (; e + 1 < t;) {
        let r = Math.floor((e + t) / 2);
        n(r) ? (e = r) : (t = r);
    }
    return e;
}
function tn(e) {
    return e >= `\ud800` && e <= `\udbff`;
}
RegExp(
    `\\.(${`apng.bmp.png.jpe?g.jfif.pjpeg.pjp.gif.svg.ico.webp.avif.mp4.webm.ogg.mp3.wav.flac.aac.woff2?.eot.ttf.otf.webmanifest.pdf.txt`.split(`.`).join(`|`)})$`,
);
function nn(e) {
    let { message: t = `$$stack trace error`, stackTraceLimit: n = 1 } = e || {},
        r = Error.stackTraceLimit,
        i = Error.prepareStackTrace;
    ((Error.stackTraceLimit = n), (Error.prepareStackTrace = (e) => e.stack));
    let a = Error(t).stack || ``;
    return ((Error.prepareStackTrace = i), (Error.stackTraceLimit = r), a);
}
function rn(e) {
    return e != null;
}
function q(e, t, n) {
    let r = typeof e;
    if (!n.includes(r)) throw TypeError(`${t} value must be ${n.join(` or `)}, received "${r}"`);
}
function an(e) {
    return e === null || (typeof e != `function` && typeof e != `object`);
}
function on(e) {
    let t = [],
        n = `none`;
    for (let r = 0; r < e.length; ++r)
        n === `singleline`
            ? e[r] ===
                  `
` && (n = `none`)
            : n === `multiline`
              ? e[r - 1] === `*` && e[r] === `/` && (n = `none`)
              : n === `none` &&
                (e[r] === `/` && e[r + 1] === `/`
                    ? (n = `singleline`)
                    : e[r] === `/` && e[r + 1] === `*`
                      ? ((n = `multiline`), (r += 2))
                      : t.push(e[r]));
    return t.join(``);
}
function sn(e) {
    return ((e ??= []), Array.isArray(e) ? e : [e]);
}
function cn(e) {
    return typeof e == `object` && !!e && !Array.isArray(e);
}
function ln(e) {
    return e === Object.prototype || e === Function.prototype || e === RegExp.prototype;
}
function un(e) {
    return Object.prototype.toString.apply(e).slice(8, -1);
}
function dn(e, t) {
    let n = typeof t == `function` ? t : (e) => t.add(e);
    (Object.getOwnPropertyNames(e).forEach(n), Object.getOwnPropertySymbols(e).forEach(n));
}
function fn(e) {
    let t = new Set();
    return ln(e) ? [] : (dn(e, t), Array.from(t));
}
var pn = { forceWritable: !1 };
function mn(e, t = pn) {
    return hn(e, new WeakMap(), t);
}
function hn(e, t, n = pn) {
    let r, i;
    if (t.has(e)) return t.get(e);
    if (Array.isArray(e)) {
        for (i = Array.from({ length: (r = e.length) }), t.set(e, i); r--;) i[r] = hn(e[r], t, n);
        return i;
    }
    if (Object.prototype.toString.call(e) === `[object Object]`) {
        ((i = Object.create(Object.getPrototypeOf(e))), t.set(e, i));
        let r = fn(e);
        for (let a of r) {
            let r = Object.getOwnPropertyDescriptor(e, a);
            if (!r) continue;
            let o = hn(e[a], t, n);
            n.forceWritable
                ? Object.defineProperty(i, a, { enumerable: r.enumerable, configurable: !0, writable: !0, value: o })
                : `get` in r
                  ? Object.defineProperty(i, a, {
                        ...r,
                        get() {
                            return o;
                        },
                    })
                  : Object.defineProperty(i, a, { ...r, value: o });
        }
        return i;
    }
    return e;
}
function gn() {}
function _n(e, t, n = void 0) {
    let r = t.replace(/\[(\d+)\]/g, `.$1`).split(`.`),
        i = e;
    for (let e of r) if (((i = new Object(i)[e]), i === void 0)) return n;
    return i;
}
function vn() {
    let e = null,
        t = null,
        n = new Promise((n, r) => {
            ((e = n), (t = r));
        });
    return ((n.resolve = e), (n.reject = t), n);
}
function yn(e) {
    let t = -1,
        n = null,
        r = 0,
        i = 0,
        a = null;
    for (; t <= e.length;) {
        ((a = e[t]), t++);
        let o = e[t];
        if (
            ((o === `"` || o === `'` || o === '`') && a !== `\\` && (n === o ? (n = null) : (n ||= o)),
            n || (o === `(` && r++, o === `)` && i++),
            r && i && r === i)
        )
            return t;
    }
    return null;
}
function bn(e) {
    if (!Number.isNaN(e)) return !1;
    let t = new Float64Array(1);
    return ((t[0] = e), new Uint32Array(t.buffer)[1] >>> 31 == 1);
}
function xn(e) {
    let t = e % 10,
        n = e % 100;
    return t === 1 && n !== 11 ? `${e}st` : t === 2 && n !== 12 ? `${e}nd` : t === 3 && n !== 13 ? `${e}rd` : `${e}th`;
}
function Sn(e) {
    return Array.from(new Set(e));
}
var Cn = /^[A-Za-z]:\//;
function wn(e = ``) {
    return e && e.replace(/\\/g, `/`).replace(Cn, (e) => e.toUpperCase());
}
var Tn = /^[/\\](?![/\\])|^[/\\]{2}(?!\.)|^[A-Za-z]:[/\\]/;
function En() {
    return typeof process < `u` && typeof process.cwd == `function` ? process.cwd().replace(/\\/g, `/`) : `/`;
}
var Dn = function (...e) {
    e = e.map((e) => wn(e));
    let t = ``,
        n = !1;
    for (let r = e.length - 1; r >= -1 && !n; r--) {
        let i = r >= 0 ? e[r] : En();
        i && i.length !== 0 && ((t = `${i}/${t}`), (n = kn(i)));
    }
    return ((t = On(t, !n)), n && !kn(t) ? `/${t}` : t.length > 0 ? t : `.`);
};
function On(e, t) {
    let n = ``,
        r = 0,
        i = -1,
        a = 0,
        o = null;
    for (let s = 0; s <= e.length; ++s) {
        if (s < e.length) o = e[s];
        else if (o === `/`) break;
        else o = `/`;
        if (o === `/`) {
            if (i !== s - 1 && a !== 1) {
                if (a === 2) {
                    if (n.length < 2 || r !== 2 || n[n.length - 1] !== `.` || n[n.length - 2] !== `.`) {
                        if (n.length > 2) {
                            let e = n.lastIndexOf(`/`);
                            (e === -1
                                ? ((n = ``), (r = 0))
                                : ((n = n.slice(0, e)), (r = n.length - 1 - n.lastIndexOf(`/`))),
                                (i = s),
                                (a = 0));
                            continue;
                        }
                        if (n.length > 0) {
                            ((n = ``), (r = 0), (i = s), (a = 0));
                            continue;
                        }
                    }
                    t && ((n += n.length > 0 ? `/..` : `..`), (r = 2));
                } else (n.length > 0 ? (n += `/${e.slice(i + 1, s)}`) : (n = e.slice(i + 1, s)), (r = s - i - 1));
            }
            ((i = s), (a = 0));
        } else o === `.` && a !== -1 ? ++a : (a = -1);
    }
    return n;
}
var kn = function (e) {
        return Tn.test(e);
    },
    An = {},
    jn;
function Mn() {
    if (jn) return An;
    ((jn = 1), Object.defineProperty(An, '__esModule', { value: !0 }), (An.default = d));
    let e = `diff-sequences`,
        t = (e, t, n, r, i) => {
            let a = 0;
            for (; e < t && n < r && i(e, n);) ((e += 1), (n += 1), (a += 1));
            return a;
        },
        n = (e, t, n, r, i) => {
            let a = 0;
            for (; e <= t && n <= r && i(t, r);) (--t, --r, (a += 1));
            return a;
        },
        r = (e, n, r, i, a, o, s) => {
            let c = 0,
                l = -e,
                u = o[c],
                d = u;
            o[c] += t(u + 1, n, i + u - l + 1, r, a);
            let f = e < s ? e : s;
            for (c += 1, l += 2; c <= f; c += 1, l += 2) {
                if (c !== e && d < o[c]) u = o[c];
                else if (((u = d + 1), n <= u)) return c - 1;
                ((d = o[c]), (o[c] = u + t(u + 1, n, i + u - l + 1, r, a)));
            }
            return s;
        },
        i = (e, t, r, i, a, o, s) => {
            let c = 0,
                l = e,
                u = o[c],
                d = u;
            o[c] -= n(t, u - 1, r, i + u - l - 1, a);
            let f = e < s ? e : s;
            for (c += 1, l -= 2; c <= f; c += 1, l -= 2) {
                if (c !== e && o[c] < d) u = o[c];
                else if (((u = d - 1), u < t)) return c - 1;
                ((d = o[c]), (o[c] = u - n(t, u - 1, r, i + u - l - 1, a)));
            }
            return s;
        },
        a = (e, r, i, a, o, s, c, l, u, d, f) => {
            let p = a - r,
                m = i - r,
                h = o - a - m,
                g = -h - (e - 1),
                _ = -h + (e - 1),
                v = 0,
                y = e < l ? e : l;
            for (let l = 0, m = -e; l <= y; l += 1, m += 2) {
                let y = l === 0 || (l !== e && v < c[l]),
                    b = y ? c[l] : v,
                    x = y ? b : b + 1,
                    S = p + x - m,
                    C = t(x + 1, i, S + 1, o, s),
                    w = x + C;
                if (((v = c[l]), (c[l] = w), g <= m && m <= _)) {
                    let t = (e - 1 - (m + h)) / 2;
                    if (t <= d && u[t] - 1 <= w) {
                        let t = p + b - (y ? m + 1 : m - 1),
                            c = n(r, b, a, t, s),
                            l = b - c,
                            u = t - c,
                            d = l + 1,
                            h = u + 1;
                        ((f.nChangePreceding = e - 1),
                            e - 1 === d + h - r - a
                                ? ((f.aEndPreceding = r), (f.bEndPreceding = a))
                                : ((f.aEndPreceding = d), (f.bEndPreceding = h)),
                            (f.nCommonPreceding = c),
                            c !== 0 && ((f.aCommonPreceding = d), (f.bCommonPreceding = h)),
                            (f.nCommonFollowing = C),
                            C !== 0 && ((f.aCommonFollowing = x + 1), (f.bCommonFollowing = S + 1)));
                        let g = w + 1,
                            _ = S + C + 1;
                        return (
                            (f.nChangeFollowing = e - 1),
                            e - 1 === i + o - g - _
                                ? ((f.aStartFollowing = i), (f.bStartFollowing = o))
                                : ((f.aStartFollowing = g), (f.bStartFollowing = _)),
                            !0
                        );
                    }
                }
            }
            return !1;
        },
        o = (e, r, i, a, o, s, c, l, u, d, f) => {
            let p = o - i,
                m = i - r,
                h = o - a - m,
                g = h - e,
                _ = h + e,
                v = 0,
                y = e < d ? e : d;
            for (let d = 0, m = e; d <= y; d += 1, m -= 2) {
                let y = d === 0 || (d !== e && u[d] < v),
                    b = y ? u[d] : v,
                    x = y ? b : b - 1,
                    S = p + x - m,
                    C = n(r, x - 1, a, S - 1, s),
                    w = x - C;
                if (((v = u[d]), (u[d] = w), g <= m && m <= _)) {
                    let n = (e + (m - h)) / 2;
                    if (n <= l && w - 1 <= c[n]) {
                        let n = S - C;
                        if (
                            ((f.nChangePreceding = e),
                            e === w + n - r - a
                                ? ((f.aEndPreceding = r), (f.bEndPreceding = a))
                                : ((f.aEndPreceding = w), (f.bEndPreceding = n)),
                            (f.nCommonPreceding = C),
                            C !== 0 && ((f.aCommonPreceding = w), (f.bCommonPreceding = n)),
                            (f.nChangeFollowing = e - 1),
                            e === 1)
                        )
                            ((f.nCommonFollowing = 0), (f.aStartFollowing = i), (f.bStartFollowing = o));
                        else {
                            let n = p + b - (y ? m - 1 : m + 1),
                                r = t(b, i, n, o, s);
                            ((f.nCommonFollowing = r), r !== 0 && ((f.aCommonFollowing = b), (f.bCommonFollowing = n)));
                            let a = b + r,
                                c = n + r;
                            e - 1 === i + o - a - c
                                ? ((f.aStartFollowing = i), (f.bStartFollowing = o))
                                : ((f.aStartFollowing = a), (f.bStartFollowing = c));
                        }
                        return !0;
                    }
                }
            }
            return !1;
        },
        s = (t, n, s, c, l, u, d, f, p) => {
            let m = c - n,
                h = l - s,
                g = s - n,
                _ = l - c,
                v = _ - g,
                y = g,
                b = g;
            if (((d[0] = n - 1), (f[0] = s), v % 2 == 0)) {
                let e = (t || v) / 2,
                    a = (g + _) / 2;
                for (let t = 1; t <= a; t += 1)
                    if (((y = r(t, s, l, m, u, d, y)), t < e)) b = i(t, n, c, h, u, f, b);
                    else if (o(t, n, s, c, l, u, d, y, f, b, p)) return;
            } else {
                let e = ((t || v) + 1) / 2,
                    o = (g + _ + 1) / 2,
                    x = 1;
                for (y = r(x, s, l, m, u, d, y), x += 1; x <= o; x += 1)
                    if (((b = i(x - 1, n, c, h, u, f, b)), x < e)) y = r(x, s, l, m, u, d, y);
                    else if (a(x, n, s, c, l, u, d, y, f, b, p)) return;
            }
            throw Error(`${e}: no overlap aStart=${n} aEnd=${s} bStart=${c} bEnd=${l}`);
        },
        c = (e, t, n, r, i, a, o, l, u, d) => {
            if (i - r < n - t) {
                if (((a = !a), a && o.length === 1)) {
                    let { foundSubsequence: e, isCommon: t } = o[0];
                    o[1] = {
                        foundSubsequence: (t, n, r) => {
                            e(t, r, n);
                        },
                        isCommon: (e, n) => t(n, e),
                    };
                }
                let e = t,
                    s = n;
                ((t = r), (n = i), (r = e), (i = s));
            }
            let { foundSubsequence: f, isCommon: p } = o[+!!a];
            s(e, t, n, r, i, p, l, u, d);
            let {
                nChangePreceding: m,
                aEndPreceding: h,
                bEndPreceding: g,
                nCommonPreceding: _,
                aCommonPreceding: v,
                bCommonPreceding: y,
                nCommonFollowing: b,
                aCommonFollowing: x,
                bCommonFollowing: S,
                nChangeFollowing: C,
                aStartFollowing: w,
                bStartFollowing: T,
            } = d;
            (t < h && r < g && c(m, t, h, r, g, a, o, l, u, d),
                _ !== 0 && f(_, v, y),
                b !== 0 && f(b, x, S),
                w < n && T < i && c(C, w, n, T, i, a, o, l, u, d));
        },
        l = (t, n) => {
            if (typeof n != `number`) throw TypeError(`${e}: ${t} typeof ${typeof n} is not a number`);
            if (!Number.isSafeInteger(n)) throw RangeError(`${e}: ${t} value ${n} is not a safe integer`);
            if (n < 0) throw RangeError(`${e}: ${t} value ${n} is a negative integer`);
        },
        u = (t, n) => {
            let r = typeof n;
            if (r !== `function`) throw TypeError(`${e}: ${t} typeof ${r} is not a function`);
        };
    function d(e, r, i, a) {
        (l(`aLength`, e), l(`bLength`, r), u(`isCommon`, i), u(`foundSubsequence`, a));
        let o = t(0, e, 0, r, i);
        if ((o !== 0 && a(o, 0, 0), e !== o || r !== o)) {
            let t = o,
                s = o,
                l = n(t, e - 1, s, r - 1, i),
                u = e - l,
                d = r - l,
                f = o + l;
            (e !== f &&
                r !== f &&
                c(0, t, u, s, d, !1, [{ foundSubsequence: a, isCommon: i }], [0], [0], {
                    aCommonFollowing: 0,
                    aCommonPreceding: 0,
                    aEndPreceding: 0,
                    aStartFollowing: 0,
                    bCommonFollowing: 0,
                    bCommonPreceding: 0,
                    bEndPreceding: 0,
                    bStartFollowing: 0,
                    nChangeFollowing: 0,
                    nChangePreceding: 0,
                    nCommonFollowing: 0,
                    nCommonPreceding: 0,
                }),
                l !== 0 && a(l, u, d));
        }
    }
    return An;
}
var Nn = Ve(Mn()),
    Pn = `@@__IMMUTABLE_RECORD__@@`,
    Fn = `@@__IMMUTABLE_ITERABLE__@@`;
function In(e) {
    return e && (e[Fn] || e[Pn]);
}
var Ln = Object.getPrototypeOf({});
function Rn(e) {
    return e instanceof Error
        ? `<unserializable>: ${e.message}`
        : typeof e == `string`
          ? `<unserializable>: ${e}`
          : `<unserializable>`;
}
function zn(e, t = new WeakMap()) {
    if (!e || typeof e == `string`) return e;
    if (e instanceof Error && `toJSON` in e && typeof e.toJSON == `function`) {
        let n = e.toJSON();
        return (
            n &&
                n !== e &&
                typeof n == `object` &&
                (typeof e.message == `string` && Bn(() => (n.message ??= Vn(e.message))),
                typeof e.stack == `string` && Bn(() => (n.stack ??= e.stack)),
                typeof e.name == `string` && Bn(() => (n.name ??= e.name)),
                e.cause != null && Bn(() => (n.cause ??= zn(e.cause, t)))),
            zn(n, t)
        );
    }
    if (typeof e == `function`) return `Function<${e.name || `anonymous`}>`;
    if (typeof e == `symbol`) return e.toString();
    if (typeof e != `object`) return e;
    if (typeof Buffer < `u` && e instanceof Buffer) return `<Buffer(${e.length}) ...>`;
    if (typeof Uint8Array < `u` && e instanceof Uint8Array) return `<Uint8Array(${e.length}) ...>`;
    if (In(e)) return zn(e.toJSON(), t);
    if (e instanceof Promise || (e.constructor && e.constructor.prototype === `AsyncFunction`)) return `Promise`;
    if (typeof Element < `u` && e instanceof Element) return e.tagName;
    if (typeof e.toJSON == `function`) return zn(e.toJSON(), t);
    if (t.has(e)) return t.get(e);
    if (Array.isArray(e)) {
        let n = Array(e.length);
        return (
            t.set(e, n),
            e.forEach((e, r) => {
                try {
                    n[r] = zn(e, t);
                } catch (e) {
                    n[r] = Rn(e);
                }
            }),
            n
        );
    }
    {
        let n = Object.create(null);
        t.set(e, n);
        let r = e;
        for (; r && r !== Ln;)
            (Object.getOwnPropertyNames(r).forEach((r) => {
                if (!(r in n))
                    try {
                        n[r] = zn(e[r], t);
                    } catch (e) {
                        (delete n[r], (n[r] = Rn(e)));
                    }
            }),
                (r = Object.getPrototypeOf(r)));
        return (e instanceof Error && Bn(() => (n.message = Vn(e.message))), n);
    }
}
function Bn(e) {
    try {
        return e();
    } catch {}
}
function Vn(e) {
    return e
        .replace(/\(0\s?,\s?__vite_ssr_import_\d+__.(\w+)\)/g, `$1`)
        .replace(/__(vite_ssr_import|vi_import)_\d+__\./g, ``)
        .replace(/getByTestId('__vitest_\d+__')/g, `page`);
}
var Hn = Symbol(`vitest:SAFE_TIMERS`);
function Un() {
    let {
            setTimeout: e,
            setInterval: t,
            clearInterval: n,
            clearTimeout: r,
            setImmediate: i,
            clearImmediate: a,
            queueMicrotask: o,
        } = globalThis[Hn] || globalThis,
        { nextTick: s } = globalThis[Hn] || globalThis.process || {};
    return {
        nextTick: s,
        setTimeout: e,
        setInterval: t,
        clearInterval: n,
        clearTimeout: r,
        setImmediate: i,
        clearImmediate: a,
        queueMicrotask: o,
    };
}
function Wn(e, t = setTimeout) {
    return new Promise((n) => t(n, e));
}
var Gn = 44,
    Kn = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`,
    qn = new Uint8Array(64),
    Jn = new Uint8Array(128);
for (let e = 0; e < Kn.length; e++) {
    let t = Kn.charCodeAt(e);
    ((qn[e] = t), (Jn[t] = e));
}
function Yn(e) {
    let t = 0,
        n = 0,
        r = 0;
    do ((r = Jn[e.next()]), (t |= (r & 31) << n), (n += 5));
    while (r & 32);
    return t;
}
function Xn(e) {
    return e & 1 ? -2147483648 | -(e >>> 1) : e >>> 1;
}
function Zn(e, t) {
    return e.pos >= t ? !1 : e.peek() !== Gn;
}
var Qn = class {
    constructor(e) {
        ((this.pos = 0), (this.buffer = e));
    }
    next() {
        return this.buffer.charCodeAt(this.pos++);
    }
    peek() {
        return this.buffer.charCodeAt(this.pos);
    }
    indexOf(e) {
        let { buffer: t, pos: n } = this,
            r = t.indexOf(e, n);
        return r === -1 ? t.length : r;
    }
};
function $n(e) {
    let { length: t } = e,
        n = new Qn(e),
        r = [],
        i = 0,
        a = 0,
        o = 0,
        s = 0,
        c = 0;
    do {
        let e = n.indexOf(`;`),
            t = [],
            l = !0,
            u = 0;
        for (i = 0; n.pos < e;) {
            let r;
            ((i += Xn(Yn(n))),
                i < u && (l = !1),
                (u = i),
                Zn(n, e)
                    ? ((a += Xn(Yn(n))),
                      (o += Xn(Yn(n))),
                      (s += Xn(Yn(n))),
                      Zn(n, e) ? ((c += Xn(Yn(n))), (r = [i, a, o, s, c])) : (r = [i, a, o, s]))
                    : (r = [i]),
                t.push(r),
                n.pos++);
        }
        (l || er(t), r.push(t), (n.pos = e + 1));
    } while (n.pos <= t);
    return r;
}
function er(e) {
    e.sort(tr);
}
function tr(e, t) {
    return e[0] - t[0];
}
var nr = 0,
    rr = 1,
    ir = 2,
    ar = 3,
    or = 4,
    sr = !1;
function cr(e, t, n, r) {
    for (; n <= r;) {
        let i = n + ((r - n) >> 1),
            a = e[i][nr] - t;
        if (a === 0) return ((sr = !0), i);
        a < 0 ? (n = i + 1) : (r = i - 1);
    }
    return ((sr = !1), n - 1);
}
function lr(e, t, n) {
    for (let r = n + 1; r < e.length && e[r][nr] === t; n = r++);
    return n;
}
function ur(e, t, n) {
    for (let r = n - 1; r >= 0 && e[r][nr] === t; n = r--);
    return n;
}
function dr(e, t, n, r) {
    let { lastKey: i, lastNeedle: a, lastIndex: o } = n,
        s = 0,
        c = e.length - 1;
    if (r === i) {
        if (t === a) return ((sr = o !== -1 && e[o][nr] === t), o);
        t >= a ? (s = o === -1 ? 0 : o) : (c = o);
    }
    return ((n.lastKey = r), (n.lastNeedle = t), (n.lastIndex = cr(e, t, s, c)));
}
var fr = '`line` must be greater than 0 (lines start at line 1)',
    pr = '`column` must be greater than or equal to 0 (columns start at column 0)',
    mr = -1,
    hr = 1;
function gr(e) {
    return e;
}
function _r(e) {
    var t;
    return (t = gr(e))._decoded || (t._decoded = $n(gr(e)._encoded));
}
function vr(e, t) {
    let { line: n, column: r, bias: i } = t;
    if ((n--, n < 0)) throw Error(fr);
    if (r < 0) throw Error(pr);
    let a = _r(e);
    if (n >= a.length) return yr(null, null, null, null);
    let o = a[n],
        s = br(o, gr(e)._decodedMemo, n, r, i || hr);
    if (s === -1) return yr(null, null, null, null);
    let c = o[s];
    if (c.length === 1) return yr(null, null, null, null);
    let { names: l, resolvedSources: u } = e;
    return yr(u[c[rr]], c[ir] + 1, c[ar], c.length === 5 ? l[c[or]] : null);
}
function yr(e, t, n, r) {
    return { source: e, line: t, column: n, name: r };
}
function br(e, t, n, r, i) {
    let a = dr(e, r, t, n);
    return (sr ? (a = (i === mr ? lr : ur)(e, r, a)) : i === mr && a++, a === -1 || a === e.length ? -1 : a);
}
var xr = /^\s*at .*(?:\S:\d+|\(native\))/m,
    Sr = /^(?:eval@)?(?:\[native code\])?$/,
    Cr = [
        `node:internal`,
        /\/packages\/\w+\/dist\//,
        /\/@vitest\/\w+\/dist\//,
        `/vitest/dist/`,
        `/vitest/src/`,
        `/packages/expect/src/`,
        `/packages/snapshot/src/`,
        `/node_modules/chai/`,
        `/node_modules/tinyspy/`,
        `/vite/dist/node/module-runner`,
        `/rolldown-vite/dist/node/module-runner`,
        `/deps/chunk-`,
        `/deps/@vitest`,
        `/deps/loupe`,
        `/deps/chai`,
        `/browser-playwright/dist/locators.js`,
        `/browser-webdriverio/dist/locators.js`,
        `/browser-preview/dist/locators.js`,
        /node:\w+/,
        /__vitest_test__/,
        /__vitest_browser__/,
        `/@id/__x00__vitest/browser`,
        /\/deps\/vitest_/,
        `/deps/vitest.js`,
    ],
    wr = Date.now().toString().length,
    Tr = RegExp(`vitest=\\d{${wr}}`);
function Er(e) {
    if (!e.includes(`:`)) return [e];
    let t = /(.+?)(?::(\d+))?(?::(\d+))?$/.exec(e.replace(/^\(|\)$/g, ``));
    if (!t) return [e];
    let n = t[1];
    if ((n.startsWith(`async `) && (n = n.slice(6)), n.startsWith(`http:`) || n.startsWith(`https:`))) {
        let e = new URL(n);
        (e.searchParams.delete(`import`),
            e.searchParams.delete(`browserv`),
            (n = Dr(e.pathname, decodeURI) + e.hash + e.search));
    }
    if (n.startsWith(`/@fs/`)) {
        let e = /^\/@fs\/[a-zA-Z]:\//.test(n);
        n = n.slice(e ? 5 : 4);
    }
    return (n.includes(`vitest=`) && (n = n.replace(Tr, ``).replace(/[?&]$/, ``)), [n, t[2] || void 0, t[3] || void 0]);
}
function Dr(e, t) {
    try {
        return t(e);
    } catch {
        return e;
    }
}
function Or(e) {
    let t = e.trim();
    if (
        Sr.test(t) ||
        (t.includes(` > eval`) && (t = t.replace(/ line (\d+)(?: > eval line \d+)* > eval:\d+:\d+/g, `:$1`)),
        !t.includes(`@`))
    )
        return null;
    let n = -1,
        r = ``,
        i;
    for (let e = 0; e < t.length; e++)
        if (t[e] === `@`) {
            let a = t.slice(e + 1);
            if (a.includes(`:`) && a.length >= 3) {
                ((n = e), (r = a), (i = e > 0 ? t.slice(0, e) : void 0));
                break;
            }
        }
    if (n === -1 || !r.includes(`:`) || r.length < 3) return null;
    let [a, o, s] = Er(r);
    return !a || !o || !s ? null : { file: a, method: i || ``, line: Number.parseInt(o), column: Number.parseInt(s) };
}
function kr(e) {
    let t = e.trim();
    return xr.test(t) ? Ar(t) : Or(t);
}
function Ar(e) {
    let t = e.trim();
    if (!xr.test(t)) return null;
    t.includes(`(eval `) && (t = t.replace(/eval code/g, `eval`).replace(/(\(eval at [^()]*)|(,.*$)/g, ``));
    let n = t
            .replace(/^\s+/, ``)
            .replace(/\(eval code/g, `(`)
            .replace(/^.*?\s+/, ``),
        r = n.match(/ (\(.+\)$)/);
    n = r ? n.replace(r[0], ``) : n;
    let [i, a, o] = Er(r ? r[1] : n),
        s = (r && n) || ``,
        c = i && [`eval`, `<anonymous>`].includes(i) ? void 0 : i;
    return !c || !a || !o
        ? null
        : (s.startsWith(`async `) && (s = s.slice(6)),
          c.startsWith(`file://`) && (c = Dr(c.slice(7), decodeURIComponent)),
          (c = c.startsWith(`node:`) || c.startsWith(`internal:`) ? c : Dn(c)),
          (s &&= s
              .replace(/\(0\s?,\s?__vite_ssr_import_\d+__.(\w+)\)/g, `$1`)
              .replace(/__(vite_ssr_import|vi_import)_\d+__\./g, ``)
              .replace(/(Object\.)?__vite_ssr_export_default__\s?/g, ``)),
          { method: s, file: c, line: Number.parseInt(a), column: Number.parseInt(o) });
}
function jr(e, t = {}) {
    let { ignoreStackEntries: n = Cr } = t,
        r = xr.test(e) ? Fr(e) : Pr(e),
        i = r.findLastIndex((e) => e.method.includes(`__VITEST_HELPER__`));
    if ((i >= 0 && (r = r.slice(i + 1)), t.firstOnly)) {
        for (let e of r) {
            let r = Mr(e, t, n);
            if (r) return [r];
        }
        return [];
    }
    return r.map((e) => Mr(e, t, n)).filter((e) => e != null);
}
function Mr(e, t, n) {
    t.getUrlId && (e.file = t.getUrlId(e.file));
    let r = t.getSourceMap?.(e.file);
    if (!r || typeof r != `object` || !r.version) return Nr(n, e.file) ? null : e;
    let i = new Lr(r, e.file);
    if (e.line <= 0 || e.column <= 0) return e;
    let a = zr(i, { line: e.line, column: e.column - 1 });
    if (!a) return e;
    let { line: o, column: s, source: c, name: l } = a,
        u = c || e.file;
    return (
        /\/\w:\//.test(u) && (u = u.slice(1)),
        Nr(n, u) ? null : o != null && s != null ? { line: o, column: s + 1, file: u, method: l || e.method } : e
    );
}
function Nr(e, t) {
    return e.some((e) => t.match(e));
}
function Pr(e) {
    return e
        .split(`
`)
        .map((e) => Or(e))
        .filter(rn);
}
function Fr(e) {
    return e
        .split(`
`)
        .map((e) => Ar(e))
        .filter(rn);
}
function Ir(e, t = {}) {
    if (!e || an(e)) return [];
    if (`stacks` in e && e.stacks) return e.stacks;
    let n = e.stack || ``,
        r = typeof n == `string` ? jr(n, t) : [];
    if (!r.length) {
        let n = e;
        (n.fileName != null &&
            n.lineNumber != null &&
            n.columnNumber != null &&
            (r = jr(`${n.fileName}:${n.lineNumber}:${n.columnNumber}`, t)),
            n.sourceURL != null &&
                n.line != null &&
                n._column != null &&
                (r = jr(`${n.sourceURL}:${n.line}:${n.column}`, t)));
    }
    return (t.frameFilter && (r = r.filter((n) => t.frameFilter(e, n) !== !1)), (e.stacks = r), r);
}
var Lr = class {
    map;
    _encoded;
    _decoded;
    _decodedMemo;
    url;
    file;
    version;
    names = [];
    resolvedSources;
    constructor(e, t) {
        this.map = e;
        let { mappings: n, names: r, sources: i } = e;
        ((this.version = e.version),
            (this.names = r || []),
            (this._encoded = n || ``),
            (this._decodedMemo = Rr()),
            (this.url = t),
            (this.file = t),
            (this.resolvedSources = (i || []).map((e) => Dn(t, `..`, e || ``))));
    }
};
function Rr() {
    return { lastKey: -1, lastNeedle: -1, lastIndex: -1 };
}
function zr(e, t) {
    let n = vr(e, t);
    return n.column == null ? null : n;
}
function Br(e) {
    let t = [e.name],
        n = e;
    for (; n?.suite;) ((n = n.suite), n?.name && t.unshift(n.name));
    return (n !== e.file && t.unshift(e.file.name), t);
}
function Vr(e, t = ` > `) {
    return e.filter((e) => e !== void 0).join(t);
}
var Hr = -1,
    Ur = 1,
    Wr = 0,
    Gr = class {
        0;
        1;
        constructor(e, t) {
            ((this[0] = e), (this[1] = t));
        }
    };
function Kr(e, t) {
    if (!e || !t || e.charAt(0) !== t.charAt(0)) return 0;
    let n = 0,
        r = Math.min(e.length, t.length),
        i = r,
        a = 0;
    for (; n < i;)
        (e.substring(a, i) === t.substring(a, i) ? ((n = i), (a = n)) : (r = i), (i = Math.floor((r - n) / 2 + n)));
    return i;
}
function qr(e, t) {
    if (!e || !t || e.charAt(e.length - 1) !== t.charAt(t.length - 1)) return 0;
    let n = 0,
        r = Math.min(e.length, t.length),
        i = r,
        a = 0;
    for (; n < i;)
        (e.substring(e.length - i, e.length - a) === t.substring(t.length - i, t.length - a)
            ? ((n = i), (a = n))
            : (r = i),
            (i = Math.floor((r - n) / 2 + n)));
    return i;
}
function Jr(e, t) {
    let n = e.length,
        r = t.length;
    if (n === 0 || r === 0) return 0;
    n > r ? (e = e.substring(n - r)) : n < r && (t = t.substring(0, n));
    let i = Math.min(n, r);
    if (e === t) return i;
    let a = 0,
        o = 1;
    for (;;) {
        let n = e.substring(i - o),
            r = t.indexOf(n);
        if (r === -1) return a;
        ((o += r), (r === 0 || e.substring(i - o) === t.substring(0, o)) && ((a = o), o++));
    }
}
function Yr(e) {
    let t = !1,
        n = [],
        r = 0,
        i = null,
        a = 0,
        o = 0,
        s = 0,
        c = 0,
        l = 0;
    for (; a < e.length;)
        (e[a][0] === Wr
            ? ((n[r++] = a), (o = c), (s = l), (c = 0), (l = 0), (i = e[a][1]))
            : (e[a][0] === Ur ? (c += e[a][1].length) : (l += e[a][1].length),
              i &&
                  i.length <= Math.max(o, s) &&
                  i.length <= Math.max(c, l) &&
                  (e.splice(n[r - 1], 0, new Gr(Hr, i)),
                  (e[n[r - 1] + 1][0] = Ur),
                  r--,
                  r--,
                  (a = r > 0 ? n[r - 1] : -1),
                  (o = 0),
                  (s = 0),
                  (c = 0),
                  (l = 0),
                  (i = null),
                  (t = !0))),
            a++);
    for (t && ni(e), ti(e), a = 1; a < e.length;) {
        if (e[a - 1][0] === Hr && e[a][0] === Ur) {
            let t = e[a - 1][1],
                n = e[a][1],
                r = Jr(t, n),
                i = Jr(n, t);
            (r >= i
                ? (r >= t.length / 2 || r >= n.length / 2) &&
                  (e.splice(a, 0, new Gr(Wr, n.substring(0, r))),
                  (e[a - 1][1] = t.substring(0, t.length - r)),
                  (e[a + 1][1] = n.substring(r)),
                  a++)
                : (i >= t.length / 2 || i >= n.length / 2) &&
                  (e.splice(a, 0, new Gr(Wr, t.substring(0, i))),
                  (e[a - 1][0] = Ur),
                  (e[a - 1][1] = n.substring(0, n.length - i)),
                  (e[a + 1][0] = Hr),
                  (e[a + 1][1] = t.substring(i)),
                  a++),
                a++);
        }
        a++;
    }
}
var Xr = /[^a-z0-9]/i,
    Zr = /\s/,
    Qr = /[\r\n]/,
    $r = /\n\r?\n$/,
    ei = /^\r?\n\r?\n/;
function ti(e) {
    let t = 1;
    for (; t < e.length - 1;) {
        if (e[t - 1][0] === Wr && e[t + 1][0] === Wr) {
            let n = e[t - 1][1],
                r = e[t][1],
                i = e[t + 1][1],
                a = qr(n, r);
            if (a) {
                let e = r.substring(r.length - a);
                ((n = n.substring(0, n.length - a)), (r = e + r.substring(0, r.length - a)), (i = e + i));
            }
            let o = n,
                s = r,
                c = i,
                l = ri(n, r) + ri(r, i);
            for (; r.charAt(0) === i.charAt(0);) {
                ((n += r.charAt(0)), (r = r.substring(1) + i.charAt(0)), (i = i.substring(1)));
                let e = ri(n, r) + ri(r, i);
                e >= l && ((l = e), (o = n), (s = r), (c = i));
            }
            e[t - 1][1] !== o &&
                (o ? (e[t - 1][1] = o) : (e.splice(t - 1, 1), t--),
                (e[t][1] = s),
                c ? (e[t + 1][1] = c) : (e.splice(t + 1, 1), t--));
        }
        t++;
    }
}
function ni(e) {
    e.push(new Gr(Wr, ``));
    let t = 0,
        n = 0,
        r = 0,
        i = ``,
        a = ``,
        o;
    for (; t < e.length;)
        switch (e[t][0]) {
            case Ur:
                (r++, (a += e[t][1]), t++);
                break;
            case Hr:
                (n++, (i += e[t][1]), t++);
                break;
            case Wr:
                (n + r > 1
                    ? (n !== 0 &&
                          r !== 0 &&
                          ((o = Kr(a, i)),
                          o !== 0 &&
                              (t - n - r > 0 && e[t - n - r - 1][0] === Wr
                                  ? (e[t - n - r - 1][1] += a.substring(0, o))
                                  : (e.splice(0, 0, new Gr(Wr, a.substring(0, o))), t++),
                              (a = a.substring(o)),
                              (i = i.substring(o))),
                          (o = qr(a, i)),
                          o !== 0 &&
                              ((e[t][1] = a.substring(a.length - o) + e[t][1]),
                              (a = a.substring(0, a.length - o)),
                              (i = i.substring(0, i.length - o)))),
                      (t -= n + r),
                      e.splice(t, n + r),
                      i.length && (e.splice(t, 0, new Gr(Hr, i)), t++),
                      a.length && (e.splice(t, 0, new Gr(Ur, a)), t++),
                      t++)
                    : t !== 0 && e[t - 1][0] === Wr
                      ? ((e[t - 1][1] += e[t][1]), e.splice(t, 1))
                      : t++,
                    (r = 0),
                    (n = 0),
                    (i = ``),
                    (a = ``));
        }
    e.at(-1)?.[1] === `` && e.pop();
    let s = !1;
    for (t = 1; t < e.length - 1;)
        (e[t - 1][0] === Wr &&
            e[t + 1][0] === Wr &&
            (e[t][1].substring(e[t][1].length - e[t - 1][1].length) === e[t - 1][1]
                ? ((e[t][1] = e[t - 1][1] + e[t][1].substring(0, e[t][1].length - e[t - 1][1].length)),
                  (e[t + 1][1] = e[t - 1][1] + e[t + 1][1]),
                  e.splice(t - 1, 1),
                  (s = !0))
                : e[t][1].substring(0, e[t + 1][1].length) === e[t + 1][1] &&
                  ((e[t - 1][1] += e[t + 1][1]),
                  (e[t][1] = e[t][1].substring(e[t + 1][1].length) + e[t + 1][1]),
                  e.splice(t + 1, 1),
                  (s = !0))),
            t++);
    s && ni(e);
}
function ri(e, t) {
    if (!e || !t) return 6;
    let n = e.charAt(e.length - 1),
        r = t.charAt(0),
        i = n.match(Xr),
        a = r.match(Xr),
        o = i && n.match(Zr),
        s = a && r.match(Zr),
        c = o && n.match(Qr),
        l = s && r.match(Qr),
        u = c && e.match($r),
        d = l && t.match(ei);
    return u || d ? 5 : c || l ? 4 : i && !o && s ? 3 : o || s ? 2 : i || a ? 1 : 0;
}
var ii = `Compared values have no visual difference.`,
    ai =
        'Compared values serialize to the same structure.\nPrinting internal object structure without calling `toJSON` instead.';
function oi(e, t) {
    return e.replace(/\s+$/, (e) => t(e));
}
function si(e, t, n, r, i, a) {
    return e.length === 0 ? (r === ` ` ? (t && a.length !== 0 ? n(`${r} ${a}`) : ``) : n(r)) : n(`${r} ${oi(e, i)}`);
}
function ci(e, t, { aColor: n, aIndicator: r, changeLineTrailingSpaceColor: i, emptyFirstOrLastLinePlaceholder: a }) {
    return si(e, t, n, r, i, a);
}
function li(e, t, { bColor: n, bIndicator: r, changeLineTrailingSpaceColor: i, emptyFirstOrLastLinePlaceholder: a }) {
    return si(e, t, n, r, i, a);
}
function ui(
    e,
    t,
    { commonColor: n, commonIndicator: r, commonLineTrailingSpaceColor: i, emptyFirstOrLastLinePlaceholder: a },
) {
    return si(e, t, n, r, i, a);
}
function di(e, t, n, r, { patchColor: i }) {
    return i(`@@ -${e + 1},${t - e} +${n + 1},${r - n} @@`);
}
function fi(e, t) {
    let n = e.length,
        r = t.contextLines,
        i = r + r,
        a = n,
        o = !1,
        s = 0,
        c = 0;
    for (; c !== n;) {
        let t = c;
        for (; c !== n && e[c][0] === Wr;) c += 1;
        if (t !== c) {
            if (t === 0) c > r && ((a -= c - r), (o = !0));
            else if (c === n) {
                let e = c - t;
                e > r && ((a -= e - r), (o = !0));
            } else {
                let e = c - t;
                e > i && ((a -= e - i), (s += 1));
            }
        }
        for (; c !== n && e[c][0] !== Wr;) c += 1;
    }
    let l = s !== 0 || o;
    s === 0 ? o && (a += 1) : (a += s + 1);
    let u = a - 1,
        d = [],
        f = 0;
    l && d.push(``);
    let p = 0,
        m = 0,
        h = 0,
        g = 0,
        _ = (e) => {
            let n = d.length;
            (d.push(ui(e, n === 0 || n === u, t)), (h += 1), (g += 1));
        },
        v = (e) => {
            let n = d.length;
            (d.push(ci(e, n === 0 || n === u, t)), (h += 1));
        },
        y = (e) => {
            let n = d.length;
            (d.push(li(e, n === 0 || n === u, t)), (g += 1));
        };
    for (c = 0; c !== n;) {
        let a = c;
        for (; c !== n && e[c][0] === Wr;) c += 1;
        if (a !== c) {
            if (a === 0) {
                c > r && ((a = c - r), (p = a), (m = a), (h = p), (g = m));
                for (let t = a; t !== c; t += 1) _(e[t][1]);
            } else if (c === n) {
                let t = c - a > r ? a + r : c;
                for (let n = a; n !== t; n += 1) _(e[n][1]);
            } else {
                let n = c - a;
                if (n > i) {
                    let o = a + r;
                    for (let t = a; t !== o; t += 1) _(e[t][1]);
                    ((d[f] = di(p, h, m, g, t)), (f = d.length), d.push(``));
                    let s = n - i;
                    ((p = h + s), (m = g + s), (h = p), (g = m));
                    for (let t = c - r; t !== c; t += 1) _(e[t][1]);
                } else for (let t = a; t !== c; t += 1) _(e[t][1]);
            }
        }
        for (; c !== n && e[c][0] === Hr;) (v(e[c][1]), (c += 1));
        for (; c !== n && e[c][0] === Ur;) (y(e[c][1]), (c += 1));
    }
    return (
        l && (d[f] = di(p, h, m, g, t)),
        d.join(`
`)
    );
}
function pi(e, t) {
    return e.map((e, n, r) => {
        let i = e[1],
            a = n === 0 || n === r.length - 1;
        switch (e[0]) {
            case Hr:
                return ci(i, a, t);
            case Ur:
                return li(i, a, t);
            default:
                return ui(i, a, t);
        }
    }).join(`
`);
}
var mi = (e) => e,
    hi = 5,
    gi = 0;
function _i() {
    return {
        aAnnotation: `Expected`,
        aColor: v.green,
        aIndicator: `-`,
        bAnnotation: `Received`,
        bColor: v.red,
        bIndicator: `+`,
        changeColor: v.inverse,
        changeLineTrailingSpaceColor: mi,
        commonColor: v.dim,
        commonIndicator: ` `,
        commonLineTrailingSpaceColor: mi,
        compareKeys: void 0,
        contextLines: hi,
        emptyFirstOrLastLinePlaceholder: ``,
        expand: !1,
        includeChangeCounts: !1,
        omitAnnotationLines: !1,
        patchColor: v.yellow,
        printBasicPrototype: !1,
        truncateThreshold: gi,
        truncateAnnotation: `... Diff result is truncated`,
        truncateAnnotationColor: mi,
    };
}
function vi(e) {
    return e && typeof e == `function` ? e : void 0;
}
function yi(e) {
    return typeof e == `number` && Number.isSafeInteger(e) && e >= 0 ? e : hi;
}
function bi(e = {}) {
    return { ..._i(), ...e, compareKeys: vi(e.compareKeys), contextLines: yi(e.contextLines) };
}
function xi(e) {
    return e.length === 1 && e[0].length === 0;
}
function Si(e) {
    let t = 0,
        n = 0;
    return (
        e.forEach((e) => {
            switch (e[0]) {
                case Hr:
                    t += 1;
                    break;
                case Ur:
                    n += 1;
            }
        }),
        { a: t, b: n }
    );
}
function Ci(
    {
        aAnnotation: e,
        aColor: t,
        aIndicator: n,
        bAnnotation: r,
        bColor: i,
        bIndicator: a,
        includeChangeCounts: o,
        omitAnnotationLines: s,
    },
    c,
) {
    if (s) return ``;
    let l = ``,
        u = ``;
    if (o) {
        let t = String(c.a),
            i = String(c.b),
            o = r.length - e.length,
            s = ` `.repeat(Math.max(0, o)),
            d = ` `.repeat(Math.max(0, -o)),
            f = i.length - t.length,
            p = ` `.repeat(Math.max(0, f)),
            m = ` `.repeat(Math.max(0, -f));
        ((l = `${s}  ${n} ${p}${t}`), (u = `${d}  ${a} ${m}${i}`));
    }
    let d = `${n} ${e}${l}`,
        f = `${a} ${r}${u}`;
    return `${t(d)}\n${i(f)}\n\n`;
}
function wi(e, t, n) {
    return (
        Ci(n, Si(e)) +
        (n.expand ? pi(e, n) : fi(e, n)) +
        (t ? n.truncateAnnotationColor(`\n${n.truncateAnnotation}`) : ``)
    );
}
function Ti(e, t, n) {
    let r = bi(n),
        [i, a] = Di(xi(e) ? [] : e, xi(t) ? [] : t, r);
    return wi(i, a, r);
}
function Ei(e, t, n, r, i) {
    if (
        (xi(e) && xi(n) && ((e = []), (n = [])),
        xi(t) && xi(r) && ((t = []), (r = [])),
        e.length !== n.length || t.length !== r.length)
    )
        return Ti(e, t, i);
    let [a, o] = Di(n, r, i),
        s = 0,
        c = 0;
    return (
        a.forEach((n) => {
            switch (n[0]) {
                case Hr:
                    ((n[1] = e[s]), (s += 1));
                    break;
                case Ur:
                    ((n[1] = t[c]), (c += 1));
                    break;
                default:
                    ((n[1] = t[c]), (s += 1), (c += 1));
            }
        }),
        wi(a, o, bi(i))
    );
}
function Di(e, t, n) {
    let r = n?.truncateThreshold ?? !1,
        i = Math.max(Math.floor(n?.truncateThreshold ?? 0), 0),
        a = r ? Math.min(e.length, i) : e.length,
        o = r ? Math.min(t.length, i) : t.length,
        s = a !== e.length || o !== t.length,
        c = (n, r) => e[n] === t[r],
        l = [],
        u = 0,
        d = 0;
    for (
        Nn(a, o, c, (n, r, i) => {
            for (; u !== r; u += 1) l.push(new Gr(Hr, e[u]));
            for (; d !== i; d += 1) l.push(new Gr(Ur, t[d]));
            for (; n !== 0; --n, u += 1, d += 1) l.push(new Gr(Wr, t[d]));
        });
        u !== a;
        u += 1
    )
        l.push(new Gr(Hr, e[u]));
    for (; d !== o; d += 1) l.push(new Gr(Ur, t[d]));
    return [l, s];
}
function Oi(e) {
    if (e === void 0) return `undefined`;
    if (e === null) return `null`;
    if (Array.isArray(e)) return `array`;
    if (typeof e == `boolean`) return `boolean`;
    if (typeof e == `function`) return `function`;
    if (typeof e == `number`) return `number`;
    if (typeof e == `string`) return `string`;
    if (typeof e == `bigint`) return `bigint`;
    if (typeof e == `object`) {
        if (e != null) {
            if (e.constructor === RegExp) return `regexp`;
            if (e.constructor === Map) return `map`;
            if (e.constructor === Set) return `set`;
            if (e.constructor === Date) return `date`;
        }
        return `object`;
    }
    if (typeof e == `symbol`) return `symbol`;
    throw Error(`value of unknown type: ${e}`);
}
function ki(e) {
    return e.includes(`\r
`)
        ? `\r
`
        : `
`;
}
function Ai(e, t, n) {
    let r = n?.truncateThreshold ?? !1,
        i = Math.max(Math.floor(n?.truncateThreshold ?? 0), 0),
        a = e.length,
        o = t.length;
    if (r) {
        let n = e.includes(`
`),
            r = t.includes(`
`),
            s = ki(e),
            c = ki(t),
            l = n ? `${e.split(s, i).join(s)}\n` : e,
            u = r ? `${t.split(c, i).join(c)}\n` : t;
        ((a = l.length), (o = u.length));
    }
    let s = a !== e.length || o !== t.length,
        c = (n, r) => e[n] === t[r],
        l = 0,
        u = 0,
        d = [];
    return (
        Nn(a, o, c, (n, r, i) => {
            (l !== r && d.push(new Gr(Hr, e.slice(l, r))),
                u !== i && d.push(new Gr(Ur, t.slice(u, i))),
                (l = r + n),
                (u = i + n),
                d.push(new Gr(Wr, t.slice(i, u))));
        }),
        l !== a && d.push(new Gr(Hr, e.slice(l))),
        u !== o && d.push(new Gr(Ur, t.slice(u))),
        [d, s]
    );
}
function ji(e, t, n) {
    return t.reduce((t, r) => t + (r[0] === Wr ? r[1] : r[0] === e && r[1].length !== 0 ? n(r[1]) : ``), ``);
}
var Mi = class {
        op;
        line;
        lines;
        changeColor;
        constructor(e, t) {
            ((this.op = e), (this.line = []), (this.lines = []), (this.changeColor = t));
        }
        pushSubstring(e) {
            this.pushDiff(new Gr(this.op, e));
        }
        pushLine() {
            (this.lines.push(
                this.line.length === 1
                    ? this.line[0][0] === this.op
                        ? this.line[0]
                        : new Gr(this.op, this.line[0][1])
                    : new Gr(this.op, ji(this.op, this.line, this.changeColor)),
            ),
                (this.line.length = 0));
        }
        isLineEmpty() {
            return this.line.length === 0;
        }
        pushDiff(e) {
            this.line.push(e);
        }
        align(e) {
            let t = e[1];
            if (
                t.includes(`
`)
            ) {
                let e = t.split(`
`),
                    n = e.length - 1;
                e.forEach((e, t) => {
                    t < n ? (this.pushSubstring(e), this.pushLine()) : e.length !== 0 && this.pushSubstring(e);
                });
            } else this.pushDiff(e);
        }
        moveLinesTo(e) {
            (this.isLineEmpty() || this.pushLine(), e.push(...this.lines), (this.lines.length = 0));
        }
    },
    Ni = class {
        deleteBuffer;
        insertBuffer;
        lines;
        constructor(e, t) {
            ((this.deleteBuffer = e), (this.insertBuffer = t), (this.lines = []));
        }
        pushDiffCommonLine(e) {
            this.lines.push(e);
        }
        pushDiffChangeLines(e) {
            let t = e[1].length === 0;
            ((!t || this.deleteBuffer.isLineEmpty()) && this.deleteBuffer.pushDiff(e),
                (!t || this.insertBuffer.isLineEmpty()) && this.insertBuffer.pushDiff(e));
        }
        flushChangeLines() {
            (this.deleteBuffer.moveLinesTo(this.lines), this.insertBuffer.moveLinesTo(this.lines));
        }
        align(e) {
            let t = e[0],
                n = e[1];
            if (
                n.includes(`
`)
            ) {
                let e = n.split(`
`),
                    r = e.length - 1;
                e.forEach((e, n) => {
                    if (n === 0) {
                        let n = new Gr(t, e);
                        this.deleteBuffer.isLineEmpty() && this.insertBuffer.isLineEmpty()
                            ? (this.flushChangeLines(), this.pushDiffCommonLine(n))
                            : (this.pushDiffChangeLines(n), this.flushChangeLines());
                    } else
                        n < r
                            ? this.pushDiffCommonLine(new Gr(t, e))
                            : e.length !== 0 && this.pushDiffChangeLines(new Gr(t, e));
                });
            } else this.pushDiffChangeLines(e);
        }
        getLines() {
            return (this.flushChangeLines(), this.lines);
        }
    };
function Pi(e, t) {
    let n = new Mi(Hr, t),
        r = new Mi(Ur, t),
        i = new Ni(n, r);
    return (
        e.forEach((e) => {
            switch (e[0]) {
                case Hr:
                    n.align(e);
                    break;
                case Ur:
                    r.align(e);
                    break;
                default:
                    i.align(e);
            }
        }),
        i.getLines()
    );
}
function Fi(e, t) {
    if (t) {
        let t = e.length - 1;
        return e.some(
            (e, n) =>
                e[0] === Wr &&
                (n !== t ||
                    e[1] !==
                        `
`),
        );
    }
    return e.some((e) => e[0] === Wr);
}
function Ii(e, t, n) {
    if (e !== t && e.length !== 0 && t.length !== 0) {
        let r =
                e.includes(`
`) ||
                t.includes(`
`),
            [i, a] = Li(r ? `${e}\n` : e, r ? `${t}\n` : t, !0, n);
        if (Fi(i, r)) {
            let e = bi(n);
            return wi(Pi(i, e.changeColor), a, e);
        }
    }
    return Ti(
        e.split(`
`),
        t.split(`
`),
        n,
    );
}
function Li(e, t, n, r) {
    let [i, a] = Ai(e, t, r);
    return (Yr(i), [i, a]);
}
function Ri(e, t) {
    let { commonColor: n } = bi(t);
    return n(e);
}
var {
        AsymmetricMatcher: zi,
        DOMCollection: Bi,
        DOMElement: Vi,
        Immutable: Hi,
        ReactElement: Ui,
        ReactTestComponent: Wi,
    } = Bt,
    Gi = [Wi, Ui, Vi, Bi, Hi, zi, Bt.Error],
    Ki = { maxDepth: 20, plugins: Gi },
    qi = { callToJSON: !1, maxDepth: 8, plugins: Gi },
    Ji = (e, t) => t;
function Yi(e, t, n, r = Ji) {
    if (Object.is(e, t)) return ``;
    let i = Oi(e),
        a = i,
        o = !1;
    if (i === `object` && typeof e.asymmetricMatch == `function`) {
        if (e.$$typeof !== Symbol.for(`jest.asymmetricMatcher`) || typeof e.getExpectedType != `function`) return;
        ((a = e.getExpectedType()), (o = a === `string`));
    }
    if (a !== Oi(t)) {
        let { aAnnotation: i, aColor: a, aIndicator: o, bAnnotation: s, bColor: c, bIndicator: l } = bi(n),
            u = na(qi, n),
            d = zt(e, u),
            f = zt(t, u),
            p = 1e5;
        function m(e) {
            return e.length <= p ? e : `${e.slice(0, p)}...`;
        }
        return (
            (d = r(`expected`, m(d))),
            (f = r(`actual`, m(f))),
            `${`${a(`${o} ${i}:`)}\n${d}`}\n\n${`${c(`${l} ${s}:`)}\n${f}`}`
        );
    }
    if (!o)
        switch (i) {
            case `string`:
                return Ti(
                    e.split(`
`),
                    t.split(`
`),
                    n,
                );
            case `boolean`:
            case `number`:
                return Zi(e, t, n, r);
            case `map`:
                return ea(Qi(e), Qi(t), n, r);
            case `set`:
                return ea($i(e), $i(t), n, r);
            default:
                return ea(e, t, n, r);
        }
}
function Xi(e) {
    return (t, n) => ((e[t] = n), n);
}
function Zi(e, t, n, r = Ji) {
    let i = r(`expected`, zt(e, Ki)),
        a = r(`actual`, zt(t, Ki));
    return i === a
        ? ``
        : Ti(
              i.split(`
`),
              a.split(`
`),
              n,
          );
}
function Qi(e) {
    return new Map(Array.from(e.entries()).sort());
}
function $i(e) {
    return new Set(Array.from(e.values()).sort());
}
function ea(e, t, n, r = Ji) {
    let i,
        a = !1;
    try {
        i = ra(e, t, na(Ki, n), n, r);
    } catch {
        a = !0;
    }
    let o = Ri(ii, n);
    return (
        (i === void 0 || i === o) && ((i = ra(e, t, na(qi, n), n, r)), i !== o && !a && (i = `${Ri(ai, n)}\n\n${i}`)), i
    );
}
function ta(e) {
    return na(Ki, e);
}
function na(e, t) {
    let { compareKeys: n, printBasicPrototype: r, maxDepth: i } = bi(t);
    return { ...e, compareKeys: n, printBasicPrototype: r, maxDepth: i ?? e.maxDepth };
}
function ra(e, t, n, r, i = Ji) {
    let a = { ...n, indent: 0 },
        o = zt(e, a),
        s = zt(t, a);
    if (o === s) return Ri(ii, r);
    {
        let a = i(`expected`, zt(e, n)),
            c = i(`actual`, zt(t, n));
        return Ei(
            a.split(`
`),
            c.split(`
`),
            o.split(`
`),
            s.split(`
`),
            r,
        );
    }
}
var ia = 2e4;
function aa(e) {
    return un(e) === `Object` && typeof e.asymmetricMatch == `function`;
}
function oa(e, t) {
    let n = un(e);
    return n === un(t) && (n === `Object` || n === `Array`);
}
function sa(e, t, n, r) {
    let { aAnnotation: i, bAnnotation: a } = bi(n);
    if (
        typeof t == `string` &&
        typeof e == `string` &&
        t.length > 0 &&
        e.length > 0 &&
        t.length <= ia &&
        e.length <= ia &&
        t !== e
    ) {
        if (
            t.includes(`
`) ||
            e.includes(`
`)
        )
            return Ii(t, e, n);
        let [r] = Li(t, e),
            o = r.some((e) => e[0] === Wr),
            s = pa(i, a);
        return `${s(i) + _a(va(r, Hr, o))}\n${s(a) + ga(va(r, Ur, o))}`;
    }
    let o = mn(t, { forceWritable: !0 }),
        { replacedExpected: s, replacedActual: c } = ca(mn(e, { forceWritable: !0 }), o);
    return Yi(s, c, n, r ? Xi(r) : Ji);
}
function ca(e, t, n = new WeakSet(), r = new WeakSet()) {
    if (e instanceof Error && t instanceof Error && e.cause !== void 0 && t.cause === void 0)
        return (delete e.cause, { replacedActual: e, replacedExpected: t });
    if (aa(t)) {
        let i = ua(t, e);
        return i === void 0 ? { replacedActual: e, replacedExpected: t } : ca(e, i, n, r);
    }
    if (aa(e)) {
        let i = ua(e, t);
        return i === void 0 ? { replacedActual: e, replacedExpected: t } : ca(i, t, n, r);
    }
    return (
        e === t ||
            !oa(e, t) ||
            n.has(e) ||
            r.has(t) ||
            (n.add(e),
            r.add(t),
            fn(t).forEach((i) => {
                let a = t[i],
                    o = e[i];
                if (aa(a)) {
                    if (a.asymmetricMatch(o)) {
                        t[i] = o;
                        return;
                    }
                } else if (aa(o)) {
                    if (o.asymmetricMatch(a)) {
                        e[i] = a;
                        return;
                    }
                } else if (!oa(o, a)) return;
                let s = ca(o, a, n, r);
                (s.replacedActual !== o && (e[i] = s.replacedActual),
                    s.replacedExpected !== a && (t[i] = s.replacedExpected));
            })),
        { replacedActual: e, replacedExpected: t }
    );
}
function la(e) {
    if (!aa(e)) return !1;
    let t = e.toString();
    return t === `ObjectContaining` || t === `ArrayContaining`;
}
function ua(e, t) {
    if (!la(e) || e.asymmetricMatch(t)) return;
    let n = e.sample;
    if (e.toString() === `ArrayContaining`) return Array.isArray(n) && Array.isArray(t) ? da(e, n, t) : void 0;
    if (un(n) === `Object` && un(t) === `Object`) {
        let e = Object.create(Object.getPrototypeOf(t), Object.getOwnPropertyDescriptors(t));
        return Object.defineProperties(e, Object.getOwnPropertyDescriptors(n));
    }
}
function da(e, t, n) {
    let r = (t, n) => Object.create(e, { sample: { value: [n] } }).asymmetricMatch(t),
        i = [],
        a = [];
    for (let e of t) r(n, e) ? i.push(e) : a.push(e);
    let o = n.map((e, t) => t).filter((e) => !r(i, n[e])),
        s = [...n];
    for (let e of a) {
        let t = o.findIndex((t) => fa(e, n[t]));
        t === -1 ? s.push(e) : (s[o.splice(t, 1)[0]] = e);
    }
    return s;
}
function fa(e, t) {
    return aa(e) ? la(e) && oa(t, e.sample) : oa(t, e);
}
function pa(...e) {
    let t = e.reduce((e, t) => (t.length > e ? t.length : e), 0);
    return (e) => `${e}: ${` `.repeat(t - e.length)}`;
}
var ma = `·`;
function ha(e) {
    return e.replace(/\s+$/gm, (e) => ma.repeat(e.length));
}
function ga(e) {
    return v.red(ha(K(e)));
}
function _a(e) {
    return v.green(ha(K(e)));
}
function va(e, t, n) {
    return e.reduce((e, r) => e + (r[0] === Wr ? r[1] : r[0] === t ? (n ? v.inverse(r[1]) : r[1]) : ``), ``);
}
function ya(e, t, n = new WeakSet()) {
    if (!e || typeof e != `object`) return { message: String(e) };
    let r = e;
    if (r.showDiff || (r.showDiff === void 0 && r.expected !== void 0 && r.actual !== void 0)) {
        let e = { ...t, ...r.diffOptions };
        ((r.diff = sa(r.actual, r.expected, e, r)), (r.expected = ba(r.expected, e)), (r.actual = ba(r.actual, e)));
    }
    try {
        !n.has(r) && typeof r.cause == `object` && (n.add(r), (r.cause = ya(r.cause, t, n)));
    } catch {}
    try {
        return zn(r);
    } catch (e) {
        return zn(Error(`Failed to fully serialize error: ${e?.message}\nInner error message: ${r?.message}`));
    }
}
function ba(e, t) {
    return typeof e == `string` ? e : zt(e, ta(t));
}
var xa = class extends Error {
        message;
        note;
        code = `VITEST_PENDING`;
        taskId;
        constructor(e, t, n) {
            (super(e), (this.message = e), (this.note = n), (this.taskId = t.id));
        }
    },
    Sa = class extends Error {
        name = `TestRunAbortError`;
        reason;
        constructor(e, t) {
            (super(e), (this.reason = t));
        }
    },
    Ca = class extends Error {
        name = `TestTimeoutError`;
    },
    wa = class extends Error {
        name = `HookTimeoutError`;
    },
    Ta = class extends Error {
        name = `FixtureDependencyError`;
    },
    Ea = class extends Error {
        name = `FixtureAccessError`;
    },
    Da = class extends Error {
        name = `FixtureParseError`;
    },
    Oa = class extends Error {
        name = `TestSyntaxError`;
        constructor(e) {
            (super(e), Object.defineProperty(this, '__vitest_test_syntax_error__', { value: !0, enumerable: !1 }));
        }
    },
    ka = new WeakMap(),
    Aa = new WeakMap(),
    ja = new WeakMap();
function Ma(e, t) {
    ka.set(e, t);
}
function Na(e, t) {
    Aa.set(e, t);
}
function Pa(e) {
    return Aa.get(e);
}
function Fa(e, t) {
    ja.set(e, t);
}
function Ia(e) {
    return ja.get(e);
}
var La = Symbol.for(`VITEST_FIXTURE_STACK_TRACE`),
    Ra = class e {
        _suiteContexts;
        _overrides = new WeakMap();
        _registrations;
        static _definitions = [];
        static _builtinFixtures = [`task`, `signal`, `onTestFailed`, `onTestFinished`, `skip`, `annotate`, `bench`];
        static _fixtureOptionKeys = [`auto`, `injected`, `scope`];
        static _fixtureScopes = [`test`, `file`, `worker`];
        static _workerContextSuite = { type: `worker` };
        static clearDefinitions() {
            e._definitions.length = 0;
        }
        static getWorkerContexts() {
            return e._definitions.map((e) => e.getWorkerContext());
        }
        static getFileContexts(t) {
            return e._definitions.map((e) => e.getFileContext(t));
        }
        static isFixtureOptions(t) {
            return cn(t) && Object.keys(t).some((t) => e._fixtureOptionKeys.includes(t));
        }
        constructor(t) {
            ((this._registrations = t ?? new Map()), (this._suiteContexts = new WeakMap()), e._definitions.push(this));
        }
        extend(t, n) {
            let { suite: r } = Mo(),
                i = !r || r.file === r,
                a = this.parseUserFixtures(t, n, i);
            return new e(a);
        }
        get(e) {
            let t = e;
            for (; t;) {
                let e = this._overrides.get(t);
                if (e) return e;
                if (t === t.file) break;
                t = t.suite || t.file;
            }
            return this._registrations;
        }
        override(e, t) {
            let { suite: n, file: r } = Mo(),
                i = n || r,
                a = !n || n.file === n,
                o = new Map(this.get(i)),
                s = this.parseUserFixtures(e, t, a, o);
            a ? (this._registrations = s) : this._overrides.set(i, s);
        }
        getFileContext(e) {
            return (
                this._suiteContexts.has(e) || this._suiteContexts.set(e, Object.create(null)),
                this._suiteContexts.get(e)
            );
        }
        getWorkerContext() {
            return (
                this._suiteContexts.has(e._workerContextSuite) ||
                    this._suiteContexts.set(e._workerContextSuite, Object.create(null)),
                this._suiteContexts.get(e._workerContextSuite)
            );
        }
        parseUserFixtures(t, n, r, i = new Map(this._registrations)) {
            let a = [];
            Object.entries(n).forEach(([n, o]) => {
                let s, c, l;
                Array.isArray(o) && o.length >= 2 && e.isFixtureOptions(o[1])
                    ? ((l = o[1]),
                      (s = { auto: l.auto ?? !1, scope: l.scope ?? `test`, injected: l.injected ?? !1 }),
                      (c = s.injected ? (t.injectValue?.(n) ?? o[0]) : o[0]))
                    : (c = o);
                let u = i.get(n);
                (u && s
                    ? (u.scope !== s.scope &&
                          a.push(new Ta(`The "${n}" fixture was already registered with a "${s.scope}" scope.`)),
                      u.auto !== s.auto &&
                          a.push(new Ta(`The "${n}" fixture was already registered as { auto: ${s.auto} }.`)))
                    : u
                      ? (s = { auto: u.auto, scope: u.scope, injected: u.injected })
                      : (s ||= { auto: !1, injected: !1, scope: `test` }),
                    s.scope &&
                        !e._fixtureScopes.includes(s.scope) &&
                        a.push(new Ta(`The "${n}" fixture has unknown scope "${s.scope}".`)),
                    !r &&
                        s.scope !== `test` &&
                        a.push(
                            new Ta(
                                `The "${n}" fixture cannot be defined with a ${s.scope} scope${!l?.scope && u?.scope ? ` (inherited from the base fixture)` : ``} inside the describe block. Define it at the top level of the file instead.`,
                            ),
                        ));
                let d = Ua(c) ? eo(c) : new Set(),
                    f = {
                        name: n,
                        value: c,
                        auto: s.auto ?? !1,
                        injected: s.injected ?? !1,
                        scope: s.scope ?? `test`,
                        deps: d,
                        parent: u,
                    };
                (Ua(c) && Object.assign(c, { [La]: Error(`STACK_TRACE_ERROR`) }),
                    i.set(n, f),
                    f.scope === `worker` && (t.pool === `vmThreads` || t.pool === `vmForks`) && (f.scope = `file`));
            });
            for (let t of i.values())
                for (let n of t.deps) {
                    if (e._builtinFixtures.includes(n)) continue;
                    let r = i.get(n);
                    r
                        ? n === t.name && !t.parent
                            ? a.push(
                                  new Ta(
                                      `The "${t.name}" fixture depends on itself, but does not have a base implementation.`,
                                  ),
                              )
                            : e._fixtureScopes.indexOf(t.scope) > e._fixtureScopes.indexOf(r.scope) &&
                              a.push(
                                  new Ta(
                                      `The ${t.scope} "${t.name}" fixture cannot depend on a ${r.scope} fixture "${r.name}".`,
                                  ),
                              )
                        : a.push(new Ta(`The "${t.name}" fixture depends on unknown fixture "${n}".`));
                }
            if (a.length === 1) throw a[0];
            if (a.length > 1) throw AggregateError(a, `Cannot resolve user fixtures. See errors for more information.`);
            return i;
        }
    },
    za = new WeakMap(),
    Ba = new WeakMap();
function Va(e, t) {
    let n = Mo(),
        r = t?.suite || n.suite || n.file;
    return async (n) => {
        let i = n || t?.context;
        if (!i) return (t?.suiteHook && Ya(e, t.suiteHook, t.stackTraceError), e({}));
        let a = t?.fixtures || Pa(i);
        if (!a) return e(i);
        let o = a.get(r);
        if (!o.size) return e(i);
        let s = [],
            c = eo(e);
        for (let e of o.values()) (Ha(e, t) || c.has(e.name)) && s.push(e);
        if (!s.length) return e(i);
        za.has(i) || za.set(i, []);
        let l = za.get(i),
            u = Ja(s, o);
        if (!u.length) return e(i);
        if (t?.suiteHook) {
            let e = u.filter((e) => e.scope === `test`);
            if (e.length > 0) {
                let n = e.map((e) => `"${e.name}"`).join(`, `),
                    r = new Ta(
                        `Test-scoped fixtures cannot be used inside ${t.suiteHook} hook. The following fixtures are test-scoped: ${n}. Use { scope: 'file' } or { scope: 'worker' } fixtures instead, or move the logic to ${{ aroundAll: `aroundEach`, beforeAll: `beforeEach`, afterAll: `afterEach` }[t.suiteHook]} hook.`,
                    );
                throw (
                    t.stackTraceError?.stack &&
                        (r.stack = r.message + t.stackTraceError.stack.replace(t.stackTraceError.message, ``)),
                    r
                );
            }
        }
        Ba.has(i) || Ba.set(i, new WeakSet());
        let d = Ba.get(i);
        for (let e of u)
            if (e.scope === `test`) {
                if (d.has(e)) continue;
                d.add(e);
                try {
                    i[e.name] = await Wa(e, i, l);
                } catch (t) {
                    throw (d.delete(e), t);
                }
                l.push(() => {
                    d.delete(e);
                });
            } else {
                let t = await Ka(a, r, e);
                i[e.name] = t;
            }
        return e(i);
    };
}
function Ha(e, t) {
    return !(!e.auto || (t?.suiteHook && e.scope === `test`));
}
function Ua(e) {
    return typeof e == `function`;
}
function Wa(e, t, n) {
    return Ua(e.value) ? qa(e.value, e.name, t, n) : e.value;
}
var Ga = new WeakMap();
async function Ka(e, t, n) {
    let r = e.getWorkerContext(),
        i = e.getFileContext(t.file),
        a = n.scope === `worker` ? r : i;
    if (!Ua(n.value)) return ((a[n.name] = n.value), n.value);
    if (n.name in a) return a[n.name];
    if (Ga.has(n)) return Ga.get(n);
    za.has(a) || za.set(a, []);
    let o = za.get(a),
        s = qa(n.value, n.name, n.scope === `file` ? { ...r, ...i } : a, o)
            .then((e) => ((a[n.name] = e), e))
            .finally(() => {
                Ga.delete(n);
            });
    return (Ga.set(n, s), s);
}
async function qa(e, t, n, r) {
    let i = vn(),
        a = La in e && e[La] instanceof Error ? e[La] : void 0,
        o = !1,
        s = e(n, async (e) => {
            ((o = !0), i.resolve(e));
            let t = vn();
            (r.push(async () => {
                (t.resolve(), await s);
            }),
                await t);
        })
            .then(() => {
                if (!o) {
                    let e = Error(
                        `Fixture "${t}" returned without calling "use". Make sure to call "use" in every code path of the fixture function.`,
                    );
                    (a?.stack && (e.stack = e.message + a.stack.replace(a.message, ``)), i.reject(e));
                }
            })
            .catch((e) => {
                if (!o) i.reject(e);
                else throw e;
            });
    return i;
}
function Ja(e, t, n = new Set(), r = []) {
    return (
        e.forEach((e) => {
            if (!r.includes(e)) {
                if (!Ua(e.value) || !e.deps) r.push(e);
                else {
                    if (n.has(e)) {
                        if (e.parent) e = e.parent;
                        else
                            throw Error(
                                `Circular fixture dependency detected: ${e.name} <- ${[...n]
                                    .reverse()
                                    .map((e) => e.name)
                                    .join(` <- `)}`,
                            );
                    }
                    (n.add(e),
                        Ja(
                            Array.from(e.deps, (n) => (n === e.name ? e.parent : t.get(n))).filter((e) => !!e),
                            t,
                            n,
                            r,
                        ),
                        r.push(e),
                        n.clear());
                }
            }
        }),
        r
    );
}
function Ya(e, t, n) {
    let r = eo(e, { sourceError: n, suiteHook: t });
    if (r.size) {
        let e = new Ea(
            `The ${t} hook uses fixtures "${[...r].join(`", "`)}", but has no access to context. Did you forget to call it as "test.${t}()" instead of "${t}()"?\nIf you used internal "suite" task as the first argument previously, access it in the second argument instead. See https://vitest.dev/guide/test-context#suite-level-hooks`,
        );
        throw (n && (e.stack = n.stack?.replace(n.message, e.message)), e);
    }
}
var Xa = Symbol(`$vitest:fixture-props`),
    Za = Symbol(`$vitest:fixture-prop-names`);
function Qa(e, t) {
    Object.defineProperty(e, Xa, { value: t, enumerable: !1 });
}
function $a(e, t) {
    return ((e[Za] = t), t);
}
function eo(e, { sourceError: t, suiteHook: n } = {}) {
    if (Za in e) return e[Za];
    let { index: r = 0, original: i = e } = Xa in e ? e[Xa] : {},
        a = on(i.toString());
    /__async\((?:this|null), (?:null|arguments|\[[_0-9, ]*\]), function\*/.test(a) &&
        (a = a.split(/__async\((?:this|null),/)[1]);
    let o = a.match(/[^(]*\(([^)]*)/);
    if (!o) return $a(e, new Set());
    let s = to(o[1]);
    if (!s.length) return $a(e, new Set());
    let c = s[r];
    if (!c) return $a(e, new Set());
    if (!(c[0] === `{` && c.endsWith(`}`))) {
        let e = xn(r + 1),
            i = new Da(
                `The ${e} argument inside a fixture must use object destructuring pattern, e.g. ({ task } => {}). Instead, received "${c}".${n ? ` If you used internal "suite" task as the ${e} argument previously, access it in the ${xn(r + 2)} argument instead.` : ``}`,
            );
        throw (t && (i.stack = t.stack?.replace(t.message, i.message)), i);
    }
    let l = to(c.slice(1, -1).replace(/\s/g, ``)).map((e) => e.replace(/:.*|=.*/g, ``)),
        u = l.at(-1);
    if (u && u.startsWith(`...`)) {
        let e = new Da(`Rest parameters are not supported in fixtures, received "${u}".`);
        throw (t && (e.stack = t.stack?.replace(t.message, e.message)), e);
    }
    return $a(e, new Set(l));
}
function to(e) {
    let t = [],
        n = [],
        r = 0;
    for (let i = 0; i < e.length; i++)
        if (e[i] === `{` || e[i] === `[`) n.push(e[i] === `{` ? `}` : `]`);
        else if (e[i] === n.at(-1)) n.pop();
        else if (!n.length && e[i] === `,`) {
            let n = e.substring(r, i).trim();
            (n && t.push(n), (r = i + 1));
        }
    let i = e.substring(r).trim();
    return (i && t.push(i), t);
}
var no = new Set();
function ro() {
    return no;
}
var io = Symbol(`kChainableContext`);
function ao(e) {
    return e?.[io];
}
function oo(e, t, n) {
    function r(n) {
        let i = function (...e) {
            return t.apply(n, e);
        };
        (Object.assign(i, t),
            Object.defineProperty(i, io, {
                value: {
                    withContext: () => i.bind(n),
                    extendContext: (e) => r({ ...n, ...e }),
                    getFixtures: () => n.fixtures,
                    setContext: (e, t) => {
                        n[e] = t;
                    },
                    mergeContext: (e) => {
                        Object.assign(n, e);
                    },
                },
                enumerable: !1,
            }));
        for (let t of e)
            Object.defineProperty(i, t, {
                get() {
                    return r({ ...n, [t]: !0 });
                },
            });
        return i;
    }
    let i = r(n ?? {});
    return (Object.defineProperty(i, 'fn', { value: t, enumerable: !1 }), i);
}
function so() {
    return jo().config.hookTimeout;
}
var co = Symbol.for(`VITEST_CLEANUP_TIMEOUT`),
    lo = Symbol.for(`VITEST_CLEANUP_STACK_TRACE`),
    uo = Symbol.for(`VITEST_AROUND_TIMEOUT`),
    fo = Symbol.for(`VITEST_AROUND_STACK_TRACE`);
function po(e, t = so()) {
    q(e, `"beforeAll" callback`, [`function`]);
    let n = Error(`STACK_TRACE_ERROR`),
        r = ao(this);
    return Mo().on(`beforeAll`, Object.assign(is(yo(`beforeAll`, e, r, n), t, !0, n), { [co]: t, [lo]: n }));
}
function mo(e, t) {
    q(e, `"afterAll" callback`, [`function`]);
    let n = ao(this),
        r = Error(`STACK_TRACE_ERROR`);
    return Mo().on(`afterAll`, is(yo(`afterAll`, e, n, r), t ?? so(), !0, r));
}
function ho(e, t = so()) {
    q(e, `"beforeEach" callback`, [`function`]);
    let n = Error(`STACK_TRACE_ERROR`);
    return Mo().on(
        `beforeEach`,
        Object.assign(
            is((t, n) => Va(e, { suite: n })(t), t ?? so(), !0, n, ss),
            { [co]: t, [lo]: n },
        ),
    );
}
function go(e, t) {
    return (
        q(e, `"afterEach" callback`, [`function`]),
        Mo().on(
            `afterEach`,
            is((t, n) => Va(e, { suite: n })(t), t ?? so(), !0, Error(`STACK_TRACE_ERROR`), ss),
        )
    );
}
function _o(e, t) {
    q(e, `"aroundAll" callback`, [`function`]);
    let n = Error(`STACK_TRACE_ERROR`),
        r = t ?? so(),
        i = ao(this);
    return Mo().on(`aroundAll`, Object.assign(yo(`aroundAll`, e, i, n, 1), { [uo]: r, [fo]: n }));
}
function vo(e, t) {
    q(e, `"aroundEach" callback`, [`function`]);
    let n = Error(`STACK_TRACE_ERROR`),
        r = t ?? so();
    return Mo().on(
        `aroundEach`,
        Object.assign(
            (t, n, r) => {
                let i = (n) => e(t, n, r);
                return (Qa(i, { index: 1, original: e }), Va(i, { suite: r })(n));
            },
            { [uo]: r, [fo]: n },
        ),
    );
}
function yo(e, t, n, r, i = 0) {
    return (...a) => {
        let o = a.at(-1),
            s = a.slice(0, -1),
            c = (e) => t(...s, e, o);
        Qa(c, { index: i, original: t });
        let l = n?.getFixtures(),
            u = l?.getFileContext(o.file);
        return Va(c, { suiteHook: e, fixtures: l, context: u, stackTraceError: r })();
    };
}
function bo(e, t) {
    let n;
    try {
        n = t.stack;
    } catch {
        return;
    }
    if (n) return jr(n, { ignoreStackEntries: [] }).find((t) => t.file === e);
}
function xo(e, t) {
    if (!e.strictTags) return;
    let n = new Set(e.tags.map((e) => e.name));
    for (let r of t) if (!n.has(r)) throw So(e.tags, r);
}
function So(e, t, n = `tag`) {
    throw e.length
        ? Error(
              `The ${n} "${t}" is not defined in the configuration. Available tags are:\n${e.map(
                  (e) => `- ${e.name}${e.description ? `: ${e.description}` : ``}`,
              ).join(`
`)}`,
          )
        : Error(
              `The Vitest config doesn't define any "tags", cannot apply "${t}" ${n} for this test. See: https://vitest.dev/guide/test-tags`,
          );
}
var Co = zo(),
    wo = Vo(function (e, t, n) {
        Mo().test.fn.call(this, Ho(e), t, n);
    }),
    To = Co,
    Eo = wo,
    Do,
    Oo,
    ko;
function Ao(e, t) {
    if (!e)
        throw Error(`Vitest failed to find ${t}. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues
`);
}
function jo() {
    Ao(Do, `the runner`);
}
function Mo() {
    let e = ts.currentSuite || Oo;
    return (Ao(e, `the current suite`), e);
}
function No() {
    return { beforeAll: [], afterAll: [], beforeEach: [], afterEach: [], aroundEach: [], aroundAll: [] };
}
var Po = 1 / 0;
function Fo(e, t) {
    for (let n in t) t[n] !== void 0 && (e[n] = t[n]);
    return e;
}
function Io(e, t) {
    if (typeof t == `object` && t)
        throw TypeError(
            `Signature "test(name, fn, { ... })" was deprecated in Vitest 3 and removed in Vitest 4. Please, provide options as a second argument instead.`,
        );
    let n = {},
        r;
    if ((typeof t == `number` ? (n = { timeout: t }) : typeof e == `object` && (n = e), typeof e == `function`)) {
        if (typeof t == `function`)
            throw TypeError(`Cannot use two functions as arguments. Please use the second argument for options.`);
        r = e;
    } else typeof t == `function` && (r = t);
    return { options: n, handler: r };
}
function Lo(e, t = () => {}, n, r, i) {
    let a = [],
        o;
    d(!0);
    let s = function (e = ``, t = {}) {
            let n = ts.currentSuite?.suite,
                r = Sn([...((n ?? ts.currentSuite?.file)?.tags || []), ...sn(t.tags)]),
                o = r
                    .map((e) => {
                        let t = Do.config.tags?.find((t) => t.name === e);
                        if (!t && Do.config.strictTags) throw So(Do.config.tags, e);
                        return t;
                    })
                    .filter((e) => e != null)
                    .sort((e, t) => (t.priority ?? Po) - (e.priority ?? Po))
                    .reduce((e, t) => {
                        let { name: n, description: r, priority: i, meta: a, ...o } = t;
                        return (Fo(e, o), a && (e.meta = Object.assign(e.meta ?? Object.create(null), a)), e);
                    }, {}),
                s = t.meta,
                c = ts.currentSuite?.options;
            t = Fo({ ...c, ...o }, t);
            let l = t.timeout ?? Do.config.testTimeout,
                u = n?.meta,
                d = o.meta,
                f = Object.create(null);
            (d && Object.assign(f, d), u && Object.assign(f, u), s && Object.assign(f, s));
            let p = {
                    id: ``,
                    name: e,
                    fullName: Vr([n?.fullName ?? ts.currentSuite?.file?.fullName, e]),
                    fullTestName: Vr([n?.fullTestName, e]),
                    suite: n,
                    each: t.each,
                    fails: t.fails,
                    context: void 0,
                    type: `test`,
                    file: n?.file ?? ts.currentSuite?.file,
                    timeout: l,
                    retry: t.retry ?? Do.config.retry,
                    repeats: t.repeats ?? Do.config.repeats,
                    mode: t.only ? `only` : t.skip ? `skip` : t.todo ? `todo` : `run`,
                    meta: f,
                    annotations: [],
                    artifacts: [],
                    benchmarks: [],
                    tags: r,
                },
                m = t.handler;
            (p.mode === `run` && !m && (p.mode = `todo`),
                (t.concurrent ?? Do.config.sequence.concurrent) && (p.concurrent = !0),
                (p.shuffle = i?.shuffle));
            let h = us(p, Do);
            (Object.defineProperty(p, 'context', { value: h, enumerable: !1 }), Na(h, t.fixtures ?? new Ra()));
            let g = Error.stackTraceLimit;
            Error.stackTraceLimit = 10;
            let _ = Error(`STACK_TRACE_ERROR`);
            if (
                ((Error.stackTraceLimit = g),
                m &&
                    Ma(
                        p,
                        is(as(Ro(Va(m, { context: h }), p), h), l, !1, _, (e, t) => ss([h], t)),
                    ),
                Do.config.includeTaskLocation)
            ) {
                let e = bo(ko, _);
                e && (p.location = { line: e.line, column: e.column });
            }
            return (a.push(p), p);
        },
        c = Vo(function (e, t, n) {
            let { options: r, handler: i } = Io(t, n),
                a = this.concurrent ?? r?.concurrent;
            a != null && (r.concurrent = a);
            let o = s(Ho(e), { ...Fo({ ...this }, r), handler: i });
            o.type = `test`;
        }),
        l = {
            type: `collector`,
            name: e,
            mode: n,
            suite: o,
            options: i,
            test: c,
            file: o.file,
            tasks: a,
            collect: p,
            task: s,
            clear: f,
            on: u,
        };
    function u(e, ...t) {
        Ia(o)[e].push(...t);
    }
    function d(t) {
        typeof i == `number` && (i = { timeout: i });
        let a = ts.currentSuite?.suite,
            s = a ?? ts.currentSuite?.file,
            c = sn(i?.tags);
        (xo(Do.config, c),
            (o = {
                id: ``,
                type: `suite`,
                name: e,
                fullName: Vr([a?.fullName ?? ts.currentSuite?.file?.fullName, e]),
                fullTestName: Vr([a?.fullTestName, e]),
                suite: a,
                mode: n,
                each: r,
                file: a?.file ?? ts.currentSuite?.file,
                shuffle: i?.shuffle,
                tasks: [],
                meta: i?.meta ?? Object.create(null),
                concurrent: i?.concurrent,
                tags: Sn([...(s?.tags || []), ...c]),
            }),
            Fa(o, No()));
    }
    function f() {
        ((a.length = 0), d(!1));
    }
    async function p(e) {
        if (!e) throw TypeError(`File is required to collect tasks.`);
        t && (await rs(l, () => t(c)));
        let n = [],
            r = !1,
            i = !1;
        for (let t of a) {
            let a = t.type === `collector` ? await t.collect(e) : t;
            (n.push(a),
                (a.mode === `only` || (a.type === `suite` && a.containsOnly)) && (r = !0),
                (a.type === `test` || (a.type === `suite` && a.containsTest)) && (i = !0));
        }
        return ((o.tasks = n), (o.containsOnly = r), (o.containsTest = i), o);
    }
    return (ns(l), l);
}
function Ro(e, t) {
    return async (...n) => {
        let r = await e(...n);
        if (t.promises) {
            let e = (await Promise.allSettled(t.promises))
                .map((e) => (e.status === `rejected` ? e.reason : void 0))
                .filter(Boolean);
            if (e.length) throw e;
        }
        return r;
    };
}
function zo() {
    function e(e, t, n) {
        let r = ts.currentSuite || Oo,
            { options: i, handler: a } = Io(t, n),
            { meta: o, ...s } = r?.options || {};
        i = Fo({ ...s }, i);
        let c = this.shuffle ?? i.shuffle ?? r?.options?.shuffle ?? void 0;
        c != null && (i.shuffle = c);
        let l =
            (this.only ?? i.only) ? `only` : (this.skip ?? i.skip) ? `skip` : (this.todo ?? i.todo) ? `todo` : `run`;
        l === `run` && !a && (l = `todo`);
        let u = this.concurrent ?? i.concurrent;
        return (
            u != null && (i.concurrent = u),
            o && (i.meta = Object.assign(Object.create(null), o, i.meta)),
            Lo(Ho(e), a, l, this.each, i)
        );
    }
    return (
        (e.each = function (e, ...t) {
            let n = ao(this),
                r = n.withContext();
            return (
                n.setContext(`each`, !0),
                Array.isArray(e) && t.length && (e = Go(e, t)),
                (t, i, a) => {
                    let o = Ho(t),
                        s = e.every(Array.isArray),
                        { options: c, handler: l } = Io(i, a),
                        u = typeof i == `function`;
                    (e.forEach((e, t) => {
                        let n = Array.isArray(e) ? e : [e];
                        u
                            ? s
                                ? r(Uo(o, n, t), l ? () => l(...n) : void 0, c.timeout)
                                : r(Uo(o, n, t), l ? () => l(e) : void 0, c.timeout)
                            : s
                              ? r(Uo(o, n, t), c, l ? () => l(...n) : void 0)
                              : r(Uo(o, n, t), c, l ? () => l(e) : void 0);
                    }),
                        n.setContext(`each`, void 0));
                }
            );
        }),
        (e.for = function (e, ...t) {
            let n = ao(this).withContext();
            return (
                Array.isArray(e) && t.length && (e = Go(e, t)),
                (t, r, i) => {
                    let a = Ho(t),
                        { options: o, handler: s } = Io(r, i);
                    e.forEach((e, t) => {
                        n(Uo(a, sn(e), t), o, s ? () => s(e) : void 0);
                    });
                }
            );
        }),
        (e.skipIf = (e) => (e ? Co.skip : Co)),
        (e.runIf = (e) => (e ? Co : Co.skip)),
        oo([`concurrent`, `shuffle`, `skip`, `only`, `todo`], e)
    );
}
function Bo(e) {
    let t = e;
    ((t.each = function (e, ...t) {
        let n = ao(this),
            r = n.withContext();
        return (
            n.setContext(`each`, !0),
            Array.isArray(e) && t.length && (e = Go(e, t)),
            (t, i, a) => {
                let o = Ho(t),
                    s = e.every(Array.isArray),
                    { options: c, handler: l } = Io(i, a),
                    u = typeof i == `function`;
                (e.forEach((e, t) => {
                    let n = Array.isArray(e) ? e : [e];
                    u
                        ? s
                            ? r(Uo(o, n, t), l ? () => l(...n) : void 0, c.timeout)
                            : r(Uo(o, n, t), l ? () => l(e) : void 0, c.timeout)
                        : s
                          ? r(Uo(o, n, t), c, l ? () => l(...n) : void 0)
                          : r(Uo(o, n, t), c, l ? () => l(e) : void 0);
                }),
                    n.setContext(`each`, void 0));
            }
        );
    }),
        (t.for = function (e, ...t) {
            let n = ao(this).withContext();
            return (
                Array.isArray(e) && t.length && (e = Go(e, t)),
                (t, r, i) => {
                    let a = Ho(t),
                        { options: o, handler: s } = Io(r, i);
                    e.forEach((e, t) => {
                        let r = s ? (t) => s(e, t) : void 0;
                        (r && Qa(r, { index: 1, original: s }), n(Uo(a, sn(e), t), o, r));
                    });
                }
            );
        }),
        (t.skipIf = function (e) {
            return ao(this).extendContext({ skip: !!e });
        }),
        (t.runIf = function (e) {
            return ao(this).extendContext({ skip: !e });
        }));
    function n(e, t, n) {
        if (typeof e != `string`) return e;
        let r = e,
            i,
            a;
        if (
            (n === void 0
                ? typeof t == `object` && t && !Array.isArray(t) && Ra.isFixtureOptions(t)
                    ? ((i = t), (a = {}))
                    : ((i = void 0), (a = t))
                : ((i = t), (a = n)),
            typeof a == `function`)
        ) {
            let e = a,
                t = async (t, n) => {
                    let r;
                    (await n(
                        await e(t, {
                            onCleanup: (e) => {
                                if (r !== void 0)
                                    throw Error(
                                        `onCleanup can only be called once per fixture. Define separate fixtures if you need multiple cleanup functions.`,
                                    );
                                r = e;
                            },
                        }),
                    ),
                        r && (await r()));
                };
            return (Qa(t, { original: e }), i ? { [r]: [t, i] } : { [r]: t });
        }
        return i ? { [r]: [a, i] } : { [r]: a };
    }
    return (
        (t.override = function (e, t, r) {
            let i = n(e, t, r);
            return (ao(this).getFixtures().override(Do, i), this);
        }),
        (t.scoped = function (e) {
            return (
                console.warn(
                    `test.scoped() is deprecated and will be removed in future versions. Please use test.override() instead.`,
                ),
                this.override(e)
            );
        }),
        (t.extend = function (t, r, i) {
            let a = n(t, r, i),
                o = ao(this).getFixtures().extend(Do, a),
                s = Vo(function (t, n, r) {
                    e.call(this, Ho(t), n, r);
                });
            return (ao(s).mergeContext({ fixtures: o }), s);
        }),
        (t.describe = Co),
        (t.suite = Co),
        (t.beforeEach = ho),
        (t.afterEach = go),
        (t.beforeAll = po),
        (t.afterAll = mo),
        (t.aroundEach = vo),
        (t.aroundAll = _o),
        oo([`concurrent`, `skip`, `only`, `todo`, `fails`], t, { fixtures: new Ra() })
    );
}
function Vo(e) {
    return Bo(e);
}
function Ho(e) {
    return typeof e == `string` ? e : typeof e == `function` ? e.name || `<anonymous>` : String(e);
}
function Uo(e, t, n) {
    (e.includes(`%#`) || e.includes(`%$`)) &&
        (e = e
            .replace(/%%/g, `__vitest_escaped_%__`)
            .replace(/%#/g, `${n}`)
            .replace(/%\$/g, `${n + 1}`)
            .replace(/__vitest_escaped_%__/g, `%%`));
    let r = e.split(`%`).length - 1;
    e.includes(`%f`) &&
        (e.match(/%f/g) || []).forEach((n, r) => {
            if (bn(t[r]) || Object.is(t[r], -0)) {
                let t = 0;
                e = e.replace(/%f/g, (e) => (t++, t === r + 1 ? `-%f` : e));
            }
        });
    let i = { truncate: Do.config.taskTitleValueFormatTruncate },
        a = cn(t[0]);
    function o(e) {
        return e.replace(/\$([$\p{ID_Continue}.]+)/gu, (e, n) => {
            let r = /^\d+$/.test(n);
            if (!a && !r) return `$${n}`;
            let o = r ? _n(t, n) : void 0,
                s = a ? _n(t[0], n, o) : o;
            return typeof s == `string` ? (i.truncate ? Qt(s, i.truncate) : s) : Zt(s, i);
        });
    }
    let s = ``,
        c = 0;
    return (
        Wo(
            e,
            Yt,
            (e) => {
                s += c < r ? Xt([e[0], t[c++]], i) : e[0];
            },
            (e) => {
                s += o(e);
            },
        ),
        s
    );
}
function Wo(e, t, n, r) {
    let i = 0;
    for (let a of e.matchAll(t)) (i < a.index && r(e.slice(i, a.index)), n(a), (i = a.index + a[0].length));
    i < e.length && r(e.slice(i));
}
function Go(e, t) {
    let n = e
            .join(``)
            .trim()
            .replace(/ /g, ``)
            .split(`
`)
            .map((e) => e.split(`|`))[0],
        r = [];
    for (let e = 0; e < Math.floor(t.length / n.length); e++) {
        let i = {};
        for (let r = 0; r < n.length; r++) i[n[r]] = t[e * n.length + r];
        r.push(i);
    }
    return r;
}
async function Ko(e, t) {
    let n = jo(),
        r = bo(e.file.filepath, Error(`STACK_TRACE`));
    if (
        (r &&
            ((t.location = { file: r.file, line: r.line, column: r.column }),
            t.type === `internal:annotation` && (t.annotation.location = t.location)),
        Array.isArray(t.attachments))
    )
        for (let e of t.attachments) Xo(e);
    if (t.type === `internal:annotation`) return t;
    if (!n.onTestArtifactRecord) throw Error(`Test runner doesn't support test artifacts.`);
    await vs(n);
    let i = await n.onTestArtifactRecord(e, t);
    return (e.artifacts.push(i), i);
}
var qo = [];
for (let e = 65; e < 91; e++) qo.push(String.fromCharCode(e));
for (let e = 97; e < 123; e++) qo.push(String.fromCharCode(e));
for (let e = 0; e < 10; e++) qo.push(e.toString(10));
qo.push(`+`, `/`);
function Jo(e) {
    let t = ``,
        n = e.byteLength;
    for (let r = 0; r < n; r += 3)
        if (n === r + 1) {
            let n = (e[r] & 252) >> 2,
                i = (e[r] & 3) << 4;
            ((t += qo[n]), (t += qo[i]), (t += `==`));
        } else if (n === r + 2) {
            let n = (e[r] & 252) >> 2,
                i = ((e[r] & 3) << 4) | ((e[r + 1] & 240) >> 4),
                a = (e[r + 1] & 15) << 2;
            ((t += qo[n]), (t += qo[i]), (t += qo[a]), (t += `=`));
        } else {
            let n = (e[r] & 252) >> 2,
                i = ((e[r] & 3) << 4) | ((e[r + 1] & 240) >> 4),
                a = ((e[r + 1] & 15) << 2) | ((e[r + 2] & 192) >> 6),
                o = e[r + 2] & 63;
            ((t += qo[n]), (t += qo[i]), (t += qo[a]), (t += qo[o]));
        }
    return t;
}
function Yo(e, t) {
    return (
        (t = t.finally(() => {
            if (!e.promises) return;
            let n = e.promises.indexOf(t);
            n !== -1 && e.promises.splice(n, 1);
        })),
        (e.promises ||= []),
        e.promises.push(t),
        t
    );
}
function Xo(e) {
    if (e.body == null && !e.path)
        throw TypeError(`Test attachment requires "body" or "path" to be set. Both are missing.`);
    if (e.body && e.path)
        throw TypeError(`Test attachment requires only one of "body" or "path" to be set. Both are specified.`);
    if (e.path && e.bodyEncoding)
        throw TypeError(`Test attachment with "path" should not have "bodyEncoding" specified.`);
    (e.body instanceof Uint8Array && (e.body = Jo(e.body)), e.body != null && (e.bodyEncoding ??= `base64`));
}
var Zo = globalThis.performance ? globalThis.performance.now.bind(globalThis.performance) : Date.now,
    Qo = 100,
    $o = 500,
    es = class {
        startTime = Zo();
        endTime;
        timer;
        operations = new Set();
        constructor(e, t) {
            this.endTime = this.startTime + e;
            let { setTimeout: n } = Un();
            ((this.timer = n(t, e)), this.timer.unref?.());
        }
        remaining() {
            return this.endTime - Zo();
        }
        exceeded() {
            return Zo() >= this.endTime;
        }
        clear() {
            let { clearTimeout: e } = Un();
            e(this.timer);
        }
        derive() {
            return Math.max(Math.floor(this.remaining()) - Qo, 1);
        }
        track(e, t, n, r) {
            let i = { name: e, source: r, promise: t, endTime: Zo() + n };
            return (this.operations.add(i), t.finally(() => this.operations.delete(i)).catch(() => {}), t);
        }
        settle() {
            if (!this.operations.size) return;
            let e = [...this.operations],
                t = () => e.filter((e) => this.operations.has(e)),
                n = e.filter((e) => e.endTime <= this.endTime);
            if (!n.length) return Promise.resolve(e);
            let { setTimeout: r } = Un(),
                i = Math.max(...n.map((e) => e.endTime)) + $o;
            return Promise.race([
                Promise.all(n.map((e) => e.promise)).then(t),
                new Promise((e) =>
                    r(
                        () => {
                            e(t());
                        },
                        Math.max(i - Zo(), 0),
                    ),
                ),
            ]);
        }
    },
    ts = { tasks: [], currentSuite: null };
function ns(e) {
    ts.currentSuite?.tasks.push(e);
}
async function rs(e, t) {
    let n = ts.currentSuite;
    ((ts.currentSuite = e), await t(), (ts.currentSuite = n));
}
function is(e, t, n = !1, r, i) {
    return t <= 0 || t === 1 / 0
        ? e
        : function (...a) {
              let o = jo(),
                  s = o._deadline;
              return new Promise((c, l) => {
                  let u = !1,
                      d = new es(t, () => {
                          let e = d.settle();
                          e ? e.then(f, m) : f();
                      });
                  o._deadline = d;
                  function f(e) {
                      if (u) return;
                      u = !0;
                      let o = ds(n, t, r, e);
                      (i?.(a, o), l(o));
                  }
                  function p(e) {
                      ((o._deadline = s), d.clear(), d.exceeded() ? f() : ((u = !0), c(e)));
                  }
                  function m(e) {
                      u || ((u = !0), (o._deadline = s), d.clear(), l(e));
                  }
                  try {
                      let t = e(...a);
                      typeof t == `object` && t && typeof t.then == `function` ? t.then(p, m) : p(t);
                  } catch (e) {
                      m(e);
                  }
              });
          };
}
function as(e, t) {
    return function (...n) {
        let r = t.signal;
        return new Promise((t, i) => {
            let a = () => i(r.reason);
            r.addEventListener(`abort`, a, { once: !0 });
            let o = () => r.removeEventListener(`abort`, a);
            try {
                let r = e(...n);
                typeof r == `object` && r && typeof r.then == `function`
                    ? r.then(
                          (e) => {
                              (o(), t(e));
                          },
                          (e) => {
                              (o(), i(e));
                          },
                      )
                    : (o(), t(r));
            } catch (e) {
                (o(), i(e));
            }
        });
    };
}
var os = new WeakMap();
function ss([e], t) {
    e && cs(e, t);
}
function cs(e, t) {
    os.get(e)?.abort(t);
}
function ls(e) {
    if (os.get(e)?.signal.reason instanceof Sa) return;
    let t = new AbortController();
    (os.set(e, t), (e.signal = t.signal));
}
function us(e, t) {
    let n = function () {
        throw Error(`done() callback is deprecated, use promise instead`);
    };
    return (
        ls(n),
        (n.task = e),
        (n.skip = (t, n) => {
            if (t !== !1)
                throw (
                    (e.result ??= { state: `skip` }),
                    (e.result.pending = !0),
                    new xa(`test is skipped; abort execution`, e, typeof t == `string` ? t : n)
                );
        }),
        (n.annotate = (n, r, i) => {
            if (e.result && e.result.state !== `run`)
                throw Error(
                    `Cannot annotate tests outside of the test run. The test "${e.name}" finished running with the "${e.result.state}" state already.`,
                );
            let a = { message: n, type: typeof r == `object` || r === void 0 ? `notice` : r },
                o = typeof r == `object` ? r : i;
            return (
                o && ((a.attachment = o), Xo(a.attachment)),
                Yo(
                    e,
                    Ko(e, { type: `internal:annotation`, annotation: a }).then(async ({ annotation: n }) => {
                        if (!t.onTestAnnotate) throw Error(`Test runner doesn't support test annotations.`);
                        await vs(t);
                        let r = await t.onTestAnnotate(e, n);
                        return (e.annotations.push(r), r);
                    }),
                )
            );
        }),
        (n.onTestFailed = (r, i) => {
            ((e.onFailed ||= []),
                e.onFailed.push(is(r, i ?? t.config.hookTimeout, !0, Error(`STACK_TRACE_ERROR`), (e, t) => cs(n, t))));
        }),
        (n.onTestFinished = (r, i) => {
            ((e.onFinished ||= []),
                e.onFinished.push(
                    is(r, i ?? t.config.hookTimeout, !0, Error(`STACK_TRACE_ERROR`), (e, t) => cs(n, t)),
                ));
        }),
        t.extendTaskContext?.(n) || n
    );
}
function ds(e, t, n, r) {
    let i = r?.length ? ` while waiting for ${r.map((e) => e.name).join(`, `)}` : ``,
        a = r?.at(-1)?.source;
    a && (n = a);
    let o = `${e ? `Hook` : `Test`} timed out in ${t}ms${i}.\nIf this is a long-running ${e ? `hook` : `test`}, pass a timeout value as the last argument or configure it globally with "${e ? `hookTimeout` : `testTimeout`}".`,
        s = e ? new wa(o) : new Ca(o);
    return (n?.stack && (s.stack = n.stack.replace(`${n.name}: ${n.message}`, `${s.name}: ${s.message}`)), s);
}
(globalThis.performance ? globalThis.performance.now.bind(globalThis.performance) : Date.now,
    globalThis.performance ? globalThis.performance.now.bind(globalThis.performance) : Date.now,
    Date.now);
var { clearTimeout: fs, setTimeout: ps } = Un(),
    ms = new Map(),
    hs = [],
    gs = [];
function _s(e) {
    if (ms.size) {
        let t = Array.from(ms).map(([e, t]) => [e, t[0], t[1]]),
            n = e.onTaskUpdate?.(t, hs);
        (n &&
            (gs.push(n),
            n.then(
                () => gs.splice(gs.indexOf(n), 1),
                () => {},
            )),
            (hs.length = 0),
            ms.clear());
    }
}
async function vs(e) {
    (_s(e), await Promise.all(gs));
}
var ys = `__vitest_worker__`;
function bs() {
    let e = globalThis[ys];
    if (!e)
        throw Error(`Vitest failed to access its internal state.

One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues
`);
    return e;
}
function xs() {
    return typeof process < `u` && !!process.send;
}
function Ss(e, t = !1) {
    let n = [/\/vitest\/dist\//, /vitest-virtual-\w+\/dist/, /@vitest\/dist/, ...(t ? [] : [/^mock:/])];
    e.idToModuleMap.forEach((e, t) => {
        n.some((e) => e.test(t)) ||
            ((e.promise = void 0), (e.exports = void 0), (e.evaluated = !1), e.importers.clear());
    });
}
var { bind: Cs, call: ws } = Function.prototype,
    Ts = Cs.bind(ws),
    Es = Reflect.apply,
    Ds = Reflect.construct,
    Os = Reflect.deleteProperty,
    ks = Reflect.ownKeys,
    As = Object.defineProperty,
    js = Object.getOwnPropertyDescriptor,
    Ms = Object.getPrototypeOf,
    Ns = Object.setPrototypeOf,
    Ps = globalThis.WeakRef,
    Fs = Ts(Array.prototype.at),
    Is = Ts(Array.prototype.push),
    Ls = Ts(Array.prototype.shift),
    Rs = Ts(Set.prototype.add),
    zs = Ts(Set.prototype.clear),
    Bs = Ts(Set.prototype.delete),
    Vs = Ts(Set.prototype.has),
    Hs = Ts(WeakMap.prototype.get),
    Us = Ts(WeakMap.prototype.set),
    Ws = Ts(Ps.prototype.deref),
    Gs = Ts(FinalizationRegistry.prototype.register),
    Ks = Ts(String.prototype.includes);
function qs(e) {
    return typeof e == `function` && `_isMockFunction` in e && e._isMockFunction === !0;
}
var Js = new Set(),
    Ys = new Set(),
    Xs = new Set(),
    Zs = new WeakMap(),
    Qs = new FinalizationRegistry((e) => {
        (Bs(Ys, e), Bs(Xs, e));
    }),
    $s = new WeakMap(),
    ec = new WeakMap();
function tc(e, t) {
    let n = Hs(Zs, t);
    (n || ((n = new Ps(t)), Us(Zs, t, n), Gs(Qs, t, n)), Rs(e, n));
}
function nc(e, t) {
    let n = Hs(Zs, t);
    n && Bs(e, n);
}
function rc(e, t) {
    for (let n of e) {
        let r = Ws(n);
        r ? t(r) : Bs(e, n);
    }
}
function ic(e = {}) {
    let {
        originalImplementation: t,
        restore: n,
        mockImplementation: r,
        resetToMockImplementation: i,
        resetToMockName: a,
    } = e;
    n && Rs(Js, n);
    let o = xc(t),
        s = Sc(),
        c = uc({ config: o, state: s, ...e });
    (As(c, `length`, { writable: !0, enumerable: !1, value: (r || t)?.length ?? 0, configurable: !0 }),
        a && (o.mockName = c.name || `vi.fn()`),
        Us($s, c, o),
        Us(ec, s, c),
        (c._isMockFunction = !0),
        (c.getMockImplementation = () => o.onceMockImplementations[0] || o.mockImplementation));
    let l = () => {
        e.prototypeMembers?.length || dc(c, o.onceMockImplementations[0] || o.mockImplementation || t);
    };
    return (
        As(c, `mock`, { configurable: !1, enumerable: !0, writable: !1, value: s }),
        (c.mockImplementation = function (e) {
            return (tc(Xs, c), (o.mockImplementation = e), l(), c);
        }),
        (c.mockImplementationOnce = function (e) {
            return (tc(Xs, c), Is(o.onceMockImplementations, e), l(), c);
        }),
        (c.withImplementation = function (e, t) {
            tc(Xs, c);
            let n = o.mockImplementation,
                r = o.onceMockImplementations,
                i = () => {
                    ((o.mockImplementation = n), (o.onceMockImplementations = r), tc(Xs, c), l());
                };
            ((o.mockImplementation = e), (o.onceMockImplementations = []), l());
            let a = t();
            return typeof a == `object` && typeof a?.then == `function` ? a.then(() => (i(), c)) : (i(), c);
        }),
        (c.mockReturnThis = function () {
            return c.mockImplementation(function () {
                return this;
            });
        }),
        (c.mockReturnValue = function (e) {
            return c.mockImplementation(function () {
                return (new.target && Ec(`mockReturnValue`), e);
            });
        }),
        (c.mockReturnValueOnce = function (e) {
            return c.mockImplementationOnce(function () {
                return (new.target && Ec(`mockReturnValueOnce`), e);
            });
        }),
        (c.mockThrow = function (e) {
            return c.mockImplementation(function () {
                throw e;
            });
        }),
        (c.mockThrowOnce = function (e) {
            return c.mockImplementationOnce(function () {
                throw e;
            });
        }),
        (c.mockResolvedValue = function (e) {
            return c.mockImplementation(function () {
                return (new.target && Ec(`mockResolvedValue`), Promise.resolve(e));
            });
        }),
        (c.mockResolvedValueOnce = function (e) {
            return c.mockImplementationOnce(function () {
                return (new.target && Ec(`mockResolvedValueOnce`), Promise.resolve(e));
            });
        }),
        (c.mockRejectedValue = function (e) {
            return c.mockImplementation(function () {
                return (new.target && Ec(`mockRejectedValue`), Promise.reject(e));
            });
        }),
        (c.mockRejectedValueOnce = function (e) {
            return c.mockImplementationOnce(function () {
                return (new.target && Ec(`mockRejectedValueOnce`), Promise.reject(e));
            });
        }),
        (c.mockClear = function () {
            return (
                (s.calls = []),
                (s.contexts = []),
                (s.instances = []),
                (s.invocationCallOrder = []),
                (s.results = []),
                (s.settledResults = []),
                nc(Ys, c),
                c
            );
        }),
        (c.mockReset = function () {
            return (
                c.mockClear(),
                (o.mockImplementation = i ? r : void 0),
                (o.mockName = (a && c.name) || `vi.fn()`),
                (o.onceMockImplementations = []),
                nc(Xs, c),
                l(),
                c
            );
        }),
        (c.mockRestore = function () {
            return (c.mockReset(), n?.());
        }),
        (c.mockName = function (e) {
            return (typeof e == `string` && (tc(Xs, c), (o.mockName = e)), c);
        }),
        (c.getMockName = function () {
            return o.mockName || `vi.fn()`;
        }),
        Symbol.dispose && (c[Symbol.dispose] = () => c.mockRestore()),
        r ? c.mockImplementation(r) : l(),
        c
    );
}
function ac(e) {
    return e != null && qs(e) ? e : ic({ mockImplementation: e, resetToMockImplementation: !0 });
}
function oc(e, t, n) {
    (cc(e != null, `The vi.spyOn() function could not find an object to spy upon. The first argument must be defined.`),
        cc(typeof e == `object` || typeof e == `function`, `Vitest cannot spy on a primitive value.`));
    let [r, i] = sc(e, t) || [];
    cc(i || t in e, `The property "${String(t)}" is not defined on the ${typeof e}.`);
    let a = n || `value`,
        o = !1;
    a === `value` && i && i.value == null && i.get && ((a = `get`), (o = !0));
    let s;
    i ? ((s = i[a]), s == null && a === `value` && (s = e[t])) : (s = a === `value` ? e[t] : () => e[t]);
    let c = o && s ? s() : s,
        l = typeof c;
    if (
        (cc(l === `function` || (a !== `value` && s == null), `vi.spyOn() can only spy on a function. Received ${l}.`),
        qs(c))
    )
        return c;
    let u = (n) => {
            let { value: r, ...o } = i || { configurable: !0, writable: !0 };
            (a !== `value` && delete o.writable, (o[a] = n), As(e, t, o));
        },
        d = ic({
            restore: () => {
                r === e ? (i && !s ? As(e, t, i) : u(s)) : Os(e, t);
            },
            originalImplementation: c,
            resetToMockName: !0,
        });
    try {
        u(o ? () => d : d);
    } catch (n) {
        throw n instanceof TypeError &&
            Symbol.toStringTag &&
            e[Symbol.toStringTag] === `Module` &&
            (Ks(n.message, `Cannot redefine property`) ||
                Ks(n.message, `Cannot replace module namespace`) ||
                Ks(n.message, `can't redefine non-configurable property`))
            ? TypeError(
                  `Cannot spy on export "${String(t)}". Module namespace is not configurable in ESM. See: https://vitest.dev/guide/mocking/modules#mocking-a-module`,
                  { cause: n },
              )
            : n;
    }
    return d;
}
function sc(e, t) {
    let n = js(e, t);
    if (n) return [e, n];
    let r = Ms(e);
    for (; r !== null;) {
        let e = js(r, t);
        if (e) return [r, e];
        r = Ms(r);
    }
}
function cc(e, t) {
    if (!e) throw Error(t);
}
var lc = 1;
function uc({
    state: e,
    config: t,
    name: n,
    prototypeState: r,
    prototypeConfig: i,
    keepMembersImplementation: a,
    mockImplementation: o,
    prototypeMembers: s = [],
}) {
    let c = t.mockOriginal,
        l = o,
        u = n || c?.name || `Mock`,
        d = function () {},
        f = r && Hs(ec, r),
        p = {
            [u]: function (...n) {
                (tc(Ys, p[u]), f && tc(Ys, f), fc(n, e, r), pc(lc++, e, r));
                let o = { type: `incomplete`, value: void 0 },
                    l = { type: `incomplete`, value: void 0 };
                (mc(o, e, r), hc(l, e, r));
                let h = new.target ? void 0 : this,
                    [g, _] = gc(h, e, r),
                    [v, y] = _c(h, e, r),
                    b =
                        Ls(t.onceMockImplementations) ||
                        t.mockImplementation ||
                        (i && Ls(i.onceMockImplementations)) ||
                        i?.mockImplementation ||
                        c ||
                        d,
                    x,
                    S,
                    C = !1;
                try {
                    if (new.target) {
                        (s.length === 0 && dc(m, b === d ? void 0 : b), (x = Ds(b, n, new.target)));
                        for (let e of s) {
                            let t = x[e];
                            if (t !== m.prototype[e]) continue;
                            let n = qs(t),
                                r = n ? t.mock : void 0,
                                i = n ? Hs($s, t) : void 0;
                            x[e] = ic({
                                originalImplementation: a ? i?.mockOriginal : void 0,
                                prototypeState: r,
                                prototypeConfig: i,
                                keepMembersImplementation: a,
                            });
                        }
                    } else x = Es(b, this, n);
                } catch (e) {
                    throw (
                        (S = e),
                        (C = !0),
                        e instanceof TypeError &&
                            Ks(e.message, `is not a constructor`) &&
                            console.warn(
                                `[vitest] The ${p[u].getMockName()} mock did not use 'function' or 'class' in its implementation, see https://vitest.dev/api/vi#vi-spyon for examples.`,
                            ),
                        e
                    );
                } finally {
                    C
                        ? ((o.type = `throw`), (o.value = S), (l.type = `rejected`), (l.value = S))
                        : ((o.type = `return`),
                          (o.value = x),
                          new.target &&
                              ((e.contexts[v - 1] = x),
                              (e.instances[g - 1] = x),
                              y != null && r && (r.contexts[y - 1] = x),
                              _ != null && r && (r.instances[_ - 1] = x)),
                          x instanceof Promise
                              ? x.then(
                                    (e) => {
                                        ((l.type = `fulfilled`), (l.value = e));
                                    },
                                    (e) => {
                                        ((l.type = `rejected`), (l.value = e));
                                    },
                                )
                              : ((l.type = `fulfilled`), (l.value = x)));
                }
                return x;
            },
        },
        m = p[u],
        h = c || l;
    return (h && vc(m, h), m);
}
function dc(e, t) {
    let n = e.prototype;
    if (n == null) return;
    let r = t?.prototype ?? Object.prototype;
    n !== r && Ms(n) !== r && Ns(n, r);
}
function fc(e, t, n) {
    (Is(t.calls, e), n && Is(n.calls, e));
}
function pc(e, t, n) {
    (Is(t.invocationCallOrder, e), n && Is(n.invocationCallOrder, e));
}
function mc(e, t, n) {
    (Is(t.results, e), n && Is(n.results, e));
}
function hc(e, t, n) {
    (Is(t.settledResults, e), n && Is(n.settledResults, e));
}
function gc(e, t, n) {
    return [Is(t.instances, e), n && Is(n.instances, e)];
}
function _c(e, t, n) {
    return [Is(t.contexts, e), n && Is(n.contexts, e)];
}
function vc(e, t) {
    let { properties: n, descriptors: r } = bc(t);
    for (let t of n) {
        let n = r[t];
        sc(e, t) || As(e, t, n);
    }
}
var yc = new Set([`length`, `name`, `prototype`, Symbol.for(`nodejs.util.promisify.custom`)]);
function bc(e) {
    let t = [],
        n = {};
    for (; e && e !== Object.prototype && e !== Function.prototype;) {
        for (let r of ks(e)) n[r] || Vs(yc, r) || (Is(t, r), (n[r] = js(e, r)));
        e = Ms(e);
    }
    return { properties: t, descriptors: n };
}
function xc(e) {
    return { mockImplementation: void 0, mockOriginal: e, mockName: `vi.fn()`, onceMockImplementations: [] };
}
function Sc() {
    let e = {
        calls: [],
        contexts: [],
        instances: [],
        invocationCallOrder: [],
        settledResults: [],
        results: [],
        get lastCall() {
            return Fs(e.calls, -1);
        },
    };
    return e;
}
function Cc() {
    for (let e of Js) e();
    zs(Js);
}
function wc() {
    rc(Ys, (e) => e.mockClear());
}
function Tc() {
    (rc(Ys, (e) => e.mockReset()), rc(Xs, (e) => e.mockReset()));
}
function Ec(e) {
    throw TypeError(
        `Cannot use \`${e}\` when called with \`new\`. Use \`mockImplementation\` with a \`class\` keyword instead. See https://vitest.dev/api/mock#class-support for more information.`,
    );
}
var Dc = Object.defineProperty,
    Oc = (e, t, n) => (t in e ? Dc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : (e[t] = n)),
    J = (e, t) => Dc(e, `name`, { value: t, configurable: !0 }),
    kc = (e, t) => {
        for (var n in t) Dc(e, n, { get: t[n], enumerable: !0 });
    },
    Ac = (e, t, n) => Oc(e, typeof t == `symbol` ? t : t + ``, n),
    jc = {};
kc(jc, {
    addChainableMethod: () => Uu,
    addLengthGuard: () => Ou,
    addMethod: () => Nu,
    addProperty: () => Eu,
    checkError: () => Mc,
    compareByInspect: () => Gu,
    eql: () => $l,
    events: () => Su,
    expectTypes: () => Gc,
    flag: () => Y,
    getActual: () => Kc,
    getMessage: () => Kl,
    getName: () => Zu,
    getOperator: () => Xu,
    getOwnEnumerableProperties: () => qu,
    getOwnEnumerablePropertySymbols: () => Ku,
    getPathInfo: () => bu,
    hasProperty: () => _u,
    inspect: () => Wl,
    isNaN: () => Ju,
    isNumeric: () => $u,
    isProxyEnabled: () => Tu,
    isRegExp: () => Qu,
    objDisplay: () => Gl,
    overwriteChainableMethod: () => Wu,
    overwriteMethod: () => Fu,
    overwriteProperty: () => Pu,
    proxify: () => ju,
    test: () => Bc,
    transferFlags: () => ql,
    type: () => Vc,
});
var Mc = {};
kc(Mc, {
    compatibleConstructor: () => Ic,
    compatibleInstance: () => Fc,
    compatibleMessage: () => Lc,
    getConstructorName: () => Rc,
    getMessage: () => zc,
});
function Nc(e) {
    return e instanceof Error || Object.prototype.toString.call(e) === `[object Error]`;
}
J(Nc, `isErrorInstance`);
function Pc(e) {
    return Object.prototype.toString.call(e) === `[object RegExp]`;
}
J(Pc, `isRegExp`);
function Fc(e, t) {
    return Nc(t) && e === t;
}
J(Fc, `compatibleInstance`);
function Ic(e, t) {
    return Nc(t)
        ? e.constructor === t.constructor || e instanceof t.constructor
        : (typeof t == `object` || typeof t == `function`) && t.prototype
          ? e.constructor === t || e instanceof t
          : !1;
}
J(Ic, `compatibleConstructor`);
function Lc(e, t) {
    let n = typeof e == `string` ? e : e.message;
    return n === void 0 ? !1 : Pc(t) ? t.test(n) : typeof t == `string` && n.indexOf(t) !== -1;
}
J(Lc, `compatibleMessage`);
function Rc(e) {
    let t = e;
    return (
        Nc(e)
            ? (t = e.constructor.name)
            : typeof e == `function` && ((t = e.name), t === `` && (t = new e().name || t)),
        t
    );
}
J(Rc, `getConstructorName`);
function zc(e) {
    let t = ``;
    return (e && e.message ? (t = e.message) : typeof e == `string` && (t = e), t);
}
J(zc, `getMessage`);
function Y(e, t, n) {
    let r = (e.__flags ||= Object.create(null));
    if (arguments.length === 3) r[t] = n;
    else return r[t];
}
J(Y, `flag`);
function Bc(e, t) {
    let n = Y(e, `negate`),
        r = t[0];
    return n ? !r : r;
}
J(Bc, `test`);
function Vc(e) {
    if (e === void 0) return `undefined`;
    if (e === null) return `null`;
    let t = e[Symbol.toStringTag];
    return typeof t == `string` ? t : Object.prototype.toString.call(e).slice(8, -1);
}
J(Vc, `type`);
var Hc = `captureStackTrace` in Error,
    Uc = class e extends Error {
        constructor(t = `Unspecified AssertionError`, n, r) {
            (super(t), Ac(this, `message`), (this.message = t), Hc && Error.captureStackTrace(this, r || e));
            for (let e in n) e in this || (this[e] = n[e]);
        }
        get name() {
            return `AssertionError`;
        }
        get ok() {
            return !1;
        }
        toJSON(e) {
            return { ...this, name: this.name, message: this.message, ok: !1, stack: e === !1 ? void 0 : this.stack };
        }
    };
J(Uc, `AssertionError`);
var Wc = Uc;
function Gc(e, t) {
    let n = Y(e, `message`),
        r = Y(e, `ssfi`);
    ((n = n ? n + `: ` : ``),
        (e = Y(e, `object`)),
        (t = t.map(function (e) {
            return e.toLowerCase();
        })),
        t.sort());
    let i = t
            .map(function (e, n) {
                let r = ~[`a`, `e`, `i`, `o`, `u`].indexOf(e.charAt(0)) ? `an` : `a`;
                return (t.length > 1 && n === t.length - 1 ? `or ` : ``) + r + ` ` + e;
            })
            .join(`, `),
        a = Vc(e).toLowerCase();
    if (
        !t.some(function (e) {
            return a === e;
        })
    )
        throw new Wc(n + `object tested must be ` + i + `, but ` + a + ` given`, void 0, r);
}
J(Gc, `expectTypes`);
function Kc(e, t) {
    return t.length > 4 ? t[4] : e._obj;
}
J(Kc, `getActual`);
var qc = {
        bold: [`1`, `22`],
        dim: [`2`, `22`],
        italic: [`3`, `23`],
        underline: [`4`, `24`],
        inverse: [`7`, `27`],
        hidden: [`8`, `28`],
        strike: [`9`, `29`],
        black: [`30`, `39`],
        red: [`31`, `39`],
        green: [`32`, `39`],
        yellow: [`33`, `39`],
        blue: [`34`, `39`],
        magenta: [`35`, `39`],
        cyan: [`36`, `39`],
        white: [`37`, `39`],
        brightblack: [`30;1`, `39`],
        brightred: [`31;1`, `39`],
        brightgreen: [`32;1`, `39`],
        brightyellow: [`33;1`, `39`],
        brightblue: [`34;1`, `39`],
        brightmagenta: [`35;1`, `39`],
        brightcyan: [`36;1`, `39`],
        brightwhite: [`37;1`, `39`],
        grey: [`90`, `39`],
    },
    Jc = {
        special: `cyan`,
        number: `yellow`,
        bigint: `yellow`,
        boolean: `yellow`,
        undefined: `grey`,
        null: `bold`,
        string: `green`,
        symbol: `green`,
        date: `magenta`,
        regexp: `red`,
    },
    Yc = `…`;
function Xc(e, t) {
    let n = qc[Jc[t]] || qc[t] || ``;
    return n ? `\x1B[${n[0]}m${String(e)}\x1B[${n[1]}m` : String(e);
}
J(Xc, `colorise`);
function Zc(
    {
        showHidden: e = !1,
        depth: t = 2,
        colors: n = !1,
        customInspect: r = !0,
        showProxy: i = !1,
        maxArrayLength: a = 1 / 0,
        breakLength: o = 1 / 0,
        seen: s = [],
        truncate: c = 1 / 0,
        stylize: l = String,
    } = {},
    u,
) {
    let d = {
        showHidden: !!e,
        depth: Number(t),
        colors: !!n,
        customInspect: !!r,
        showProxy: !!i,
        maxArrayLength: Number(a),
        breakLength: Number(o),
        truncate: Number(c),
        seen: s,
        inspect: u,
        stylize: l,
    };
    return (d.colors && (d.stylize = Xc), d);
}
J(Zc, `normaliseOptions`);
function Qc(e) {
    return e >= `\ud800` && e <= `\udbff`;
}
J(Qc, `isHighSurrogate`);
function $c(e, t, n = Yc) {
    e = String(e);
    let r = n.length,
        i = e.length;
    if (r > t && i > r) return n;
    if (i > t && i > r) {
        let i = t - r;
        return (i > 0 && Qc(e[i - 1]) && --i, `${e.slice(0, i)}${n}`);
    }
    return e;
}
J($c, `truncate`);
function el(e, t, n, r = `, `) {
    n ||= t.inspect;
    let i = e.length;
    if (i === 0) return ``;
    let a = t.truncate,
        o = ``,
        s = ``,
        c = ``;
    for (let l = 0; l < i; l += 1) {
        let i = l + 1 === e.length,
            u = l + 2 === e.length;
        c = `${Yc}(${e.length - l})`;
        let d = e[l];
        t.truncate = a - o.length - (i ? 0 : r.length);
        let f = s || n(d, t) + (i ? `` : r),
            p = o.length + f.length,
            m = p + c.length;
        if (
            (i && p > a && o.length + c.length <= a) ||
            (!i && !u && m > a) ||
            ((s = i ? `` : n(e[l + 1], t) + (u ? `` : r)), !i && u && m > a && p + s.length > a)
        )
            break;
        if (((o += f), !i && !u && p + s.length >= a)) {
            c = `${Yc}(${e.length - l - 1})`;
            break;
        }
        c = ``;
    }
    return `${o}${c}`;
}
J(el, `inspectList`);
function tl(e) {
    return e.match(/^[a-zA-Z_][a-zA-Z_0-9]*$/)
        ? e
        : JSON.stringify(e)
              .replace(/'/g, `\\'`)
              .replace(/\\"/g, `"`)
              .replace(/(^"|"$)/g, `'`);
}
J(tl, `quoteComplexKey`);
function nl([e, t], n) {
    return (
        (n.truncate -= 2),
        typeof e == `string` ? (e = tl(e)) : typeof e != `number` && (e = `[${n.inspect(e, n)}]`),
        (n.truncate -= e.length),
        (t = n.inspect(t, n)),
        `${e}: ${t}`
    );
}
J(nl, `inspectProperty`);
function rl(e, t) {
    let n = Object.keys(e).slice(e.length);
    if (!e.length && !n.length) return `[]`;
    t.truncate -= 4;
    let r = el(e, t);
    t.truncate -= r.length;
    let i = ``;
    return (
        n.length &&
            (i = el(
                n.map((t) => [t, e[t]]),
                t,
                nl,
            )),
        `[ ${r}${i ? `, ${i}` : ``} ]`
    );
}
J(rl, `inspectArray`);
var il = J(
    (e) =>
        typeof Buffer == `function` && e instanceof Buffer
            ? `Buffer`
            : e[Symbol.toStringTag]
              ? e[Symbol.toStringTag]
              : e.constructor.name,
    `getArrayName`,
);
function al(e, t) {
    let n = il(e);
    t.truncate -= n.length + 4;
    let r = Object.keys(e).slice(e.length);
    if (!e.length && !r.length) return `${n}[]`;
    let i = ``;
    for (let n = 0; n < e.length; n++) {
        let r = `${t.stylize($c(e[n], t.truncate), `number`)}${n === e.length - 1 ? `` : `, `}`;
        if (((t.truncate -= r.length), e[n] !== e.length && t.truncate <= 3)) {
            i += `${Yc}(${e.length - e[n] + 1})`;
            break;
        }
        i += r;
    }
    let a = ``;
    return (
        r.length &&
            (a = el(
                r.map((t) => [t, e[t]]),
                t,
                nl,
            )),
        `${n}[ ${i}${a ? `, ${a}` : ``} ]`
    );
}
J(al, `inspectTypedArray`);
function ol(e, t) {
    let n = e.toJSON();
    if (n === null) return `Invalid Date`;
    let r = n.split(`T`),
        i = r[0];
    return t.stylize(`${i}T${$c(r[1], t.truncate - i.length - 1)}`, `date`);
}
J(ol, `inspectDate`);
function sl(e, t) {
    let n = e[Symbol.toStringTag] || `Function`,
        r = e.name;
    return r ? t.stylize(`[${n} ${$c(r, t.truncate - 11)}]`, `special`) : t.stylize(`[${n}]`, `special`);
}
J(sl, `inspectFunction`);
function cl([e, t], n) {
    return ((n.truncate -= 4), (e = n.inspect(e, n)), (n.truncate -= e.length), (t = n.inspect(t, n)), `${e} => ${t}`);
}
J(cl, `inspectMapEntry`);
function ll(e) {
    let t = [];
    return (
        e.forEach((e, n) => {
            t.push([n, e]);
        }),
        t
    );
}
J(ll, `mapToEntries`);
function ul(e, t) {
    return e.size === 0 ? `Map{}` : ((t.truncate -= 7), `Map{ ${el(ll(e), t, cl)} }`);
}
J(ul, `inspectMap`);
var dl = Number.isNaN || ((e) => e !== e);
function fl(e, t) {
    return dl(e)
        ? t.stylize(`NaN`, `number`)
        : e === 1 / 0
          ? t.stylize(`Infinity`, `number`)
          : e === -1 / 0
            ? t.stylize(`-Infinity`, `number`)
            : e === 0
              ? t.stylize(1 / e == 1 / 0 ? `+0` : `-0`, `number`)
              : t.stylize($c(String(e), t.truncate), `number`);
}
J(fl, `inspectNumber`);
function pl(e, t) {
    let n = $c(e.toString(), t.truncate - 1);
    return (n !== Yc && (n += `n`), t.stylize(n, `bigint`));
}
J(pl, `inspectBigInt`);
function ml(e, t) {
    let n = e.toString().split(`/`)[2],
        r = t.truncate - (2 + n.length),
        i = e.source;
    return t.stylize(`/${$c(i, r)}/${n}`, `regexp`);
}
J(ml, `inspectRegExp`);
function hl(e) {
    let t = [];
    return (
        e.forEach((e) => {
            t.push(e);
        }),
        t
    );
}
J(hl, `arrayFromSet`);
function gl(e, t) {
    return e.size === 0 ? `Set{}` : ((t.truncate -= 7), `Set{ ${el(hl(e), t)} }`);
}
J(gl, `inspectSet`);
var _l = RegExp(
        `['\\u0000-\\u001f\\u007f-\\u009f\\u00ad\\u0600-\\u0604\\u070f\\u17b4\\u17b5\\u200c-\\u200f\\u2028-\\u202f\\u2060-\\u206f\\ufeff\\ufff0-\\uffff]`,
        `g`,
    ),
    vl = { '\b': `\\b`, '	': `\\t`, '\n': `\\n`, '\f': `\\f`, '\r': `\\r`, "'": `\\'`, '\\': `\\\\` },
    yl = 16,
    bl = 4;
function xl(e) {
    return vl[e] || `\\u${`0000${e.charCodeAt(0).toString(yl)}`.slice(-bl)}`;
}
J(xl, `escape`);
function Sl(e, t) {
    return (_l.test(e) && (e = e.replace(_l, xl)), t.stylize(`'${$c(e, t.truncate - 2)}'`, `string`));
}
J(Sl, `inspectString`);
function Cl(e) {
    return `description` in Symbol.prototype ? (e.description ? `Symbol(${e.description})` : `Symbol()`) : e.toString();
}
J(Cl, `inspectSymbol`);
var wl = J(() => `Promise{…}`, `getPromiseValue`);
function Tl(e, t) {
    let n = Object.getOwnPropertyNames(e),
        r = Object.getOwnPropertySymbols ? Object.getOwnPropertySymbols(e) : [];
    if (n.length === 0 && r.length === 0) return `{}`;
    if (((t.truncate -= 4), (t.seen = t.seen || []), t.seen.includes(e))) return `[Circular]`;
    t.seen.push(e);
    let i = el(
            n.map((t) => [t, e[t]]),
            t,
            nl,
        ),
        a = el(
            r.map((t) => [t, e[t]]),
            t,
            nl,
        );
    t.seen.pop();
    let o = ``;
    return (i && a && (o = `, `), `{ ${i}${o}${a} }`);
}
J(Tl, `inspectObject`);
var El = typeof Symbol < `u` && Symbol.toStringTag ? Symbol.toStringTag : !1;
function Dl(e, t) {
    let n = ``;
    return (
        El && El in e && (n = e[El]),
        (n ||= e.constructor.name),
        (n && n !== `_class`) || (n = `<Anonymous Class>`),
        (t.truncate -= n.length),
        `${n}${Tl(e, t)}`
    );
}
J(Dl, `inspectClass`);
function Ol(e, t) {
    return e.length === 0 ? `Arguments[]` : ((t.truncate -= 13), `Arguments[ ${el(e, t)} ]`);
}
J(Ol, `inspectArguments`);
var kl = [
    `stack`,
    `line`,
    `column`,
    `name`,
    `message`,
    `fileName`,
    `lineNumber`,
    `columnNumber`,
    `number`,
    `description`,
    `cause`,
];
function Al(e, t) {
    let n = Object.getOwnPropertyNames(e).filter((e) => kl.indexOf(e) === -1),
        r = e.name;
    t.truncate -= r.length;
    let i = ``;
    if (
        (typeof e.message == `string` ? (i = $c(e.message, t.truncate)) : n.unshift(`message`),
        (i = i ? `: ${i}` : ``),
        (t.truncate -= i.length + 5),
        (t.seen = t.seen || []),
        t.seen.includes(e))
    )
        return `[Circular]`;
    t.seen.push(e);
    let a = el(
        n.map((t) => [t, e[t]]),
        t,
        nl,
    );
    return `${r}${i}${a ? ` { ${a} }` : ``}`;
}
J(Al, `inspectObject`);
function jl([e, t], n) {
    return (
        (n.truncate -= 3),
        t ? `${n.stylize(String(e), `yellow`)}=${n.stylize(`"${t}"`, `string`)}` : `${n.stylize(String(e), `yellow`)}`
    );
}
J(jl, `inspectAttribute`);
function Ml(e, t) {
    return el(
        e,
        t,
        Nl,
        `
`,
    );
}
J(Ml, `inspectNodeCollection`);
function Nl(e, t) {
    switch (e.nodeType) {
        case 1:
            return Pl(e, t);
        case 3:
            return t.inspect(e.data, t);
        default:
            return t.inspect(e, t);
    }
}
J(Nl, `inspectNode`);
function Pl(e, t) {
    let n = e.getAttributeNames(),
        r = e.tagName.toLowerCase(),
        i = t.stylize(`<${r}`, `special`),
        a = t.stylize(`>`, `special`),
        o = t.stylize(`</${r}>`, `special`);
    t.truncate -= r.length * 2 + 5;
    let s = ``;
    (n.length > 0 &&
        ((s += ` `),
        (s += el(
            n.map((t) => [t, e.getAttribute(t)]),
            t,
            jl,
            ` `,
        ))),
        (t.truncate -= s.length));
    let c = t.truncate,
        l = Ml(e.children, t);
    return (l && l.length > c && (l = `${Yc}(${e.children.length})`), `${i}${s}${a}${l}${o}`);
}
J(Pl, `inspectHTML`);
var Fl = typeof Symbol == `function` && typeof Symbol.for == `function` ? Symbol.for(`chai/inspect`) : `@@chai/inspect`,
    Il = Symbol.for(`nodejs.util.inspect.custom`),
    Ll = new WeakMap(),
    Rl = {},
    zl = {
        undefined: J((e, t) => t.stylize(`undefined`, `undefined`), `undefined`),
        null: J((e, t) => t.stylize(`null`, `null`), `null`),
        boolean: J((e, t) => t.stylize(String(e), `boolean`), `boolean`),
        Boolean: J((e, t) => t.stylize(String(e), `boolean`), `Boolean`),
        number: fl,
        Number: fl,
        bigint: pl,
        BigInt: pl,
        string: Sl,
        String: Sl,
        function: sl,
        Function: sl,
        symbol: Cl,
        Symbol: Cl,
        Array: rl,
        Date: ol,
        Map: ul,
        Set: gl,
        RegExp: ml,
        Promise: wl,
        WeakSet: J((e, t) => t.stylize(`WeakSet{…}`, `special`), `WeakSet`),
        WeakMap: J((e, t) => t.stylize(`WeakMap{…}`, `special`), `WeakMap`),
        Arguments: Ol,
        Int8Array: al,
        Uint8Array: al,
        Uint8ClampedArray: al,
        Int16Array: al,
        Uint16Array: al,
        Int32Array: al,
        Uint32Array: al,
        Float32Array: al,
        Float64Array: al,
        Generator: J(() => ``, `Generator`),
        DataView: J(() => ``, `DataView`),
        ArrayBuffer: J(() => ``, `ArrayBuffer`),
        Error: Al,
        HTMLCollection: Ml,
        NodeList: Ml,
    },
    Bl = J(
        (e, t, n, r) =>
            Fl in e && typeof e[Fl] == `function`
                ? e[Fl](t)
                : Il in e && typeof e[Il] == `function`
                  ? e[Il](t.depth, t, r)
                  : `inspect` in e && typeof e.inspect == `function`
                    ? e.inspect(t.depth, t)
                    : `constructor` in e && Ll.has(e.constructor)
                      ? Ll.get(e.constructor)(e, t)
                      : Rl[n]
                        ? Rl[n](e, t)
                        : ``,
        `inspectCustom`,
    ),
    Vl = Object.prototype.toString;
function Hl(e, t = {}) {
    let n = Zc(t, Hl),
        { customInspect: r } = n,
        i = e === null ? `null` : typeof e;
    if ((i === `object` && (i = Vl.call(e).slice(8, -1)), i in zl)) return zl[i](e, n);
    if (r && e) {
        let t = Bl(e, n, i, Hl);
        if (t) return typeof t == `string` ? t : Hl(t, n);
    }
    let a = e ? Object.getPrototypeOf(e) : !1;
    return a === Object.prototype || a === null
        ? Tl(e, n)
        : e && typeof HTMLElement == `function` && e instanceof HTMLElement
          ? Pl(e, n)
          : `constructor` in e
            ? e.constructor === Object
                ? Tl(e, n)
                : Dl(e, n)
            : e === Object(e)
              ? Tl(e, n)
              : n.stylize(String(e), i);
}
J(Hl, `inspect`);
var Ul = {
    includeStack: !1,
    showDiff: !0,
    truncateThreshold: 40,
    useProxy: !0,
    proxyExcludedKeys: [`then`, `catch`, `inspect`, `toJSON`],
    deepEqual: null,
};
function Wl(e, t, n, r) {
    return Hl(e, {
        colors: r,
        depth: n === void 0 ? 2 : n,
        showHidden: t,
        truncate: Ul.truncateThreshold ? Ul.truncateThreshold : 1 / 0,
    });
}
J(Wl, `inspect`);
function Gl(e) {
    let t = Wl(e),
        n = Object.prototype.toString.call(e);
    if (Ul.truncateThreshold && t.length >= Ul.truncateThreshold) {
        if (n === `[object Function]`) {
            let t = e;
            return !t.name || t.name === `` ? `[Function]` : `[Function: ` + t.name + `]`;
        }
        if (n === `[object Array]`) return `[ Array(` + e.length + `) ]`;
        if (n === `[object Object]`) {
            let t = Object.keys(e);
            return `{ Object (` + (t.length > 2 ? t.splice(0, 2).join(`, `) + `, ...` : t.join(`, `)) + `) }`;
        }
        return t;
    }
    return t;
}
J(Gl, `objDisplay`);
function Kl(e, t) {
    let n = Y(e, `negate`),
        r = Y(e, `object`),
        i = t[3],
        a = Kc(e, t),
        o = n ? t[2] : t[1],
        s = Y(e, `message`);
    typeof o == `function` && (o = o());
    let c = (o || ``).replace(/#\{(this|act|exp)\}/g, function (e, t) {
        return Gl(t === `this` ? r : t === `act` ? a : i);
    });
    return s ? s + `: ` + c : c;
}
J(Kl, `getMessage`);
function ql(e, t, n) {
    let r = e,
        i = t,
        a = (r.__flags ||= Object.create(null)),
        o = (i.__flags ||= Object.create(null));
    n = arguments.length !== 3 || n;
    for (let e in a) (n || (e !== `object` && e !== `ssfi` && e !== `lockSsfi` && e != `message`)) && (o[e] = a[e]);
}
J(ql, `transferFlags`);
function Jl(e) {
    if (e === void 0) return `undefined`;
    if (e === null) return `null`;
    let t = e[Symbol.toStringTag];
    return typeof t == `string` ? t : Object.prototype.toString.call(e).slice(8, -1);
}
J(Jl, `type`);
function Yl() {
    this._key = `chai/deep-eql__` + Math.random() + Date.now();
}
(J(Yl, `FakeMap`),
    (Yl.prototype = {
        get: J(function (e) {
            return e[this._key];
        }, `get`),
        set: J(function (e, t) {
            Object.isExtensible(e) && Object.defineProperty(e, this._key, { value: t, configurable: !0 });
        }, `set`),
    }));
var Xl = typeof WeakMap == `function` ? WeakMap : Yl;
function Zl(e, t, n) {
    if (!n || hu(e) || hu(t)) return null;
    var r = n.get(e);
    if (r) {
        var i = r.get(t);
        if (typeof i == `boolean`) return i;
    }
    return null;
}
J(Zl, `memoizeCompare`);
function Ql(e, t, n, r) {
    if (!(!n || hu(e) || hu(t))) {
        var i = n.get(e);
        i ? i.set(t, r) : ((i = new Xl()), i.set(t, r), n.set(e, i));
    }
}
J(Ql, `memoizeSet`);
var $l = eu;
function eu(e, t, n) {
    if (n && n.comparator) return nu(e, t, n);
    var r = tu(e, t);
    return r === null ? nu(e, t, n) : r;
}
J(eu, `deepEqual`);
function tu(e, t) {
    return e === t ? e !== 0 || 1 / e == 1 / t : e !== e && t !== t ? !0 : hu(e) || hu(t) ? !1 : null;
}
J(tu, `simpleEqual`);
function nu(e, t, n) {
    ((n ||= {}), (n.memoize = n.memoize === !1 ? !1 : n.memoize || new Xl()));
    var r = n && n.comparator,
        i = Zl(e, t, n.memoize);
    if (i !== null) return i;
    var a = Zl(t, e, n.memoize);
    if (a !== null) return a;
    if (r) {
        var o = r(e, t);
        if (o === !1 || o === !0) return (Ql(e, t, n.memoize, o), o);
        var s = tu(e, t);
        if (s !== null) return s;
    }
    var c = Jl(e);
    if (c !== Jl(t)) return (Ql(e, t, n.memoize, !1), !1);
    Ql(e, t, n.memoize, !0);
    var l = ru(e, t, c, n);
    return (Ql(e, t, n.memoize, l), l);
}
J(nu, `extensiveDeepEqual`);
function ru(e, t, n, r) {
    switch (n) {
        case `String`:
        case `Number`:
        case `Boolean`:
        case `Date`:
            return eu(e.valueOf(), t.valueOf());
        case `Promise`:
        case `Symbol`:
        case `function`:
        case `WeakMap`:
        case `WeakSet`:
            return e === t;
        case `Error`:
            return pu(e, t, [`name`, `message`, `code`], r);
        case `Arguments`:
        case `Int8Array`:
        case `Uint8Array`:
        case `Uint8ClampedArray`:
        case `Int16Array`:
        case `Uint16Array`:
        case `Int32Array`:
        case `Uint32Array`:
        case `Float32Array`:
        case `Float64Array`:
        case `Array`:
            return ou(e, t, r);
        case `RegExp`:
            return iu(e, t);
        case `Generator`:
            return su(e, t, r);
        case `DataView`:
            return ou(new Uint8Array(e.buffer), new Uint8Array(t.buffer), r);
        case `ArrayBuffer`:
            return ou(new Uint8Array(e), new Uint8Array(t), r);
        case `Set`:
            return au(e, t, r);
        case `Map`:
            return au(e, t, r);
        case `Temporal.PlainDate`:
        case `Temporal.PlainTime`:
        case `Temporal.PlainDateTime`:
        case `Temporal.Instant`:
        case `Temporal.ZonedDateTime`:
        case `Temporal.PlainYearMonth`:
        case `Temporal.PlainMonthDay`:
            return e.equals(t);
        case `Temporal.Duration`:
            return e.total(`nanoseconds`) === t.total(`nanoseconds`);
        case `Temporal.TimeZone`:
        case `Temporal.Calendar`:
            return e.toString() === t.toString();
        default:
            return mu(e, t, r);
    }
}
J(ru, `extensiveDeepEqualByType`);
function iu(e, t) {
    return e.toString() === t.toString();
}
J(iu, `regexpEqual`);
function au(e, t, n) {
    try {
        if (e.size !== t.size) return !1;
        if (e.size === 0) return !0;
    } catch {
        return !1;
    }
    var r = [],
        i = [];
    return (
        e.forEach(
            J(function (e, t) {
                r.push([e, t]);
            }, `gatherEntries`),
        ),
        t.forEach(
            J(function (e, t) {
                i.push([e, t]);
            }, `gatherEntries`),
        ),
        ou(r.sort(), i.sort(), n)
    );
}
J(au, `entriesEqual`);
function ou(e, t, n) {
    var r = e.length;
    if (r !== t.length) return !1;
    if (r === 0) return !0;
    for (var i = -1; ++i < r;) if (eu(e[i], t[i], n) === !1) return !1;
    return !0;
}
J(ou, `iterableEqual`);
function su(e, t, n) {
    return ou(uu(e), uu(t), n);
}
J(su, `generatorEqual`);
function cu(e) {
    return (
        typeof Symbol < `u` &&
        typeof e == `object` &&
        Symbol.iterator !== void 0 &&
        typeof e[Symbol.iterator] == `function`
    );
}
J(cu, `hasIteratorFunction`);
function lu(e) {
    if (cu(e))
        try {
            return uu(e[Symbol.iterator]());
        } catch {
            return [];
        }
    return [];
}
J(lu, `getIteratorEntries`);
function uu(e) {
    for (var t = e.next(), n = [t.value]; t.done === !1;) ((t = e.next()), n.push(t.value));
    return n;
}
J(uu, `getGeneratorEntries`);
function du(e) {
    var t = [];
    for (var n in e) t.push(n);
    return t;
}
J(du, `getEnumerableKeys`);
function fu(e) {
    for (var t = [], n = Object.getOwnPropertySymbols(e), r = 0; r < n.length; r += 1) {
        var i = n[r];
        Object.getOwnPropertyDescriptor(e, i).enumerable && t.push(i);
    }
    return t;
}
J(fu, `getEnumerableSymbols`);
function pu(e, t, n, r) {
    var i = n.length;
    if (i === 0) return !0;
    for (var a = 0; a < i; a += 1) if (eu(e[n[a]], t[n[a]], r) === !1) return !1;
    return !0;
}
J(pu, `keysEqual`);
function mu(e, t, n) {
    var r = du(e),
        i = du(t),
        a = fu(e),
        o = fu(t);
    if (((r = r.concat(a)), (i = i.concat(o)), r.length && r.length === i.length))
        return ou(gu(r).sort(), gu(i).sort()) !== !1 && pu(e, t, r, n);
    var s = lu(e),
        c = lu(t);
    return s.length && s.length === c.length
        ? (s.sort(), c.sort(), ou(s, c, n))
        : r.length === 0 && s.length === 0 && i.length === 0 && c.length === 0;
}
J(mu, `objectEqual`);
function hu(e) {
    return typeof e != `object` || !e;
}
J(hu, `isPrimitive`);
function gu(e) {
    return e.map(
        J(function (e) {
            return typeof e == `symbol` ? e.toString() : e;
        }, `mapSymbol`),
    );
}
J(gu, `mapSymbols`);
function _u(e, t) {
    return e != null && t in Object(e);
}
J(_u, `hasProperty`);
function vu(e) {
    return e
        .replace(/([^\\])\[/g, `$1.[`)
        .match(/(\\\.|[^.]+?)+/g)
        .map((e) => {
            if (e === `constructor` || e === `__proto__` || e === `prototype`) return {};
            let t = /^\[(\d+)\]$/.exec(e),
                n = null;
            return ((n = t ? { i: parseFloat(t[1]) } : { p: e.replace(/\\([.[\]])/g, `$1`) }), n);
        });
}
J(vu, `parsePath`);
function yu(e, t, n) {
    let r = e,
        i = null;
    n = n === void 0 ? t.length : n;
    for (let e = 0; e < n; e++) {
        let a = t[e];
        r && ((r = a.p === void 0 ? r[a.i] : r[a.p]), e === n - 1 && (i = r));
    }
    return i;
}
J(yu, `internalGetPathValue`);
function bu(e, t) {
    let n = vu(t),
        r = n[n.length - 1],
        i = { parent: n.length > 1 ? yu(e, n, n.length - 1) : e, name: r.p || r.i, value: yu(e, n) };
    return ((i.exists = _u(i.parent, i.name)), i);
}
J(bu, `getPathInfo`);
var xu = class e {
    constructor(t, n, r, i) {
        return (
            Ac(this, `__flags`, {}),
            Y(this, `ssfi`, r || e),
            Y(this, `lockSsfi`, i),
            Y(this, `object`, t),
            Y(this, `message`, n),
            Y(this, `eql`, Ul.deepEqual || $l),
            ju(this)
        );
    }
    static get includeStack() {
        return (
            console.warn(`Assertion.includeStack is deprecated, use chai.config.includeStack instead.`), Ul.includeStack
        );
    }
    static set includeStack(e) {
        (console.warn(`Assertion.includeStack is deprecated, use chai.config.includeStack instead.`),
            (Ul.includeStack = e));
    }
    static get showDiff() {
        return (console.warn(`Assertion.showDiff is deprecated, use chai.config.showDiff instead.`), Ul.showDiff);
    }
    static set showDiff(e) {
        (console.warn(`Assertion.showDiff is deprecated, use chai.config.showDiff instead.`), (Ul.showDiff = e));
    }
    static addProperty(e, t) {
        Eu(this.prototype, e, t);
    }
    static addMethod(e, t) {
        Nu(this.prototype, e, t);
    }
    static addChainableMethod(e, t, n) {
        Uu(this.prototype, e, t, n);
    }
    static overwriteProperty(e, t) {
        Pu(this.prototype, e, t);
    }
    static overwriteMethod(e, t) {
        Fu(this.prototype, e, t);
    }
    static overwriteChainableMethod(e, t, n) {
        Wu(this.prototype, e, t, n);
    }
    assert(e, t, n, r, i, a) {
        let o = Bc(this, arguments);
        if ((!1 !== a && (a = !0), r === void 0 && i === void 0 && (a = !1), !0 !== Ul.showDiff && (a = !1), !o)) {
            t = Kl(this, arguments);
            let e = { actual: Kc(this, arguments), expected: r, showDiff: a },
                n = Xu(this, arguments);
            throw (n && (e.operator = n), new Wc(t, e, Ul.includeStack ? this.assert : Y(this, `ssfi`)));
        }
    }
    get _obj() {
        return Y(this, `object`);
    }
    set _obj(e) {
        Y(this, `object`, e);
    }
};
J(xu, `Assertion`);
var X = xu,
    Su = new EventTarget(),
    Cu = class extends Event {
        constructor(e, t, n) {
            (super(e), (this.name = String(t)), (this.fn = n));
        }
    };
J(Cu, `PluginEvent`);
var wu = Cu;
function Tu() {
    return Ul.useProxy && typeof Proxy < `u` && typeof Reflect < `u`;
}
J(Tu, `isProxyEnabled`);
function Eu(e, t, n) {
    ((n = n === void 0 ? function () {} : n),
        Object.defineProperty(e, t, {
            get: J(function e() {
                !Tu() && !Y(this, `lockSsfi`) && Y(this, `ssfi`, e);
                let t = n.call(this);
                if (t !== void 0) return t;
                let r = new X();
                return (ql(this, r), r);
            }, `propertyGetter`),
            configurable: !0,
        }),
        Su.dispatchEvent(new wu(`addProperty`, t, n)));
}
J(Eu, `addProperty`);
var Du = Object.getOwnPropertyDescriptor(function () {}, `length`);
function Ou(e, t, n) {
    return (
        Du?.configurable &&
            Object.defineProperty(e, 'length', {
                get: J(function () {
                    throw Error(
                        n
                            ? `Invalid Chai property: ` +
                                  t +
                                  `.length. Due to a compatibility issue, "length" cannot directly follow "` +
                                  t +
                                  `". Use "` +
                                  t +
                                  `.lengthOf" instead.`
                            : `Invalid Chai property: ` + t + `.length. See docs for proper usage of "` + t + `".`,
                    );
                }, `get`),
            }),
        e
    );
}
J(Ou, `addLengthGuard`);
function ku(e) {
    let t = Object.getOwnPropertyNames(e);
    function n(e) {
        t.indexOf(e) === -1 && t.push(e);
    }
    J(n, `addProperty`);
    let r = Object.getPrototypeOf(e);
    for (; r !== null;) (Object.getOwnPropertyNames(r).forEach(n), (r = Object.getPrototypeOf(r)));
    return t;
}
J(ku, `getProperties`);
var Au = [`__flags`, `__methods`, `_obj`, `assert`];
function ju(e, t) {
    return Tu()
        ? new Proxy(e, {
              get: J(function e(n, r) {
                  if (typeof r == `string` && Ul.proxyExcludedKeys.indexOf(r) === -1 && !Reflect.has(n, r)) {
                      if (t)
                          throw Error(
                              `Invalid Chai property: ` +
                                  String(t) +
                                  `.` +
                                  r +
                                  `. See docs for proper usage of "` +
                                  String(t) +
                                  `".`,
                          );
                      let e = null,
                          i = 4;
                      throw (
                          ku(n).forEach(function (t) {
                              if (!Object.prototype.hasOwnProperty(t) && Au.indexOf(t) === -1) {
                                  let n = Mu(r, t, i);
                                  n < i && ((e = t), (i = n));
                              }
                          }),
                          Error(
                              e === null
                                  ? `Invalid Chai property: ` + r
                                  : `Invalid Chai property: ` + r + `. Did you mean "` + e + `"?`,
                          )
                      );
                  }
                  return (Au.indexOf(r) === -1 && !Y(n, `lockSsfi`) && Y(n, `ssfi`, e), Reflect.get(n, r));
              }, `proxyGetter`),
          })
        : e;
}
J(ju, `proxify`);
function Mu(e, t, n) {
    if (Math.abs(e.length - t.length) >= n) return n;
    let r = [];
    for (let n = 0; n <= e.length; n++) ((r[n] = Array(t.length + 1).fill(0)), (r[n][0] = n));
    for (let e = 0; e < t.length; e++) r[0][e] = e;
    for (let i = 1; i <= e.length; i++) {
        let a = e.charCodeAt(i - 1);
        for (let e = 1; e <= t.length; e++)
            Math.abs(i - e) >= n
                ? (r[i][e] = n)
                : (r[i][e] = Math.min(
                      r[i - 1][e] + 1,
                      r[i][e - 1] + 1,
                      r[i - 1][e - 1] + (a === t.charCodeAt(e - 1) ? 0 : 1),
                  ));
    }
    return r[e.length][t.length];
}
J(Mu, `stringDistanceCapped`);
function Nu(e, t, n) {
    let r = J(function () {
        Y(this, `lockSsfi`) || Y(this, `ssfi`, r);
        let e = n.apply(this, arguments);
        if (e !== void 0) return e;
        let t = new X();
        return (ql(this, t), t);
    }, `methodWrapper`);
    (Ou(r, t, !1), (e[t] = ju(r, t)), Su.dispatchEvent(new wu(`addMethod`, t, n)));
}
J(Nu, `addMethod`);
function Pu(e, t, n) {
    let r = Object.getOwnPropertyDescriptor(e, t),
        i = J(function () {}, `_super`);
    (r && typeof r.get == `function` && (i = r.get),
        Object.defineProperty(e, t, {
            get: J(function e() {
                !Tu() && !Y(this, `lockSsfi`) && Y(this, `ssfi`, e);
                let t = Y(this, `lockSsfi`);
                Y(this, `lockSsfi`, !0);
                let r = n(i).call(this);
                if ((Y(this, `lockSsfi`, t), r !== void 0)) return r;
                let a = new X();
                return (ql(this, a), a);
            }, `overwritingPropertyGetter`),
            configurable: !0,
        }));
}
J(Pu, `overwriteProperty`);
function Fu(e, t, n) {
    let r = e[t],
        i = J(function () {
            throw Error(String(t) + ` is not a function`);
        }, `_super`);
    r && typeof r == `function` && (i = r);
    function a() {
        Y(this, `lockSsfi`) || Y(this, `ssfi`, a);
        let e = Y(this, `lockSsfi`);
        Y(this, `lockSsfi`, !0);
        let t = n(i).apply(this, arguments);
        if ((Y(this, `lockSsfi`, e), t !== void 0)) return t;
        let r = new X();
        return (ql(this, r), r);
    }
    (J(a, `overwritingMethodWrapper`), Ou(a, String(t), !1), (e[t] = ju(a, t)));
}
J(Fu, `overwriteMethod`);
var Iu = typeof Object.setPrototypeOf == `function`,
    Lu = J(function () {}, `testFn`),
    Ru = Object.getOwnPropertyNames(Lu).filter(function (e) {
        let t = Object.getOwnPropertyDescriptor(Lu, e);
        return typeof t != `object` || !t.configurable;
    }),
    zu = Function.prototype.call,
    Bu = Function.prototype.apply,
    Vu = class extends wu {
        constructor(e, t, n, r) {
            (super(e, t, n), (this.chainingBehavior = r));
        }
    };
J(Vu, `PluginAddChainableMethodEvent`);
var Hu = Vu;
function Uu(e, t, n, r) {
    let i = e;
    typeof r != `function` && (r = J(function () {}, `chainingBehavior`));
    let a = { method: n, chainingBehavior: r };
    ((i.__methods ||= {}),
        (i.__methods[t] = a),
        Object.defineProperty(e, t, {
            get: J(function () {
                a.chainingBehavior.call(this);
                function n(...e) {
                    Y(this, `lockSsfi`) || Y(this, `ssfi`, n);
                    let t = a.method.apply(this, e);
                    if (t !== void 0) return t;
                    let r = new X();
                    return (ql(this, r), r);
                }
                if ((J(n, `chainableMethodWrapper`), Ou(n, t, !0), Iu)) {
                    let e = Object.create(this);
                    ((e.call = zu), (e.apply = Bu), Object.setPrototypeOf(n, e));
                } else
                    Object.getOwnPropertyNames(e).forEach(function (t) {
                        if (Ru.indexOf(t) !== -1) return;
                        let r = Object.getOwnPropertyDescriptor(e, t);
                        r && Object.defineProperty(n, t, r);
                    });
                return (ql(this, n), ju(n));
            }, `chainableMethodGetter`),
            configurable: !0,
        }),
        Su.dispatchEvent(new Hu(`addChainableMethod`, t, n, r)));
}
J(Uu, `addChainableMethod`);
function Wu(e, t, n, r) {
    let i = e.__methods[t],
        a = i.chainingBehavior;
    i.chainingBehavior = J(function () {
        let e = r(a).call(this);
        if (e !== void 0) return e;
        let t = new X();
        return (ql(this, t), t);
    }, `overwritingChainableMethodGetter`);
    let o = i.method;
    i.method = J(function () {
        let e = n(o).apply(this, arguments);
        if (e !== void 0) return e;
        let t = new X();
        return (ql(this, t), t);
    }, `overwritingChainableMethodWrapper`);
}
J(Wu, `overwriteChainableMethod`);
function Gu(e, t) {
    return Wl(e) < Wl(t) ? -1 : 1;
}
J(Gu, `compareByInspect`);
function Ku(e) {
    return typeof Object.getOwnPropertySymbols == `function`
        ? Object.getOwnPropertySymbols(e).filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t)?.enumerable;
          })
        : [];
}
J(Ku, `getOwnEnumerablePropertySymbols`);
function qu(e) {
    return Object.keys(e).concat(Ku(e));
}
J(qu, `getOwnEnumerableProperties`);
var Ju = Number.isNaN;
function Yu(e) {
    let t = Vc(e);
    return [`Array`, `Object`, `Function`].indexOf(t) !== -1;
}
J(Yu, `isObjectType`);
function Xu(e, t) {
    let n = Y(e, `operator`),
        r = Y(e, `negate`),
        i = t[3],
        a = r ? t[2] : t[1];
    if (n) return String(n);
    if ((typeof a == `function` && (a = a()), (a ||= ``), !a)) return;
    let o = String(a);
    if (/\shave\s/.test(o)) return;
    let s = Yu(i);
    return /\snot\s/.test(o) ? (s ? `notDeepStrictEqual` : `notStrictEqual`) : s ? `deepStrictEqual` : `strictEqual`;
}
J(Xu, `getOperator`);
function Zu(e) {
    return e.name;
}
J(Zu, `getName`);
function Qu(e) {
    return Object.prototype.toString.call(e) === `[object RegExp]`;
}
J(Qu, `isRegExp`);
function $u(e) {
    return [`Number`, `BigInt`].includes(Vc(e));
}
J($u, `isNumeric`);
var { flag: Z } = jc;
([
    `to`,
    `be`,
    `been`,
    `is`,
    `and`,
    `has`,
    `have`,
    `with`,
    `that`,
    `which`,
    `at`,
    `of`,
    `same`,
    `but`,
    `does`,
    `still`,
    `also`,
].forEach(function (e) {
    X.addProperty(e);
}),
    X.addProperty(`not`, function () {
        Z(this, `negate`, !0);
    }),
    X.addProperty(`deep`, function () {
        Z(this, `deep`, !0);
    }),
    X.addProperty(`nested`, function () {
        Z(this, `nested`, !0);
    }),
    X.addProperty(`own`, function () {
        Z(this, `own`, !0);
    }),
    X.addProperty(`ordered`, function () {
        Z(this, `ordered`, !0);
    }),
    X.addProperty(`any`, function () {
        (Z(this, `any`, !0), Z(this, `all`, !1));
    }),
    X.addProperty(`all`, function () {
        (Z(this, `all`, !0), Z(this, `any`, !1));
    }));
var ed = {
    function: [`function`, `asyncfunction`, `generatorfunction`, `asyncgeneratorfunction`],
    asyncfunction: [`asyncfunction`, `asyncgeneratorfunction`],
    generatorfunction: [`generatorfunction`, `asyncgeneratorfunction`],
    asyncgeneratorfunction: [`asyncgeneratorfunction`],
};
function td(e, t) {
    (t && Z(this, `message`, t), (e = e.toLowerCase()));
    let n = Z(this, `object`),
        r = ~[`a`, `e`, `i`, `o`, `u`].indexOf(e.charAt(0)) ? `an ` : `a `,
        i = Vc(n).toLowerCase();
    ed.function.includes(e)
        ? this.assert(ed[e].includes(i), `expected #{this} to be ` + r + e, `expected #{this} not to be ` + r + e)
        : this.assert(e === i, `expected #{this} to be ` + r + e, `expected #{this} not to be ` + r + e);
}
(J(td, `an`), X.addChainableMethod(`an`, td), X.addChainableMethod(`a`, td));
function nd(e, t) {
    return (Ju(e) && Ju(t)) || e === t;
}
J(nd, `SameValueZero`);
function rd() {
    Z(this, `contains`, !0);
}
J(rd, `includeChainingBehavior`);
function id(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Vc(n).toLowerCase(),
        i = Z(this, `message`),
        a = Z(this, `negate`),
        o = Z(this, `ssfi`),
        s = Z(this, `deep`),
        c = s ? `deep ` : ``,
        l = s ? Z(this, `eql`) : nd;
    i = i ? i + `: ` : ``;
    let u = !1;
    switch (r) {
        case `string`:
            u = n.indexOf(e) !== -1;
            break;
        case `weakset`:
            if (s) throw new Wc(i + `unable to use .deep.include with WeakSet`, void 0, o);
            u = n.has(e);
            break;
        case `map`:
            n.forEach(function (t) {
                u ||= l(t, e);
            });
            break;
        case `set`:
            s
                ? n.forEach(function (t) {
                      u ||= l(t, e);
                  })
                : (u = n.has(e));
            break;
        case `array`:
            u = s
                ? n.some(function (t) {
                      return l(t, e);
                  })
                : n.indexOf(e) !== -1;
            break;
        default: {
            if (e !== Object(e))
                throw new Wc(
                    i +
                        `the given combination of arguments (` +
                        r +
                        ` and ` +
                        Vc(e).toLowerCase() +
                        `) is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a ` +
                        Vc(e).toLowerCase(),
                    void 0,
                    o,
                );
            let t = Object.keys(e),
                s = null,
                c = 0;
            if (
                (t.forEach(function (r) {
                    let i = new X(n);
                    if ((ql(this, i, !0), Z(i, `lockSsfi`, !0), !a || t.length === 1)) i.property(r, e[r]);
                    else
                        try {
                            i.property(r, e[r]);
                        } catch (e) {
                            if (!Mc.compatibleConstructor(e, Wc)) throw e;
                            (s === null && (s = e), c++);
                        }
                }, this),
                a && t.length > 1 && c === t.length)
            )
                throw s;
            return;
        }
    }
    this.assert(
        u,
        `expected #{this} to ` + c + `include ` + Wl(e),
        `expected #{this} to not ` + c + `include ` + Wl(e),
    );
}
(J(id, `include`),
    X.addChainableMethod(`include`, id, rd),
    X.addChainableMethod(`contain`, id, rd),
    X.addChainableMethod(`contains`, id, rd),
    X.addChainableMethod(`includes`, id, rd),
    X.addProperty(`ok`, function () {
        this.assert(Z(this, `object`), `expected #{this} to be truthy`, `expected #{this} to be falsy`);
    }),
    X.addProperty(`true`, function () {
        this.assert(
            !0 === Z(this, `object`),
            `expected #{this} to be true`,
            `expected #{this} to be false`,
            !Z(this, `negate`),
        );
    }),
    X.addProperty(`numeric`, function () {
        let e = Z(this, `object`);
        this.assert(
            [`Number`, `BigInt`].includes(Vc(e)),
            `expected #{this} to be numeric`,
            `expected #{this} to not be numeric`,
            !Z(this, `negate`),
        );
    }),
    X.addProperty(`callable`, function () {
        let e = Z(this, `object`),
            t = Z(this, `ssfi`),
            n = Z(this, `message`),
            r = n ? `${n}: ` : ``,
            i = Z(this, `negate`),
            a = i
                ? `${r}expected ${Wl(e)} not to be a callable function`
                : `${r}expected ${Wl(e)} to be a callable function`,
            o = [`Function`, `AsyncFunction`, `GeneratorFunction`, `AsyncGeneratorFunction`].includes(Vc(e));
        if ((o && i) || (!o && !i)) throw new Wc(a, void 0, t);
    }),
    X.addProperty(`false`, function () {
        this.assert(
            !1 === Z(this, `object`),
            `expected #{this} to be false`,
            `expected #{this} to be true`,
            !!Z(this, `negate`),
        );
    }),
    X.addProperty(`null`, function () {
        this.assert(Z(this, `object`) === null, `expected #{this} to be null`, `expected #{this} not to be null`);
    }),
    X.addProperty(`undefined`, function () {
        this.assert(
            Z(this, `object`) === void 0,
            `expected #{this} to be undefined`,
            `expected #{this} not to be undefined`,
        );
    }),
    X.addProperty(`NaN`, function () {
        this.assert(Ju(Z(this, `object`)), `expected #{this} to be NaN`, `expected #{this} not to be NaN`);
    }));
function ad() {
    let e = Z(this, `object`);
    this.assert(e != null, `expected #{this} to exist`, `expected #{this} to not exist`);
}
(J(ad, `assertExist`),
    X.addProperty(`exist`, ad),
    X.addProperty(`exists`, ad),
    X.addProperty(`empty`, function () {
        let e = Z(this, `object`),
            t = Z(this, `ssfi`),
            n = Z(this, `message`),
            r;
        switch (((n = n ? n + `: ` : ``), Vc(e).toLowerCase())) {
            case `array`:
            case `string`:
                r = e.length;
                break;
            case `map`:
            case `set`:
                r = e.size;
                break;
            case `weakmap`:
            case `weakset`:
                throw new Wc(n + `.empty was passed a weak collection`, void 0, t);
            case `function`:
                throw new Wc((n + `.empty was passed a function ` + Zu(e)).trim(), void 0, t);
            default:
                if (e !== Object(e)) throw new Wc(n + `.empty was passed non-string primitive ` + Wl(e), void 0, t);
                r = Object.keys(e).length;
        }
        this.assert(r === 0, `expected #{this} to be empty`, `expected #{this} not to be empty`);
    }));
function od() {
    let e = Vc(Z(this, `object`));
    this.assert(
        e === `Arguments`,
        `expected #{this} to be arguments but got ` + e,
        `expected #{this} to not be arguments`,
    );
}
(J(od, `checkArguments`), X.addProperty(`arguments`, od), X.addProperty(`Arguments`, od));
function sd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`);
    if (Z(this, `deep`)) {
        let t = Z(this, `lockSsfi`);
        (Z(this, `lockSsfi`, !0), this.eql(e), Z(this, `lockSsfi`, t));
    } else
        this.assert(
            e === n,
            `expected #{this} to equal #{exp}`,
            `expected #{this} to not equal #{exp}`,
            e,
            this._obj,
            !0,
        );
}
(J(sd, `assertEqual`), X.addMethod(`equal`, sd), X.addMethod(`equals`, sd), X.addMethod(`eq`, sd));
function cd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `eql`);
    this.assert(
        n(e, Z(this, `object`)),
        `expected #{this} to deeply equal #{exp}`,
        `expected #{this} to not deeply equal #{exp}`,
        e,
        this._obj,
        !0,
    );
}
(J(cd, `assertEql`), X.addMethod(`eql`, cd), X.addMethod(`eqls`, cd));
function ld(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `doLength`),
        i = Z(this, `message`),
        a = i ? i + `: ` : ``,
        o = Z(this, `ssfi`),
        s = Vc(n).toLowerCase(),
        c = Vc(e).toLowerCase();
    if (
        (r && s !== `map` && s !== `set` && new X(n, i, o, !0).to.have.property(`length`),
        !r && s === `date` && c !== `date`)
    )
        throw new Wc(a + `the argument to above must be a date`, void 0, o);
    if (!$u(e) && (r || $u(n))) throw new Wc(a + `the argument to above must be a number`, void 0, o);
    if (!r && s !== `date` && !$u(n)) {
        let e = s === `string` ? `'` + n + `'` : n;
        throw new Wc(a + `expected ` + e + ` to be a number or a date`, void 0, o);
    }
    if (r) {
        let t = `length`,
            r;
        (s === `map` || s === `set` ? ((t = `size`), (r = n.size)) : (r = n.length),
            this.assert(
                r > e,
                `expected #{this} to have a ` + t + ` above #{exp} but got #{act}`,
                `expected #{this} to not have a ` + t + ` above #{exp}`,
                e,
                r,
            ));
    } else this.assert(n > e, `expected #{this} to be above #{exp}`, `expected #{this} to be at most #{exp}`, e);
}
(J(ld, `assertAbove`), X.addMethod(`above`, ld), X.addMethod(`gt`, ld), X.addMethod(`greaterThan`, ld));
function ud(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `doLength`),
        i = Z(this, `message`),
        a = i ? i + `: ` : ``,
        o = Z(this, `ssfi`),
        s = Vc(n).toLowerCase(),
        c = Vc(e).toLowerCase(),
        l,
        u = !0;
    if (
        (r && s !== `map` && s !== `set` && new X(n, i, o, !0).to.have.property(`length`),
        !r && s === `date` && c !== `date`)
    )
        l = a + `the argument to least must be a date`;
    else if (!$u(e) && (r || $u(n))) l = a + `the argument to least must be a number`;
    else if (!r && s !== `date` && !$u(n)) {
        let e = s === `string` ? `'` + n + `'` : n;
        l = a + `expected ` + e + ` to be a number or a date`;
    } else u = !1;
    if (u) throw new Wc(l, void 0, o);
    if (r) {
        let t = `length`,
            r;
        (s === `map` || s === `set` ? ((t = `size`), (r = n.size)) : (r = n.length),
            this.assert(
                r >= e,
                `expected #{this} to have a ` + t + ` at least #{exp} but got #{act}`,
                `expected #{this} to have a ` + t + ` below #{exp}`,
                e,
                r,
            ));
    } else this.assert(n >= e, `expected #{this} to be at least #{exp}`, `expected #{this} to be below #{exp}`, e);
}
(J(ud, `assertLeast`), X.addMethod(`least`, ud), X.addMethod(`gte`, ud), X.addMethod(`greaterThanOrEqual`, ud));
function dd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `doLength`),
        i = Z(this, `message`),
        a = i ? i + `: ` : ``,
        o = Z(this, `ssfi`),
        s = Vc(n).toLowerCase(),
        c = Vc(e).toLowerCase(),
        l,
        u = !0;
    if (
        (r && s !== `map` && s !== `set` && new X(n, i, o, !0).to.have.property(`length`),
        !r && s === `date` && c !== `date`)
    )
        l = a + `the argument to below must be a date`;
    else if (!$u(e) && (r || $u(n))) l = a + `the argument to below must be a number`;
    else if (!r && s !== `date` && !$u(n)) {
        let e = s === `string` ? `'` + n + `'` : n;
        l = a + `expected ` + e + ` to be a number or a date`;
    } else u = !1;
    if (u) throw new Wc(l, void 0, o);
    if (r) {
        let t = `length`,
            r;
        (s === `map` || s === `set` ? ((t = `size`), (r = n.size)) : (r = n.length),
            this.assert(
                r < e,
                `expected #{this} to have a ` + t + ` below #{exp} but got #{act}`,
                `expected #{this} to not have a ` + t + ` below #{exp}`,
                e,
                r,
            ));
    } else this.assert(n < e, `expected #{this} to be below #{exp}`, `expected #{this} to be at least #{exp}`, e);
}
(J(dd, `assertBelow`), X.addMethod(`below`, dd), X.addMethod(`lt`, dd), X.addMethod(`lessThan`, dd));
function fd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `doLength`),
        i = Z(this, `message`),
        a = i ? i + `: ` : ``,
        o = Z(this, `ssfi`),
        s = Vc(n).toLowerCase(),
        c = Vc(e).toLowerCase(),
        l,
        u = !0;
    if (
        (r && s !== `map` && s !== `set` && new X(n, i, o, !0).to.have.property(`length`),
        !r && s === `date` && c !== `date`)
    )
        l = a + `the argument to most must be a date`;
    else if (!$u(e) && (r || $u(n))) l = a + `the argument to most must be a number`;
    else if (!r && s !== `date` && !$u(n)) {
        let e = s === `string` ? `'` + n + `'` : n;
        l = a + `expected ` + e + ` to be a number or a date`;
    } else u = !1;
    if (u) throw new Wc(l, void 0, o);
    if (r) {
        let t = `length`,
            r;
        (s === `map` || s === `set` ? ((t = `size`), (r = n.size)) : (r = n.length),
            this.assert(
                r <= e,
                `expected #{this} to have a ` + t + ` at most #{exp} but got #{act}`,
                `expected #{this} to have a ` + t + ` above #{exp}`,
                e,
                r,
            ));
    } else this.assert(n <= e, `expected #{this} to be at most #{exp}`, `expected #{this} to be above #{exp}`, e);
}
(J(fd, `assertMost`),
    X.addMethod(`most`, fd),
    X.addMethod(`lte`, fd),
    X.addMethod(`lessThanOrEqual`, fd),
    X.addMethod(`within`, function (e, t, n) {
        n && Z(this, `message`, n);
        let r = Z(this, `object`),
            i = Z(this, `doLength`),
            a = Z(this, `message`),
            o = a ? a + `: ` : ``,
            s = Z(this, `ssfi`),
            c = Vc(r).toLowerCase(),
            l = Vc(e).toLowerCase(),
            u = Vc(t).toLowerCase(),
            d,
            f = !0,
            p = l === `date` && u === `date` ? e.toISOString() + `..` + t.toISOString() : e + `..` + t;
        if (
            (i && c !== `map` && c !== `set` && new X(r, a, s, !0).to.have.property(`length`),
            !i && c === `date` && (l !== `date` || u !== `date`))
        )
            d = o + `the arguments to within must be dates`;
        else if ((!$u(e) || !$u(t)) && (i || $u(r))) d = o + `the arguments to within must be numbers`;
        else if (!i && c !== `date` && !$u(r)) {
            let e = c === `string` ? `'` + r + `'` : r;
            d = o + `expected ` + e + ` to be a number or a date`;
        } else f = !1;
        if (f) throw new Wc(d, void 0, s);
        if (i) {
            let n = `length`,
                i;
            (c === `map` || c === `set` ? ((n = `size`), (i = r.size)) : (i = r.length),
                this.assert(
                    i >= e && i <= t,
                    `expected #{this} to have a ` + n + ` within ` + p,
                    `expected #{this} to not have a ` + n + ` within ` + p,
                ));
        } else
            this.assert(
                r >= e && r <= t,
                `expected #{this} to be within ` + p,
                `expected #{this} to not be within ` + p,
            );
    }));
function pd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `ssfi`),
        i = Z(this, `message`),
        a;
    try {
        a = n instanceof e;
    } catch (t) {
        throw t instanceof TypeError
            ? ((i = i ? i + `: ` : ``),
              new Wc(i + `The instanceof assertion needs a constructor but ` + Vc(e) + ` was given.`, void 0, r))
            : t;
    }
    let o = Zu(e);
    ((o ??= `an unnamed constructor`),
        this.assert(a, `expected #{this} to be an instance of ` + o, `expected #{this} to not be an instance of ` + o));
}
(J(pd, `assertInstanceOf`), X.addMethod(`instanceof`, pd), X.addMethod(`instanceOf`, pd));
function md(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `nested`),
        i = Z(this, `own`),
        a = Z(this, `message`),
        o = Z(this, `object`),
        s = Z(this, `ssfi`),
        c = typeof e;
    if (((a = a ? a + `: ` : ``), r)) {
        if (c !== `string`)
            throw new Wc(a + `the argument to property must be a string when using nested syntax`, void 0, s);
    } else if (c !== `string` && c !== `number` && c !== `symbol`)
        throw new Wc(a + `the argument to property must be a string, number, or symbol`, void 0, s);
    if (r && i) throw new Wc(a + `The "nested" and "own" flags cannot be combined.`, void 0, s);
    if (o == null) throw new Wc(a + `Target cannot be null or undefined.`, void 0, s);
    let l = Z(this, `deep`),
        u = Z(this, `negate`),
        d = r ? bu(o, e) : null,
        f = r ? d.value : o[e],
        p = l ? Z(this, `eql`) : (e, t) => e === t,
        m = ``;
    (l && (m += `deep `), i && (m += `own `), r && (m += `nested `), (m += `property `));
    let h;
    ((h = i ? Object.prototype.hasOwnProperty.call(o, e) : r ? d.exists : _u(o, e)),
        (u && arguments.length !== 1) ||
            this.assert(h, `expected #{this} to have ` + m + Wl(e), `expected #{this} to not have ` + m + Wl(e)),
        arguments.length > 1 &&
            this.assert(
                h && p(t, f),
                `expected #{this} to have ` + m + Wl(e) + ` of #{exp}, but got #{act}`,
                `expected #{this} to not have ` + m + Wl(e) + ` of #{act}`,
                t,
                f,
            ),
        Z(this, `object`, f));
}
(J(md, `assertProperty`), X.addMethod(`property`, md));
function hd(e, t, n) {
    (Z(this, `own`, !0), md.apply(this, arguments));
}
(J(hd, `assertOwnProperty`), X.addMethod(`ownProperty`, hd), X.addMethod(`haveOwnProperty`, hd));
function gd(e, t, n) {
    (typeof t == `string` && ((n = t), (t = null)), n && Z(this, `message`, n));
    let r = Z(this, `object`),
        i = Object.getOwnPropertyDescriptor(Object(r), e),
        a = Z(this, `eql`);
    (i && t
        ? this.assert(
              a(t, i),
              `expected the own property descriptor for ` + Wl(e) + ` on #{this} to match ` + Wl(t) + `, got ` + Wl(i),
              `expected the own property descriptor for ` + Wl(e) + ` on #{this} to not match ` + Wl(t),
              t,
              i,
              !0,
          )
        : this.assert(
              i,
              `expected #{this} to have an own property descriptor for ` + Wl(e),
              `expected #{this} to not have an own property descriptor for ` + Wl(e),
          ),
        Z(this, `object`, i));
}
(J(gd, `assertOwnPropertyDescriptor`),
    X.addMethod(`ownPropertyDescriptor`, gd),
    X.addMethod(`haveOwnPropertyDescriptor`, gd));
function _d() {
    Z(this, `doLength`, !0);
}
J(_d, `assertLengthChain`);
function vd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Vc(n).toLowerCase(),
        i = Z(this, `message`),
        a = Z(this, `ssfi`),
        o = `length`,
        s;
    switch (r) {
        case `map`:
        case `set`:
            ((o = `size`), (s = n.size));
            break;
        default:
            (new X(n, i, a, !0).to.have.property(`length`), (s = n.length));
    }
    this.assert(
        s == e,
        `expected #{this} to have a ` + o + ` of #{exp} but got #{act}`,
        `expected #{this} to not have a ` + o + ` of #{act}`,
        e,
        s,
    );
}
(J(vd, `assertLength`), X.addChainableMethod(`length`, vd, _d), X.addChainableMethod(`lengthOf`, vd, _d));
function yd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`);
    this.assert(e.exec(n), `expected #{this} to match ` + e, `expected #{this} not to match ` + e);
}
(J(yd, `assertMatch`),
    X.addMethod(`match`, yd),
    X.addMethod(`matches`, yd),
    X.addMethod(`string`, function (e, t) {
        t && Z(this, `message`, t);
        let n = Z(this, `object`);
        (new X(n, Z(this, `message`), Z(this, `ssfi`), !0).is.a(`string`),
            this.assert(
                ~n.indexOf(e),
                `expected #{this} to contain ` + Wl(e),
                `expected #{this} to not contain ` + Wl(e),
            ));
    }));
function bd(e) {
    let t = Z(this, `object`),
        n = Vc(t),
        r = Vc(e),
        i = Z(this, `ssfi`),
        a = Z(this, `deep`),
        o,
        s = ``,
        c,
        l = !0,
        u = Z(this, `message`);
    u = u ? u + `: ` : ``;
    let d =
        u +
        `when testing keys against an object or an array you must give a single Array|Object|String argument or multiple String arguments`;
    if (n === `Map` || n === `Set`)
        ((s = a ? `deeply ` : ``),
            (c = []),
            t.forEach(function (e, t) {
                c.push(t);
            }),
            r !== `Array` && (e = Array.prototype.slice.call(arguments)));
    else {
        switch (((c = qu(t)), r)) {
            case `Array`:
                if (arguments.length > 1) throw new Wc(d, void 0, i);
                break;
            case `Object`:
                if (arguments.length > 1) throw new Wc(d, void 0, i);
                e = Object.keys(e);
                break;
            default:
                e = Array.prototype.slice.call(arguments);
        }
        e = e.map(function (e) {
            return typeof e == `symbol` ? e : String(e);
        });
    }
    if (!e.length) throw new Wc(u + `keys required`, void 0, i);
    let f = e.length,
        p = Z(this, `any`),
        m = Z(this, `all`),
        h = e,
        g = a ? Z(this, `eql`) : (e, t) => e === t;
    !p && !m && (m = !0);
    let _ = [...new Set(h)];
    if (
        (p &&
            (l = _.some(function (e) {
                return c.some(function (t) {
                    return g(e, t);
                });
            })),
        m &&
            ((l = _.every(function (e) {
                return c.some(function (t) {
                    return g(e, t);
                });
            })),
            Z(this, `contains`) || (l &&= _.length == c.length)),
        f > 1)
    ) {
        e = e.map(function (e) {
            return Wl(e);
        });
        let t = e.pop();
        (m && (o = e.join(`, `) + `, and ` + t), p && (o = e.join(`, `) + `, or ` + t));
    } else o = Wl(e[0]);
    ((o = (f > 1 ? `keys ` : `key `) + o),
        (o = (Z(this, `contains`) ? `contain ` : `have `) + o),
        this.assert(
            l,
            `expected #{this} to ` + s + o,
            `expected #{this} to not ` + s + o,
            h.slice(0).sort(Gu),
            c.sort(Gu),
            !0,
        ));
}
(J(bd, `assertKeys`), X.addMethod(`keys`, bd), X.addMethod(`key`, bd));
function xd(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `object`),
        i = Z(this, `ssfi`),
        a = Z(this, `message`),
        o = Z(this, `negate`) || !1;
    (new X(r, a, i, !0).is.a(`function`), (Qu(e) || typeof e == `string`) && ((t = e), (e = null)));
    let s,
        c = !1;
    try {
        r();
    } catch (e) {
        ((c = !0), (s = e));
    }
    let l = e === void 0 && t === void 0,
        u = !!(e && t),
        d = !1,
        f = !1;
    if (l || (!l && !o)) {
        let t = `an error`;
        e instanceof Error ? (t = `#{exp}`) : e && (t = Mc.getConstructorName(e));
        let n = s;
        if (s instanceof Error) n = s.toString();
        else if (typeof s == `string`) n = s;
        else if (s && (typeof s == `object` || typeof s == `function`))
            try {
                n = Mc.getConstructorName(s);
            } catch {}
        this.assert(
            c,
            `expected #{this} to throw ` + t,
            `expected #{this} to not throw an error but #{act} was thrown`,
            e && e.toString(),
            n,
        );
    }
    if (
        (e &&
            s &&
            (e instanceof Error &&
                Mc.compatibleInstance(s, e) === o &&
                (u && o
                    ? (d = !0)
                    : this.assert(
                          o,
                          `expected #{this} to throw #{exp} but #{act} was thrown`,
                          `expected #{this} to not throw #{exp}` + (s && !o ? ` but #{act} was thrown` : ``),
                          e.toString(),
                          s.toString(),
                      )),
            Mc.compatibleConstructor(s, e) === o &&
                (u && o
                    ? (d = !0)
                    : this.assert(
                          o,
                          `expected #{this} to throw #{exp} but #{act} was thrown`,
                          `expected #{this} to not throw #{exp}` + (s ? ` but #{act} was thrown` : ``),
                          e instanceof Error ? e.toString() : e && Mc.getConstructorName(e),
                          s instanceof Error ? s.toString() : s && Mc.getConstructorName(s),
                      ))),
        s && t != null)
    ) {
        let e = `including`;
        (Qu(t) && (e = `matching`),
            Mc.compatibleMessage(s, t) === o &&
                (u && o
                    ? (f = !0)
                    : this.assert(
                          o,
                          `expected #{this} to throw error ` + e + ` #{exp} but got #{act}`,
                          `expected #{this} to throw error not ` + e + ` #{exp}`,
                          t,
                          Mc.getMessage(s),
                      )));
    }
    (d &&
        f &&
        this.assert(
            o,
            `expected #{this} to throw #{exp} but #{act} was thrown`,
            `expected #{this} to not throw #{exp}` + (s ? ` but #{act} was thrown` : ``),
            e instanceof Error ? e.toString() : e && Mc.getConstructorName(e),
            s instanceof Error ? s.toString() : s && Mc.getConstructorName(s),
        ),
        Z(this, `object`, s));
}
(J(xd, `assertThrows`), X.addMethod(`throw`, xd), X.addMethod(`throws`, xd), X.addMethod(`Throw`, xd));
function Sd(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `itself`),
        i = typeof n == `function` && !r ? n.prototype[e] : n[e];
    this.assert(
        typeof i == `function`,
        `expected #{this} to respond to ` + Wl(e),
        `expected #{this} to not respond to ` + Wl(e),
    );
}
(J(Sd, `respondTo`),
    X.addMethod(`respondTo`, Sd),
    X.addMethod(`respondsTo`, Sd),
    X.addProperty(`itself`, function () {
        Z(this, `itself`, !0);
    }));
function Cd(e, t) {
    t && Z(this, `message`, t);
    let n = e(Z(this, `object`));
    this.assert(
        n,
        `expected #{this} to satisfy ` + Gl(e),
        `expected #{this} to not satisfy` + Gl(e),
        !Z(this, `negate`),
        n,
    );
}
(J(Cd, `satisfy`), X.addMethod(`satisfy`, Cd), X.addMethod(`satisfies`, Cd));
function wd(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `object`),
        i = Z(this, `message`),
        a = Z(this, `ssfi`);
    new X(r, i, a, !0).is.numeric;
    let o = 'A `delta` value is required for `closeTo`';
    if (t == null || (new X(t, i, a, !0).is.numeric, (o = 'A `expected` value is required for `closeTo`'), e == null))
        throw new Wc(i ? `${i}: ${o}` : o, void 0, a);
    new X(e, i, a, !0).is.numeric;
    let s = J((e) => (e < 0 ? -e : e), `abs`),
        c = J((e) => parseFloat(parseFloat(e).toPrecision(12)), `strip`);
    this.assert(
        c(s(r - e)) <= t,
        `expected #{this} to be close to ` + e + ` +/- ` + t,
        `expected #{this} not to be close to ` + e + ` +/- ` + t,
    );
}
(J(wd, `closeTo`), X.addMethod(`closeTo`, wd), X.addMethod(`approximately`, wd));
function Td(e, t, n, r, i) {
    let a = Array.from(t),
        o = Array.from(e);
    if (!r) {
        if (o.length !== a.length) return !1;
        a = a.slice();
    }
    return o.every(function (e, t) {
        if (i) return n ? n(e, a[t]) : e === a[t];
        if (!n) {
            let t = a.indexOf(e);
            return t !== -1 && (r || a.splice(t, 1), !0);
        }
        return a.some(function (t, i) {
            return n(e, t) ? (r || a.splice(i, 1), !0) : !1;
        });
    });
}
(J(Td, `isSubsetOf`),
    X.addMethod(`members`, function (e, t) {
        t && Z(this, `message`, t);
        let n = Z(this, `object`),
            r = Z(this, `message`),
            i = Z(this, `ssfi`);
        (new X(n, r, i, !0).to.be.iterable, new X(e, r, i, !0).to.be.iterable);
        let a = Z(this, `contains`),
            o = Z(this, `ordered`),
            s,
            c,
            l;
        a
            ? ((s = o ? `an ordered superset` : `a superset`),
              (c = `expected #{this} to be ` + s + ` of #{exp}`),
              (l = `expected #{this} to not be ` + s + ` of #{exp}`))
            : ((s = o ? `ordered members` : `members`),
              (c = `expected #{this} to have the same ` + s + ` as #{exp}`),
              (l = `expected #{this} to not have the same ` + s + ` as #{exp}`));
        let u = Z(this, `deep`) ? Z(this, `eql`) : void 0;
        this.assert(Td(e, n, u, a, o), c, l, e, n, !0);
    }),
    X.addProperty(`iterable`, function (e) {
        e && Z(this, `message`, e);
        let t = Z(this, `object`);
        this.assert(
            t != null && typeof t[Symbol.iterator] == `function`,
            `expected #{this} to be an iterable`,
            `expected #{this} to not be an iterable`,
            t,
        );
    }));
function Ed(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `object`),
        r = Z(this, `message`),
        i = Z(this, `ssfi`),
        a = Z(this, `contains`),
        o = Z(this, `deep`),
        s = Z(this, `eql`);
    (new X(e, r, i, !0).to.be.an(`array`),
        a
            ? this.assert(
                  e.some(function (e) {
                      return (
                          n.indexOf(e) > -1 ||
                          (o &&
                              Array.isArray(n) &&
                              n.some(function (t) {
                                  return s(t, e);
                              }))
                      );
                  }),
                  `expected #{this} to ` + (o ? `deeply ` : ``) + `contain one of #{exp}`,
                  `expected #{this} to not ` + (o ? `deeply ` : ``) + `contain one of #{exp}`,
                  e,
                  n,
              )
            : o
              ? this.assert(
                    e.some(function (e) {
                        return s(n, e);
                    }),
                    `expected #{this} to deeply equal one of #{exp}`,
                    `expected #{this} to not deeply equal one of #{exp}`,
                    e,
                    n,
                )
              : this.assert(
                    e.indexOf(n) > -1,
                    `expected #{this} to be one of #{exp}`,
                    `expected #{this} to not be one of #{exp}`,
                    e,
                    n,
                ));
}
(J(Ed, `oneOf`), X.addMethod(`oneOf`, Ed));
function Dd(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `object`),
        i = Z(this, `message`),
        a = Z(this, `ssfi`);
    new X(r, i, a, !0).is.a(`function`);
    let o;
    (t == null
        ? (new X(e, i, a, !0).is.a(`function`), (o = e()))
        : (new X(e, i, a, !0).to.have.property(t), (o = e[t])),
        r());
    let s = t == null ? e() : e[t],
        c = t == null ? o : `.` + t;
    (Z(this, `deltaMsgObj`, c),
        Z(this, `initialDeltaValue`, o),
        Z(this, `finalDeltaValue`, s),
        Z(this, `deltaBehavior`, `change`),
        Z(this, `realDelta`, s !== o),
        this.assert(o !== s, `expected ` + c + ` to change`, `expected ` + c + ` to not change`));
}
(J(Dd, `assertChanges`), X.addMethod(`change`, Dd), X.addMethod(`changes`, Dd));
function Od(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `object`),
        i = Z(this, `message`),
        a = Z(this, `ssfi`);
    new X(r, i, a, !0).is.a(`function`);
    let o;
    (t == null
        ? (new X(e, i, a, !0).is.a(`function`), (o = e()))
        : (new X(e, i, a, !0).to.have.property(t), (o = e[t])),
        new X(o, i, a, !0).is.a(`number`),
        r());
    let s = t == null ? e() : e[t],
        c = t == null ? o : `.` + t;
    (Z(this, `deltaMsgObj`, c),
        Z(this, `initialDeltaValue`, o),
        Z(this, `finalDeltaValue`, s),
        Z(this, `deltaBehavior`, `increase`),
        Z(this, `realDelta`, s - o),
        this.assert(s - o > 0, `expected ` + c + ` to increase`, `expected ` + c + ` to not increase`));
}
(J(Od, `assertIncreases`), X.addMethod(`increase`, Od), X.addMethod(`increases`, Od));
function kd(e, t, n) {
    n && Z(this, `message`, n);
    let r = Z(this, `object`),
        i = Z(this, `message`),
        a = Z(this, `ssfi`);
    new X(r, i, a, !0).is.a(`function`);
    let o;
    (t == null
        ? (new X(e, i, a, !0).is.a(`function`), (o = e()))
        : (new X(e, i, a, !0).to.have.property(t), (o = e[t])),
        new X(o, i, a, !0).is.a(`number`),
        r());
    let s = t == null ? e() : e[t],
        c = t == null ? o : `.` + t;
    (Z(this, `deltaMsgObj`, c),
        Z(this, `initialDeltaValue`, o),
        Z(this, `finalDeltaValue`, s),
        Z(this, `deltaBehavior`, `decrease`),
        Z(this, `realDelta`, o - s),
        this.assert(s - o < 0, `expected ` + c + ` to decrease`, `expected ` + c + ` to not decrease`));
}
(J(kd, `assertDecreases`), X.addMethod(`decrease`, kd), X.addMethod(`decreases`, kd));
function Ad(e, t) {
    t && Z(this, `message`, t);
    let n = Z(this, `deltaMsgObj`),
        r = Z(this, `initialDeltaValue`),
        i = Z(this, `finalDeltaValue`),
        a = Z(this, `deltaBehavior`),
        o = Z(this, `realDelta`),
        s;
    ((s = a === `change` ? Math.abs(i - r) === Math.abs(e) : o === Math.abs(e)),
        this.assert(s, `expected ` + n + ` to ` + a + ` by ` + e, `expected ` + n + ` to not ` + a + ` by ` + e));
}
(J(Ad, `assertDelta`),
    X.addMethod(`by`, Ad),
    X.addProperty(`extensible`, function () {
        let e = Z(this, `object`),
            t = e === Object(e) && Object.isExtensible(e);
        this.assert(t, `expected #{this} to be extensible`, `expected #{this} to not be extensible`);
    }),
    X.addProperty(`sealed`, function () {
        let e = Z(this, `object`),
            t = e !== Object(e) || Object.isSealed(e);
        this.assert(t, `expected #{this} to be sealed`, `expected #{this} to not be sealed`);
    }),
    X.addProperty(`frozen`, function () {
        let e = Z(this, `object`),
            t = e !== Object(e) || Object.isFrozen(e);
        this.assert(t, `expected #{this} to be frozen`, `expected #{this} to not be frozen`);
    }),
    X.addProperty(`finite`, function (e) {
        let t = Z(this, `object`);
        this.assert(
            typeof t == `number` && isFinite(t),
            `expected #{this} to be a finite number`,
            `expected #{this} to not be a finite number`,
        );
    }));
function jd(e, t) {
    return e === t
        ? !0
        : typeof t == typeof e
          ? typeof e != `object` || !e
              ? e === t
              : t
                ? Array.isArray(e)
                    ? Array.isArray(t)
                        ? e.every(function (e) {
                              return t.some(function (t) {
                                  return jd(e, t);
                              });
                          })
                        : !1
                    : e instanceof Date
                      ? t instanceof Date && e.getTime() === t.getTime()
                      : Object.keys(e).every(function (n) {
                            let r = e[n],
                                i = t[n];
                            return typeof r == `object` && r && i !== null
                                ? jd(r, i)
                                : typeof r == `function`
                                  ? r(i)
                                  : i === r;
                        })
                : !1
          : !1;
}
(J(jd, `compareSubset`),
    X.addMethod(`containSubset`, function (e) {
        let t = Y(this, `object`),
            n = Ul.showDiff;
        this.assert(
            jd(e, t),
            `expected #{act} to contain subset #{exp}`,
            `expected #{act} to not contain subset #{exp}`,
            e,
            t,
            n,
        );
    }));
function Md(e, t) {
    return new X(e, t);
}
(J(Md, `expect`),
    (Md.fail = function (e, t, n, r) {
        let i = n;
        throw (
            arguments.length < 2 && ((i = e), (e = void 0)),
            new Wc(i || `expect.fail()`, { actual: e, expected: t, operator: r }, Md.fail)
        );
    }));
var Nd = {};
kc(Nd, { Should: () => Id, should: () => Fd });
function Pd() {
    function e() {
        return this instanceof String ||
            this instanceof Number ||
            this instanceof Boolean ||
            (typeof Symbol == `function` && this instanceof Symbol) ||
            (typeof BigInt == `function` && this instanceof BigInt)
            ? new X(this.valueOf(), null, e)
            : new X(this, null, e);
    }
    J(e, `shouldGetter`);
    function t(e) {
        Object.defineProperty(this, 'should', { value: e, enumerable: !0, configurable: !0, writable: !0 });
    }
    (J(t, `shouldSetter`), Object.defineProperty(Object.prototype, 'should', { set: t, get: e, configurable: !0 }));
    let n = {};
    return (
        (n.fail = function (e, t, r, i) {
            throw (
                arguments.length < 2 && ((r = e), (e = void 0)),
                (r ||= `should.fail()`),
                new Wc(r, { actual: e, expected: t, operator: i }, n.fail)
            );
        }),
        (n.equal = function (e, t, n) {
            new X(e, n).to.equal(t);
        }),
        (n.Throw = function (e, t, n, r) {
            new X(e, r).to.Throw(t, n);
        }),
        (n.exist = function (e, t) {
            new X(e, t).to.exist;
        }),
        (n.not = {}),
        (n.not.equal = function (e, t, n) {
            new X(e, n).to.not.equal(t);
        }),
        (n.not.Throw = function (e, t, n, r) {
            new X(e, r).to.not.Throw(t, n);
        }),
        (n.not.exist = function (e, t) {
            new X(e, t).to.not.exist;
        }),
        (n.throw = n.Throw),
        (n.not.throw = n.not.Throw),
        n
    );
}
J(Pd, `loadShould`);
var Fd = Pd,
    Id = Pd;
function Q(e, t) {
    new X(null, null, Q, !0).assert(e, t, `[ negation message unavailable ]`);
}
(J(Q, `assert`),
    (Q.fail = function (e, t, n, r) {
        throw (
            arguments.length < 2 && ((n = e), (e = void 0)),
            (n ||= `assert.fail()`),
            new Wc(n, { actual: e, expected: t, operator: r }, Q.fail)
        );
    }),
    (Q.isOk = function (e, t) {
        new X(e, t, Q.isOk, !0).is.ok;
    }),
    (Q.isNotOk = function (e, t) {
        new X(e, t, Q.isNotOk, !0).is.not.ok;
    }),
    (Q.equal = function (e, t, n) {
        let r = new X(e, n, Q.equal, !0);
        r.assert(
            t == Y(r, `object`),
            `expected #{this} to equal #{exp}`,
            `expected #{this} to not equal #{act}`,
            t,
            e,
            !0,
        );
    }),
    (Q.notEqual = function (e, t, n) {
        let r = new X(e, n, Q.notEqual, !0);
        r.assert(
            t != Y(r, `object`),
            `expected #{this} to not equal #{exp}`,
            `expected #{this} to equal #{act}`,
            t,
            e,
            !0,
        );
    }),
    (Q.strictEqual = function (e, t, n) {
        new X(e, n, Q.strictEqual, !0).to.equal(t);
    }),
    (Q.notStrictEqual = function (e, t, n) {
        new X(e, n, Q.notStrictEqual, !0).to.not.equal(t);
    }),
    (Q.deepEqual = Q.deepStrictEqual =
        function (e, t, n) {
            new X(e, n, Q.deepEqual, !0).to.eql(t);
        }),
    (Q.notDeepEqual = function (e, t, n) {
        new X(e, n, Q.notDeepEqual, !0).to.not.eql(t);
    }),
    (Q.isAbove = function (e, t, n) {
        new X(e, n, Q.isAbove, !0).to.be.above(t);
    }),
    (Q.isAtLeast = function (e, t, n) {
        new X(e, n, Q.isAtLeast, !0).to.be.least(t);
    }),
    (Q.isBelow = function (e, t, n) {
        new X(e, n, Q.isBelow, !0).to.be.below(t);
    }),
    (Q.isAtMost = function (e, t, n) {
        new X(e, n, Q.isAtMost, !0).to.be.most(t);
    }),
    (Q.isTrue = function (e, t) {
        new X(e, t, Q.isTrue, !0).is.true;
    }),
    (Q.isNotTrue = function (e, t) {
        new X(e, t, Q.isNotTrue, !0).to.not.equal(!0);
    }),
    (Q.isFalse = function (e, t) {
        new X(e, t, Q.isFalse, !0).is.false;
    }),
    (Q.isNotFalse = function (e, t) {
        new X(e, t, Q.isNotFalse, !0).to.not.equal(!1);
    }),
    (Q.isNull = function (e, t) {
        new X(e, t, Q.isNull, !0).to.equal(null);
    }),
    (Q.isNotNull = function (e, t) {
        new X(e, t, Q.isNotNull, !0).to.not.equal(null);
    }),
    (Q.isNaN = function (e, t) {
        new X(e, t, Q.isNaN, !0).to.be.NaN;
    }),
    (Q.isNotNaN = function (e, t) {
        new X(e, t, Q.isNotNaN, !0).not.to.be.NaN;
    }),
    (Q.exists = function (e, t) {
        new X(e, t, Q.exists, !0).to.exist;
    }),
    (Q.notExists = function (e, t) {
        new X(e, t, Q.notExists, !0).to.not.exist;
    }),
    (Q.isUndefined = function (e, t) {
        new X(e, t, Q.isUndefined, !0).to.equal(void 0);
    }),
    (Q.isDefined = function (e, t) {
        new X(e, t, Q.isDefined, !0).to.not.equal(void 0);
    }),
    (Q.isCallable = function (e, t) {
        new X(e, t, Q.isCallable, !0).is.callable;
    }),
    (Q.isNotCallable = function (e, t) {
        new X(e, t, Q.isNotCallable, !0).is.not.callable;
    }),
    (Q.isObject = function (e, t) {
        new X(e, t, Q.isObject, !0).to.be.a(`object`);
    }),
    (Q.isNotObject = function (e, t) {
        new X(e, t, Q.isNotObject, !0).to.not.be.a(`object`);
    }),
    (Q.isArray = function (e, t) {
        new X(e, t, Q.isArray, !0).to.be.an(`array`);
    }),
    (Q.isNotArray = function (e, t) {
        new X(e, t, Q.isNotArray, !0).to.not.be.an(`array`);
    }),
    (Q.isString = function (e, t) {
        new X(e, t, Q.isString, !0).to.be.a(`string`);
    }),
    (Q.isNotString = function (e, t) {
        new X(e, t, Q.isNotString, !0).to.not.be.a(`string`);
    }),
    (Q.isNumber = function (e, t) {
        new X(e, t, Q.isNumber, !0).to.be.a(`number`);
    }),
    (Q.isNotNumber = function (e, t) {
        new X(e, t, Q.isNotNumber, !0).to.not.be.a(`number`);
    }),
    (Q.isNumeric = function (e, t) {
        new X(e, t, Q.isNumeric, !0).is.numeric;
    }),
    (Q.isNotNumeric = function (e, t) {
        new X(e, t, Q.isNotNumeric, !0).is.not.numeric;
    }),
    (Q.isFinite = function (e, t) {
        new X(e, t, Q.isFinite, !0).to.be.finite;
    }),
    (Q.isBoolean = function (e, t) {
        new X(e, t, Q.isBoolean, !0).to.be.a(`boolean`);
    }),
    (Q.isNotBoolean = function (e, t) {
        new X(e, t, Q.isNotBoolean, !0).to.not.be.a(`boolean`);
    }),
    (Q.typeOf = function (e, t, n) {
        new X(e, n, Q.typeOf, !0).to.be.a(t);
    }),
    (Q.notTypeOf = function (e, t, n) {
        new X(e, n, Q.notTypeOf, !0).to.not.be.a(t);
    }),
    (Q.instanceOf = function (e, t, n) {
        new X(e, n, Q.instanceOf, !0).to.be.instanceOf(t);
    }),
    (Q.notInstanceOf = function (e, t, n) {
        new X(e, n, Q.notInstanceOf, !0).to.not.be.instanceOf(t);
    }),
    (Q.include = function (e, t, n) {
        new X(e, n, Q.include, !0).include(t);
    }),
    (Q.notInclude = function (e, t, n) {
        new X(e, n, Q.notInclude, !0).not.include(t);
    }),
    (Q.deepInclude = function (e, t, n) {
        new X(e, n, Q.deepInclude, !0).deep.include(t);
    }),
    (Q.notDeepInclude = function (e, t, n) {
        new X(e, n, Q.notDeepInclude, !0).not.deep.include(t);
    }),
    (Q.nestedInclude = function (e, t, n) {
        new X(e, n, Q.nestedInclude, !0).nested.include(t);
    }),
    (Q.notNestedInclude = function (e, t, n) {
        new X(e, n, Q.notNestedInclude, !0).not.nested.include(t);
    }),
    (Q.deepNestedInclude = function (e, t, n) {
        new X(e, n, Q.deepNestedInclude, !0).deep.nested.include(t);
    }),
    (Q.notDeepNestedInclude = function (e, t, n) {
        new X(e, n, Q.notDeepNestedInclude, !0).not.deep.nested.include(t);
    }),
    (Q.ownInclude = function (e, t, n) {
        new X(e, n, Q.ownInclude, !0).own.include(t);
    }),
    (Q.notOwnInclude = function (e, t, n) {
        new X(e, n, Q.notOwnInclude, !0).not.own.include(t);
    }),
    (Q.deepOwnInclude = function (e, t, n) {
        new X(e, n, Q.deepOwnInclude, !0).deep.own.include(t);
    }),
    (Q.notDeepOwnInclude = function (e, t, n) {
        new X(e, n, Q.notDeepOwnInclude, !0).not.deep.own.include(t);
    }),
    (Q.match = function (e, t, n) {
        new X(e, n, Q.match, !0).to.match(t);
    }),
    (Q.notMatch = function (e, t, n) {
        new X(e, n, Q.notMatch, !0).to.not.match(t);
    }),
    (Q.property = function (e, t, n) {
        new X(e, n, Q.property, !0).to.have.property(t);
    }),
    (Q.notProperty = function (e, t, n) {
        new X(e, n, Q.notProperty, !0).to.not.have.property(t);
    }),
    (Q.propertyVal = function (e, t, n, r) {
        new X(e, r, Q.propertyVal, !0).to.have.property(t, n);
    }),
    (Q.notPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notPropertyVal, !0).to.not.have.property(t, n);
    }),
    (Q.deepPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.deepPropertyVal, !0).to.have.deep.property(t, n);
    }),
    (Q.notDeepPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notDeepPropertyVal, !0).to.not.have.deep.property(t, n);
    }),
    (Q.ownProperty = function (e, t, n) {
        new X(e, n, Q.ownProperty, !0).to.have.own.property(t);
    }),
    (Q.notOwnProperty = function (e, t, n) {
        new X(e, n, Q.notOwnProperty, !0).to.not.have.own.property(t);
    }),
    (Q.ownPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.ownPropertyVal, !0).to.have.own.property(t, n);
    }),
    (Q.notOwnPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notOwnPropertyVal, !0).to.not.have.own.property(t, n);
    }),
    (Q.deepOwnPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.deepOwnPropertyVal, !0).to.have.deep.own.property(t, n);
    }),
    (Q.notDeepOwnPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notDeepOwnPropertyVal, !0).to.not.have.deep.own.property(t, n);
    }),
    (Q.nestedProperty = function (e, t, n) {
        new X(e, n, Q.nestedProperty, !0).to.have.nested.property(t);
    }),
    (Q.notNestedProperty = function (e, t, n) {
        new X(e, n, Q.notNestedProperty, !0).to.not.have.nested.property(t);
    }),
    (Q.nestedPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.nestedPropertyVal, !0).to.have.nested.property(t, n);
    }),
    (Q.notNestedPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notNestedPropertyVal, !0).to.not.have.nested.property(t, n);
    }),
    (Q.deepNestedPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.deepNestedPropertyVal, !0).to.have.deep.nested.property(t, n);
    }),
    (Q.notDeepNestedPropertyVal = function (e, t, n, r) {
        new X(e, r, Q.notDeepNestedPropertyVal, !0).to.not.have.deep.nested.property(t, n);
    }),
    (Q.lengthOf = function (e, t, n) {
        new X(e, n, Q.lengthOf, !0).to.have.lengthOf(t);
    }),
    (Q.hasAnyKeys = function (e, t, n) {
        new X(e, n, Q.hasAnyKeys, !0).to.have.any.keys(t);
    }),
    (Q.hasAllKeys = function (e, t, n) {
        new X(e, n, Q.hasAllKeys, !0).to.have.all.keys(t);
    }),
    (Q.containsAllKeys = function (e, t, n) {
        new X(e, n, Q.containsAllKeys, !0).to.contain.all.keys(t);
    }),
    (Q.doesNotHaveAnyKeys = function (e, t, n) {
        new X(e, n, Q.doesNotHaveAnyKeys, !0).to.not.have.any.keys(t);
    }),
    (Q.doesNotHaveAllKeys = function (e, t, n) {
        new X(e, n, Q.doesNotHaveAllKeys, !0).to.not.have.all.keys(t);
    }),
    (Q.hasAnyDeepKeys = function (e, t, n) {
        new X(e, n, Q.hasAnyDeepKeys, !0).to.have.any.deep.keys(t);
    }),
    (Q.hasAllDeepKeys = function (e, t, n) {
        new X(e, n, Q.hasAllDeepKeys, !0).to.have.all.deep.keys(t);
    }),
    (Q.containsAllDeepKeys = function (e, t, n) {
        new X(e, n, Q.containsAllDeepKeys, !0).to.contain.all.deep.keys(t);
    }),
    (Q.doesNotHaveAnyDeepKeys = function (e, t, n) {
        new X(e, n, Q.doesNotHaveAnyDeepKeys, !0).to.not.have.any.deep.keys(t);
    }),
    (Q.doesNotHaveAllDeepKeys = function (e, t, n) {
        new X(e, n, Q.doesNotHaveAllDeepKeys, !0).to.not.have.all.deep.keys(t);
    }),
    (Q.throws = function (e, t, n, r) {
        return (
            (typeof t == `string` || t instanceof RegExp) && ((n = t), (t = null)),
            Y(new X(e, r, Q.throws, !0).to.throw(t, n), `object`)
        );
    }),
    (Q.doesNotThrow = function (e, t, n, r) {
        ((typeof t == `string` || t instanceof RegExp) && ((n = t), (t = null)),
            new X(e, r, Q.doesNotThrow, !0).to.not.throw(t, n));
    }),
    (Q.operator = function (e, t, n, r) {
        let i;
        switch (t) {
            case `==`:
                i = e == n;
                break;
            case `===`:
                i = e === n;
                break;
            case `>`:
                i = e > n;
                break;
            case `>=`:
                i = e >= n;
                break;
            case `<`:
                i = e < n;
                break;
            case `<=`:
                i = e <= n;
                break;
            case `!=`:
                i = e != n;
                break;
            case `!==`:
                i = e !== n;
                break;
            default:
                throw ((r &&= r + `: `), new Wc(r + `Invalid operator "` + t + `"`, void 0, Q.operator));
        }
        let a = new X(i, r, Q.operator, !0);
        a.assert(
            !0 === Y(a, `object`),
            `expected ` + Wl(e) + ` to be ` + t + ` ` + Wl(n),
            `expected ` + Wl(e) + ` to not be ` + t + ` ` + Wl(n),
        );
    }),
    (Q.closeTo = function (e, t, n, r) {
        new X(e, r, Q.closeTo, !0).to.be.closeTo(t, n);
    }),
    (Q.approximately = function (e, t, n, r) {
        new X(e, r, Q.approximately, !0).to.be.approximately(t, n);
    }),
    (Q.sameMembers = function (e, t, n) {
        new X(e, n, Q.sameMembers, !0).to.have.same.members(t);
    }),
    (Q.notSameMembers = function (e, t, n) {
        new X(e, n, Q.notSameMembers, !0).to.not.have.same.members(t);
    }),
    (Q.sameDeepMembers = function (e, t, n) {
        new X(e, n, Q.sameDeepMembers, !0).to.have.same.deep.members(t);
    }),
    (Q.notSameDeepMembers = function (e, t, n) {
        new X(e, n, Q.notSameDeepMembers, !0).to.not.have.same.deep.members(t);
    }),
    (Q.sameOrderedMembers = function (e, t, n) {
        new X(e, n, Q.sameOrderedMembers, !0).to.have.same.ordered.members(t);
    }),
    (Q.notSameOrderedMembers = function (e, t, n) {
        new X(e, n, Q.notSameOrderedMembers, !0).to.not.have.same.ordered.members(t);
    }),
    (Q.sameDeepOrderedMembers = function (e, t, n) {
        new X(e, n, Q.sameDeepOrderedMembers, !0).to.have.same.deep.ordered.members(t);
    }),
    (Q.notSameDeepOrderedMembers = function (e, t, n) {
        new X(e, n, Q.notSameDeepOrderedMembers, !0).to.not.have.same.deep.ordered.members(t);
    }),
    (Q.includeMembers = function (e, t, n) {
        new X(e, n, Q.includeMembers, !0).to.include.members(t);
    }),
    (Q.notIncludeMembers = function (e, t, n) {
        new X(e, n, Q.notIncludeMembers, !0).to.not.include.members(t);
    }),
    (Q.includeDeepMembers = function (e, t, n) {
        new X(e, n, Q.includeDeepMembers, !0).to.include.deep.members(t);
    }),
    (Q.notIncludeDeepMembers = function (e, t, n) {
        new X(e, n, Q.notIncludeDeepMembers, !0).to.not.include.deep.members(t);
    }),
    (Q.includeOrderedMembers = function (e, t, n) {
        new X(e, n, Q.includeOrderedMembers, !0).to.include.ordered.members(t);
    }),
    (Q.notIncludeOrderedMembers = function (e, t, n) {
        new X(e, n, Q.notIncludeOrderedMembers, !0).to.not.include.ordered.members(t);
    }),
    (Q.includeDeepOrderedMembers = function (e, t, n) {
        new X(e, n, Q.includeDeepOrderedMembers, !0).to.include.deep.ordered.members(t);
    }),
    (Q.notIncludeDeepOrderedMembers = function (e, t, n) {
        new X(e, n, Q.notIncludeDeepOrderedMembers, !0).to.not.include.deep.ordered.members(t);
    }),
    (Q.oneOf = function (e, t, n) {
        new X(e, n, Q.oneOf, !0).to.be.oneOf(t);
    }),
    (Q.isIterable = function (e, t) {
        if (e == null || typeof e[Symbol.iterator] != `function`)
            throw (
                (t = t ? `${t} expected ${Wl(e)} to be an iterable` : `expected ${Wl(e)} to be an iterable`),
                new Wc(t, void 0, Q.isIterable)
            );
    }),
    (Q.changes = function (e, t, n, r) {
        (arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.changes, !0).to.change(t, n));
    }),
    (Q.changesBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.changesBy, !0).to.change(t, n).by(r);
    }),
    (Q.doesNotChange = function (e, t, n, r) {
        return (
            arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.doesNotChange, !0).to.not.change(t, n)
        );
    }),
    (Q.changesButNotBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.changesButNotBy, !0).to.change(t, n).but.not.by(r);
    }),
    (Q.increases = function (e, t, n, r) {
        return (
            arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.increases, !0).to.increase(t, n)
        );
    }),
    (Q.increasesBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.increasesBy, !0).to.increase(t, n).by(r);
    }),
    (Q.doesNotIncrease = function (e, t, n, r) {
        return (
            arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.doesNotIncrease, !0).to.not.increase(t, n)
        );
    }),
    (Q.increasesButNotBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.increasesButNotBy, !0).to.increase(t, n).but.not.by(r);
    }),
    (Q.decreases = function (e, t, n, r) {
        return (
            arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.decreases, !0).to.decrease(t, n)
        );
    }),
    (Q.decreasesBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.decreasesBy, !0).to.decrease(t, n).by(r);
    }),
    (Q.doesNotDecrease = function (e, t, n, r) {
        return (
            arguments.length === 3 && typeof t == `function` && ((r = n), (n = null)),
            new X(e, r, Q.doesNotDecrease, !0).to.not.decrease(t, n)
        );
    }),
    (Q.doesNotDecreaseBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        return new X(e, i, Q.doesNotDecreaseBy, !0).to.not.decrease(t, n).by(r);
    }),
    (Q.decreasesButNotBy = function (e, t, n, r, i) {
        if (arguments.length === 4 && typeof t == `function`) {
            let e = r;
            ((r = n), (i = e));
        } else arguments.length === 3 && ((r = n), (n = null));
        new X(e, i, Q.decreasesButNotBy, !0).to.decrease(t, n).but.not.by(r);
    }),
    (Q.ifError = function (e) {
        if (e) throw e;
    }),
    (Q.isExtensible = function (e, t) {
        new X(e, t, Q.isExtensible, !0).to.be.extensible;
    }),
    (Q.isNotExtensible = function (e, t) {
        new X(e, t, Q.isNotExtensible, !0).to.not.be.extensible;
    }),
    (Q.isSealed = function (e, t) {
        new X(e, t, Q.isSealed, !0).to.be.sealed;
    }),
    (Q.isNotSealed = function (e, t) {
        new X(e, t, Q.isNotSealed, !0).to.not.be.sealed;
    }),
    (Q.isFrozen = function (e, t) {
        new X(e, t, Q.isFrozen, !0).to.be.frozen;
    }),
    (Q.isNotFrozen = function (e, t) {
        new X(e, t, Q.isNotFrozen, !0).to.not.be.frozen;
    }),
    (Q.isEmpty = function (e, t) {
        new X(e, t, Q.isEmpty, !0).to.be.empty;
    }),
    (Q.isNotEmpty = function (e, t) {
        new X(e, t, Q.isNotEmpty, !0).to.not.be.empty;
    }),
    (Q.containsSubset = function (e, t, n) {
        new X(e, n).to.containSubset(t);
    }),
    (Q.doesNotContainSubset = function (e, t, n) {
        new X(e, n).to.not.containSubset(t);
    }));
for (let [e, t] of [
    [`isOk`, `ok`],
    [`isNotOk`, `notOk`],
    [`throws`, `throw`],
    [`throws`, `Throw`],
    [`isExtensible`, `extensible`],
    [`isNotExtensible`, `notExtensible`],
    [`isSealed`, `sealed`],
    [`isNotSealed`, `notSealed`],
    [`isFrozen`, `frozen`],
    [`isNotFrozen`, `notFrozen`],
    [`isEmpty`, `empty`],
    [`isNotEmpty`, `notEmpty`],
    [`isCallable`, `isFunction`],
    [`isNotCallable`, `isNotFunction`],
    [`containsSubset`, `containSubset`],
])
    Q[t] = Q[e];
var Ld = [];
function Rd(e) {
    let t = { use: Rd, AssertionError: Wc, util: jc, config: Ul, expect: Md, assert: Q, Assertion: X, ...Nd };
    return (~Ld.indexOf(e) || (e(t, jc), Ld.push(e)), t);
}
J(Rd, `use`);
var zd = {
        serialize: (e, t, n, r, i, a) => {
            let o = e.getMockName(),
                s = o === `vi.fn()` ? `` : ` ${o}`,
                c = ``;
            if (e.mock.calls.length !== 0) {
                let o = n + t.indent;
                c = ` {${t.spacingOuter}${o}"calls": ${a(e.mock.calls, t, o, r, i)}${t.min ? `, ` : `,`}${t.spacingOuter}${o}"results": ${a(e.mock.results, t, o, r, i)}${t.min ? `` : `,`}${t.spacingOuter}${n}}`;
            }
            return `[MockFunction${s}]${c}`;
        },
        test: (e) => e && !!e._isMockFunction,
    },
    {
        DOMCollection: Bd,
        DOMElement: Vd,
        Immutable: Hd,
        ReactElement: Ud,
        ReactTestComponent: Wd,
        AsymmetricMatcher: Gd,
    } = Bt,
    Kd = [Wd, Ud, Vd, Bd, Hd, Gd, zd];
function qd(e) {
    Kd = [e].concat(Kd);
}
function Jd() {
    return Kd;
}
var Yd = /\r?\n/;
function Xd(e, t, n) {
    let r = e.split(Yd),
        i = /\r\n/.test(e) ? 2 : 1,
        a = 0;
    if (t > r.length) return e.length;
    for (let e = 0; e < t - 1; e++) a += r[e].length + i;
    return a + n;
}
function Zd(e, t) {
    if (t > e.length) throw Error(`offset is longer than source length! offset ${t} > length ${e.length}`);
    let n = e.split(Yd),
        r = /\r\n/.test(e) ? 2 : 1,
        i = 0,
        a = 0;
    for (; a < n.length; a++) {
        let e = n[a].length + r;
        if (i + e >= t) break;
        i += e;
    }
    return a + 1;
}
var Qd = { exports: {} },
    $d;
function ef() {
    if ($d) return Qd.exports;
    $d = 1;
    var e = function (e, t) {
        var n,
            r,
            i = 1,
            a = 0,
            o = 0,
            s = String.alphabet;
        function c(e, t, r) {
            if (r) {
                for (n = t; (r = c(e, n)), r < 76 && r > 65;) ++n;
                return +e.slice(t - 1, n);
            }
            return (
                (r = s && s.indexOf(e.charAt(t))),
                r > -1
                    ? r + 76
                    : ((r = e.charCodeAt(t) || 0),
                      r < 45 || r > 127
                          ? r
                          : r < 46
                            ? 65
                            : r < 48
                              ? r - 1
                              : r < 58
                                ? r + 18
                                : r < 65
                                  ? r - 11
                                  : r < 91
                                    ? r + 11
                                    : r < 97
                                      ? r - 37
                                      : r < 123
                                        ? r + 5
                                        : r - 63)
            );
        }
        if ((e += ``) != (t += ``)) {
            for (; i;)
                if (
                    ((r = c(e, a++)),
                    (i = c(t, o++)),
                    r < 76 && i < 76 && r > 66 && i > 66 && ((r = c(e, a, a)), (i = c(t, o, (a = n))), (o = n)),
                    r != i)
                )
                    return r < i ? -1 : 1;
        }
        return 0;
    };
    try {
        Qd.exports = e;
    } catch {
        String.naturalCompare = e;
    }
    return Qd.exports;
}
var tf = Ve(ef());
function nf(e, t) {
    return `${e} ${t}`;
}
function rf(e) {
    if (!/ \d+$/.test(e)) throw Error(`Snapshot keys must end with a number.`);
    return e.replace(/ \d+$/, ``);
}
function af(e, t) {
    let n = Object.create(null);
    try {
        Function(`exports`, t)(n);
    } catch (t) {
        throw Error(`Invalid snapshot file, please manually fix or delete it: ${e}`, { cause: t });
    }
    return n;
}
function of(e) {
    return e.includes(`
`)
        ? `\n${e}\n`
        : e;
}
function sf(e) {
    return e.length > 2 &&
        e[0] ===
            `
` &&
        e.endsWith(`
`)
        ? e.slice(1, -1)
        : e;
}
var cf = !0,
    lf = !1;
function uf(e, t = 2, n = {}) {
    return pf(zt(e, { escapeRegex: cf, indent: t, plugins: Jd(), printFunctionName: lf, ...n }));
}
function df(e) {
    return e.replace(/`|\\|\$\{/g, `\\$&`).replace(/\r/g, `\\r`);
}
function ff(e) {
    return `\`${df(e)}\``;
}
function pf(e) {
    return e.replace(
        /\r\n|\r/g,
        `
`,
    );
}
async function mf(e, t, n) {
    let r = Object.keys(t)
            .sort(tf)
            .map((e) => `exports[${ff(e)}] = ${ff(pf(t[e]))};`),
        i = `${e.getHeader()}\n\n${r.join(`

`)}\n`,
        a = await e.readSnapshotFile(n);
    (a == null || a !== i) && (await e.saveSnapshotFile(n, i));
}
function hf(e = [], t = []) {
    let n = Array.from(e);
    return (
        t.forEach((t, r) => {
            let i = n[r];
            Array.isArray(e[r]) ? (n[r] = hf(e[r], t)) : cn(i) ? (n[r] = gf(e[r], t)) : (n[r] = t);
        }),
        n
    );
}
function gf(e, t) {
    if (cn(e) && cn(t)) {
        let n = { ...e };
        return (
            Object.keys(t).forEach((r) => {
                cn(t[r]) && !t[r].$$typeof
                    ? r in e
                        ? (n[r] = gf(e[r], t[r]))
                        : Object.assign(n, { [r]: t[r] })
                    : Array.isArray(t[r])
                      ? (n[r] = hf(e[r], t[r]))
                      : Object.assign(n, { [r]: t[r] });
            }),
            n
        );
    }
    return Array.isArray(e) && Array.isArray(t) ? hf(e, t) : e;
}
var _f = class extends Map {
        defaultFn;
        constructor(e, t) {
            (super(t), (this.defaultFn = e));
        }
        get(e) {
            return (this.has(e) || this.set(e, this.defaultFn(e)), super.get(e));
        }
    },
    vf = class extends _f {
        constructor() {
            super(() => 0);
        }
        _total;
        valueOf() {
            return (this._total = this.total());
        }
        increment(e) {
            (this._total !== void 0 && this._total++, this.set(e, this.get(e) + 1));
        }
        total() {
            if (this._total !== void 0) return this._total;
            let e = 0;
            for (let t of this.values()) e += t;
            return e;
        }
    };
function yf(e) {
    let t = new Map();
    return (n) => (t.has(n) || t.set(n, e(n)), t.get(n));
}
async function bf(e, t) {
    let n = (
            await r(async () => {
                let { default: e } = await import(`./dist-CEb0n6DM.js`);
                return { default: e };
            }, [])
        ).default,
        i = new Set(t.map((e) => e.file));
    await Promise.all(
        Array.from(i).map(async (r) => {
            let i = t.filter((e) => e.file === r),
                a = await e.readSnapshotFile(r);
            if (a == null) throw Error(`cannot read ${r} when saving inline snapshot`);
            let o = new n(a);
            for (let e of i) jf(a, o, Xd(a, e.line, e.column), e.snapshot, e.assertionName);
            let s = o.toString();
            s !== a && (await e.saveSnapshotFile(r, s));
        }),
    );
}
var xf =
    /(?:toMatchInlineSnapshot|toThrowErrorMatchingInlineSnapshot)\s*\(\s*(?:\/\*[\s\S]*\*\/\s*|\/\/.*(?:[\n\r\u2028\u2029]\s*|[\t\v\f \xA0\u1680\u2000-\u200A\u202F\u205F\u3000\uFEFF]))*\{/;
function Sf(e) {
    return e.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);
}
var Cf = yf((e) => {
    let t = xf.source.replace(`toMatchInlineSnapshot|toThrowErrorMatchingInlineSnapshot`, Sf(e));
    return new RegExp(t);
});
function wf(e, t, n, r, i) {
    let a = e.slice(n),
        o = (i ? Cf(i) : xf).exec(a);
    if (!o) return !1;
    a = a.slice(o.index);
    let s = yn(a);
    if (s === null) return !1;
    s += n + o.index;
    let c = Tf(e, n + o.index + o[0].length),
        l = `, ${Ef(r, e, n)}`;
    return (c === s ? t.appendLeft(s, l) : t.overwrite(c, s, l), !0);
}
function Tf(e, t) {
    let n = 1,
        r = 0;
    for (; n !== r && t < e.length;) {
        let i = e[t++];
        i === `{` ? n++ : i === `}` && r++;
    }
    return t;
}
function Ef(e, t, n) {
    let r = Zd(t, n),
        i = t.split(Yd)[r - 1].match(/^\s*/)[0] || ``,
        a = i.includes(`	`) ? `${i}\t` : `${i}  `,
        o = e.trim().replace(/\\/g, `\\\\`).split(/\n/g);
    return o.length <= 1
        ? `\`${o
              .join(`
`)
              .replace(/`/g, '\\`')
              .replace(/\$\{/g, '\\${')}\``
        : `\`\n${o
              .map((e) => (e ? a + e : ``))
              .join(`
`)
              .replace(/`/g, '\\`')
              .replace(/\$\{/g, '\\${')}\n${i}\``;
}
var Df = [`toMatchInlineSnapshot`, `toThrowErrorMatchingInlineSnapshot`];
function Of(e, t, n) {
    for (let r of n) {
        let n = t - r.length;
        if (n >= 0 && e.slice(n, t) === r) return { code: e.slice(n), index: n };
    }
    return { code: e.slice(t), index: t };
}
var kf =
        /(?:toMatchInlineSnapshot|toThrowErrorMatchingInlineSnapshot)\s*\(\s*(?:\/\*[\s\S]*\*\/\s*|\/\/.*(?:[\n\r\u2028\u2029]\s*|[\t\v\f \xA0\u1680\u2000-\u200A\u202F\u205F\u3000\uFEFF]))*[\w$]*(['"`)])/,
    Af = yf((e) => {
        let t = kf.source.replace(`toMatchInlineSnapshot|toThrowErrorMatchingInlineSnapshot`, Sf(e));
        return new RegExp(t);
    });
function jf(e, t, n, r, i) {
    let { code: a, index: o } = Of(e, n, i ? [i] : Df),
        s = (i ? Af(i) : kf).exec(a),
        c = (i ? new RegExp(Sf(i)) : /toMatchInlineSnapshot|toThrowErrorMatchingInlineSnapshot/).exec(a);
    if (!s || s.index !== c?.index) return wf(e, t, o, r, i);
    let l = s[1],
        u = o + s.index + s[0].length,
        d = Ef(r, e, o);
    if (l === `)`) return (t.appendRight(u - 1, d), !0);
    let f = RegExp(`(?:^|[^\\\\])${l}`).exec(e.slice(u));
    if (!f) return !1;
    let p = u + f.index + f[0].length;
    return (t.overwrite(u - 1, p, d), !0);
}
var Mf = /^([^\S\n]*)\S/m;
function Nf(e) {
    let t = e.match(Mf);
    if (!t || !t[1]) return e;
    let n = t[1],
        r = e.split(/\n/g);
    if (r.length <= 2 || r[0].trim() !== `` || r.at(-1)?.trim() !== ``) return e;
    for (let t = 1; t < r.length - 1; t++)
        if (r[t] !== ``) {
            if (r[t].indexOf(n) !== 0) return e;
            r[t] = r[t].substring(n.length);
        }
    return (
        (r[r.length - 1] = ``),
        (e = r.join(`
`)),
        e
    );
}
async function Pf(e, t) {
    await Promise.all(
        t.map(async (t) => {
            t.readonly || (await e.saveSnapshotFile(t.file, t.snapshot));
        }),
    );
}
(Object.freeze(() => {}), globalThis.Event, (async () => {}).constructor);
function Ff(e = globalThis) {
    let t = `unknown`,
        n = `unknown`;
    if (e.Bun || (e.process && e.process.versions?.bun)) {
        t = `bun`;
        let r = e.Bun?.version;
        if (r) n = r;
        else {
            let t = e.process?.versions?.bun;
            t && (n = t);
        }
    } else
        e.Deno
            ? ((t = `deno`), (n = e.Deno.version?.deno ?? `unknown`))
            : e.process && e.process.release?.name === `node`
              ? ((t = `node`), (n = e.process.versions?.node ?? `unknown`))
              : e.HermesInternal
                ? ((t = `hermes`), (n = e.HermesInternal.getRuntimeProperties?.()[`OSS Release Version`] ?? `unknown`))
                : If(e) && e.navigator.userAgent === `Cloudflare-Workers`
                  ? (t = `workerd`)
                  : If(e) && e.navigator.userAgent.toLowerCase().startsWith(`quickjs-ng`)
                    ? ((t = `quickjs-ng`), (n = e.navigator.userAgent.split(`/`)[1] ?? `unknown`))
                    : typeof e.Netlify == `object`
                      ? (t = `netlify`)
                      : typeof e.EdgeRuntime == `string`
                        ? (t = `edge-light`)
                        : e.__lagon__
                          ? (t = `lagon`)
                          : e.fastly
                            ? (t = `fastly`)
                            : e.$262 && e.lockdown && e.AsyncDisposableStack
                              ? (t = `moddable`)
                              : e.d8
                                ? ((t = `v8`), (n = typeof e.version == `function` ? e.version() : `unknown`))
                                : e.inIon && e.performance && e.performance.mozMemory
                                  ? (t = `spidermonkey`)
                                  : typeof e.$ == `object` && e.$ !== null && `IsHTMLDDA` in e.$
                                    ? (t = `jsc`)
                                    : e.window && e.navigator && (t = `browser`);
    return { runtime: t, version: n };
}
function If(e = globalThis) {
    return typeof e.navigator == `object` && e.navigator !== null && typeof e.navigator.userAgent == `string`;
}
var { runtime: Lf, version: Rf } = Ff();
(globalThis.performance.now.bind(globalThis.performance),
    globalThis.process?.hrtime?.bigint.bind(globalThis.process?.hrtime),
    globalThis.Bun?.nanoseconds);
var zf = e((e) => {
        Object.defineProperty(e, '__esModule', { value: !0 });
    }),
    Bf = e((e) => {
        Object.defineProperty(e, '__esModule', { value: !0 });
    }),
    Vf = e((e) => {
        Object.defineProperty(e, '__esModule', { value: !0 });
    }),
    Hf = e((e) => {
        Object.defineProperty(e, '__esModule', { value: !0 });
    });
e((e, t, n) => {
    var r =
            (n && n.__createBinding) ||
            (Object.create
                ? function (e, t, n, r) {
                      r === void 0 && (r = n);
                      var i = Object.getOwnPropertyDescriptor(t, n);
                      ((!i || (`get` in i ? !t.__esModule : i.writable || i.configurable)) &&
                          (i = {
                              enumerable: !0,
                              get: function () {
                                  return t[n];
                              },
                          }),
                          Object.defineProperty(e, r, i));
                  }
                : function (e, t, n, r) {
                      (r === void 0 && (r = n), (e[r] = t[n]));
                  }),
        i =
            (n && n.__exportStar) ||
            function (e, t) {
                for (var n in e) n !== 'default' && !Object.prototype.hasOwnProperty.call(t, n) && r(t, e, n);
            };
    (Object.defineProperty(e, '__esModule', { value: !0 }),
        (e.expectTypeOf = void 0),
        i(zf(), e),
        i(Bf(), e),
        i(Vf(), e),
        i(Hf(), e));
    var a = () => !0;
    e.expectTypeOf = (t) => {
        let n = [
            `parameters`,
            `returns`,
            `resolves`,
            `not`,
            `items`,
            `constructorParameters`,
            `thisParameter`,
            `instance`,
            `guards`,
            `asserts`,
        ];
        function r() {
            return { inspect: () => !0, configure: () => r(), toEqualTypeOf: a };
        }
        let i = {
            toBeAny: a,
            toBeUnknown: a,
            toBeNever: a,
            toBeFunction: a,
            toBeObject: a,
            toBeArray: a,
            toBeString: a,
            toBeNumber: a,
            toBeBoolean: a,
            toBeVoid: a,
            toBeSymbol: a,
            toBeNull: a,
            toBeUndefined: a,
            toBeNullable: a,
            toBeBigInt: a,
            toMatchTypeOf: a,
            toEqualTypeOf: a,
            toBeConstructibleWith: a,
            toMatchObjectType: a,
            toExtend: a,
            map: e.expectTypeOf,
            toBeCallableWith: e.expectTypeOf,
            extract: e.expectTypeOf,
            exclude: e.expectTypeOf,
            pick: e.expectTypeOf,
            omit: e.expectTypeOf,
            toHaveProperty: e.expectTypeOf,
            parameter: e.expectTypeOf,
            get branded() {
                return r();
            },
        };
        return (n.forEach((t) => Object.defineProperty(i, t, { get: () => (0, e.expectTypeOf)({}) })), i);
    };
})();
function Uf(e, t) {
    return e.file === t.file && e.column === t.column && e.line === t.line;
}
var Wf = class e {
    testFilePath;
    snapshotPath;
    _counters = new vf();
    _dirty;
    _updateSnapshot;
    _snapshotData;
    _initialData;
    _inlineSnapshots;
    _inlineSnapshotStacks;
    _testIdToKeys = new _f(() => []);
    _rawSnapshots;
    _rawSnapshotFiles = new Set();
    _uncheckedKeys;
    _snapshotFormat;
    _environment;
    _fileExists;
    expand;
    _added = new vf();
    _matched = new vf();
    _unmatched = new vf();
    _updated = new vf();
    get added() {
        return this._added;
    }
    set added(e) {
        this._added._total = e;
    }
    get matched() {
        return this._matched;
    }
    set matched(e) {
        this._matched._total = e;
    }
    get unmatched() {
        return this._unmatched;
    }
    set unmatched(e) {
        this._unmatched._total = e;
    }
    get updated() {
        return this._updated;
    }
    set updated(e) {
        this._updated._total = e;
    }
    constructor(e, t, n, r) {
        ((this.testFilePath = e), (this.snapshotPath = t));
        let i = n ?? Object.create(null);
        this._fileExists = n != null;
        let a = r.updateSnapshot,
            o = (a === `all` || a === `new`) && n != null;
        ((this._initialData = { ...i }),
            (this._snapshotData = { ...i }),
            (this._dirty = o),
            (this._inlineSnapshots = []),
            (this._inlineSnapshotStacks = []),
            (this._rawSnapshots = []),
            (this._uncheckedKeys = new Set(Object.keys(this._snapshotData))),
            (this.expand = r.expand || !1),
            (this._updateSnapshot = r.updateSnapshot),
            (this._snapshotFormat = {
                printBasicPrototype: !1,
                escapeString: !1,
                maxOutputLength: 2 ** 27,
                ...r.snapshotFormat,
            }),
            (this._environment = r.snapshotEnvironment));
    }
    static async create(t, n) {
        let r = n.snapshotEnvironment,
            i = await r.resolvePath(t),
            a;
        if (r.readSnapshotFileData) a = await r.readSnapshotFileData(i);
        else {
            let e = await r.readSnapshotFile(i);
            a = e == null ? null : af(i, e);
        }
        return new e(t, i, a, n);
    }
    get snapshotUpdateState() {
        return this._updateSnapshot;
    }
    get environment() {
        return this._environment;
    }
    markSnapshotsAsCheckedForTest(e) {
        this._uncheckedKeys.forEach((t) => {
            t.startsWith(e) && /^ \d+$|^ > /.test(t.slice(e.length)) && this._uncheckedKeys.delete(t);
        });
    }
    clearTest(e) {
        ((this._inlineSnapshots = this._inlineSnapshots.filter((t) => t.testId !== e)),
            (this._inlineSnapshotStacks = this._inlineSnapshotStacks.filter((t) => t.testId !== e)));
        for (let t of this._testIdToKeys.get(e)) {
            let e = rf(t),
                n = this._counters.get(e);
            n > 0 &&
                ((t in this._snapshotData || t in this._initialData) && (this._snapshotData[t] = this._initialData[t]),
                this._counters.set(e, n - 1));
        }
        (this._testIdToKeys.delete(e),
            this.added.delete(e),
            this.updated.delete(e),
            this.matched.delete(e),
            this.unmatched.delete(e));
    }
    _inferInlineSnapshotStack(e) {
        let t = e.findIndex((e) => e.method.match(/__VITEST_(RESOLVES|REJECTS)__/));
        if (t !== -1) return e[t + 3];
        let n = e.findIndex((e) => e.method.match(/__VITEST_POLL_CHAIN__/));
        if (n !== -1) return e[n + 1];
        for (let t = 0; t < e.length; t++) {
            let n = e[t].method.match(/__INLINE_SNAPSHOT_OFFSET_(\d+)__/);
            if (n) return e[t + Number(n[1])] ?? null;
        }
        let r = e.findIndex((e) => e.method.includes(`__VITEST_EXTEND_ASSERTION__`));
        if (r !== -1) return e[r + 3] ?? null;
        let i = e.findIndex((e) => e.method.includes(`__INLINE_SNAPSHOT__`));
        return i === -1 ? null : e[i + 2];
    }
    _addSnapshot(e, t, n) {
        ((this._dirty = !0),
            n.stack
                ? this._inlineSnapshots.push({
                      ...n.stack,
                      snapshot: t,
                      testId: n.testId,
                      assertionName: n.assertionName,
                  })
                : n.rawSnapshot
                  ? this._rawSnapshots.push({ ...n.rawSnapshot, snapshot: t })
                  : (this._snapshotData[e] = t));
    }
    _resolveKey(e, t, n) {
        this._counters.increment(t);
        let r = this._counters.get(t);
        return ((n ||= nf(t, r)), this._testIdToKeys.get(e).push(n), { key: n, count: r });
    }
    _resolveInlineStack(e) {
        let { testId: t, snapshot: n, assertionName: r, error: i } = e,
            a = Ir(i, { ignoreStackEntries: [] }),
            o = this._inferInlineSnapshotStack(a);
        if (!o) {
            let e = a.map((e) => `  ${e.file}:${e.line}:${e.column}${e.method ? ` (${e.method})` : ``}`).join(`
`);
            throw Error(`@vitest/snapshot: Couldn't infer stack frame for inline snapshot.\n${e}`);
        }
        let s = this.environment.processStackTrace?.(o) || o;
        s.column--;
        let c = this._inlineSnapshotStacks.filter((e) => Uf(e, s));
        if (c.length > 0) {
            this._inlineSnapshots = this._inlineSnapshots.filter((e) => !Uf(e, s));
            let e = c.find((e) => e.snapshot !== n);
            if (e)
                throw Object.assign(Error(`${r} with different snapshots cannot be called at the same location`), {
                    actual: n,
                    expected: e.snapshot,
                });
        }
        return (this._inlineSnapshotStacks.push({ ...s, testId: t, snapshot: n }), s);
    }
    _reconcile(e) {
        return (e.hasSnapshot && this._updateSnapshot === `all`) ||
            ((!e.hasSnapshot || !e.snapshotIsPersisted) &&
                (this._updateSnapshot === `new` || this._updateSnapshot === `all`))
            ? (this._updateSnapshot === `all`
                  ? e.pass
                      ? this.matched.increment(e.testId)
                      : (e.hasSnapshot ? this.updated.increment(e.testId) : this.added.increment(e.testId),
                        this._addSnapshot(e.key, e.addValue, {
                            stack: e.stack,
                            testId: e.testId,
                            rawSnapshot: e.rawSnapshot,
                            assertionName: e.assertionName,
                        }))
                  : (this._addSnapshot(e.key, e.addValue, {
                        stack: e.stack,
                        testId: e.testId,
                        rawSnapshot: e.rawSnapshot,
                        assertionName: e.assertionName,
                    }),
                    this.added.increment(e.testId)),
              { actual: ``, count: e.count, expected: ``, key: e.key, pass: !0 })
            : e.pass
              ? (this.matched.increment(e.testId), { actual: ``, count: e.count, expected: ``, key: e.key, pass: !0 })
              : (this.unmatched.increment(e.testId),
                {
                    actual: e.actualDisplay,
                    count: e.count,
                    expected: e.expectedDisplay,
                    key: e.key,
                    pass: !1,
                    update: this._createUpdate(e),
                });
    }
    _createUpdate(e) {
        return e.stack
            ? {
                  type: `inline`,
                  file: e.stack.file,
                  line: e.stack.line,
                  column: e.stack.column,
                  snapshot: e.addValue,
                  testId: e.testId,
                  assertionName: e.assertionName,
              }
            : e.rawSnapshot
              ? { type: `raw`, file: e.rawSnapshot.file, readonly: e.rawSnapshot.readonly, snapshot: e.addValue }
              : { type: `file`, file: this.snapshotPath, key: e.key, snapshot: e.addValue };
    }
    async save() {
        let e = Object.keys(this._snapshotData).length,
            t = this._inlineSnapshots.length,
            n = this._rawSnapshots.length,
            r = !e && !t && !n,
            i = { deleted: !1, saved: !1 };
        return (
            (this._dirty || this._uncheckedKeys.size) && !r
                ? (e && (await mf(this._environment, this._snapshotData, this.snapshotPath), (this._fileExists = !0)),
                  t && (await bf(this._environment, this._inlineSnapshots)),
                  n && (await Pf(this._environment, this._rawSnapshots)),
                  (i.saved = !0))
                : !e &&
                  this._fileExists &&
                  (this._updateSnapshot === `all` &&
                      (await this._environment.removeSnapshotFile(this.snapshotPath), (this._fileExists = !1)),
                  (i.deleted = !0)),
            i
        );
    }
    getUncheckedCount() {
        return this._uncheckedKeys.size || 0;
    }
    getUncheckedKeys() {
        return Array.from(this._uncheckedKeys);
    }
    removeUncheckedKeys() {
        this._updateSnapshot === `all` &&
            this._uncheckedKeys.size &&
            ((this._dirty = !0),
            this._uncheckedKeys.forEach((e) => delete this._snapshotData[e]),
            this._uncheckedKeys.clear());
    }
    probeExpectedSnapshot(e) {
        let t = this._counters.get(e.testName) + 1,
            n = nf(e.testName, t);
        return {
            key: n,
            count: t,
            data: e?.isInline ? e.inlineSnapshot : this._snapshotData[n],
            markAsChecked: () => {
                (this._counters.increment(e.testName),
                    this._testIdToKeys.get(e.testId).push(n),
                    this._uncheckedKeys.delete(n));
            },
        };
    }
    match({
        testId: e,
        testName: t,
        received: n,
        key: r,
        inlineSnapshot: i,
        isInline: a,
        error: o,
        rawSnapshot: s,
        assertionName: c,
    }) {
        let l = this._resolveKey(e, t, r);
        r = l.key;
        let u = l.count;
        (a && this._snapshotData[r] !== void 0) || this._uncheckedKeys.delete(r);
        let d = s && typeof n == `string` ? n : uf(n, void 0, this._snapshotFormat);
        (s || (d = of(d)),
            s &&
                (this._rawSnapshotFiles.add(s.file),
                s.content && /\r\n/.test(s.content) && !/\r\n/.test(d) && (s.content = pf(s.content))));
        let f = a ? i : s ? s.content : this._snapshotData[r],
            p = s ? f : f?.trim(),
            m = p === (s ? d : d.trim()),
            h = f !== void 0,
            g = a || this._fileExists || (s && s.content != null);
        m && !a && !s && (this._snapshotData[r] = d);
        let _ = a
            ? this._resolveInlineStack({
                  testId: e,
                  snapshot: d,
                  assertionName: c || `toMatchInlineSnapshot`,
                  error: o || Error(`snapshot`),
              })
            : void 0;
        return this._reconcile({
            testId: e,
            key: r,
            count: u,
            pass: m,
            hasSnapshot: h,
            snapshotIsPersisted: !!g,
            addValue: d,
            actualDisplay: s ? d : sf(d),
            expectedDisplay: p === void 0 ? void 0 : s ? p : sf(p),
            stack: _,
            rawSnapshot: s,
            assertionName: c,
        });
    }
    processDomainSnapshot({
        testId: e,
        received: t,
        expectedSnapshot: n,
        matchResult: r,
        isInline: i,
        error: a,
        assertionName: o,
    }) {
        let s = i
                ? this._resolveInlineStack({
                      testId: e,
                      snapshot: t,
                      assertionName: o,
                      error: a || Error(`STACK_TRACE_ERROR`),
                  })
                : void 0,
            c = r?.resolved ?? t,
            l = r?.expected ?? n.data;
        return this._reconcile({
            testId: e,
            key: n.key,
            count: n.count,
            pass: r?.pass ?? !1,
            hasSnapshot: n.data !== void 0,
            snapshotIsPersisted: i ? !0 : this._fileExists,
            addValue: c,
            actualDisplay: sf(c),
            expectedDisplay: l === void 0 ? void 0 : sf(l),
            stack: s,
            assertionName: o,
        });
    }
    getSnapshotFiles() {
        let e = Array.from(this._rawSnapshotFiles);
        return ((this._fileExists || Object.keys(this._snapshotData).length) && e.unshift(this.snapshotPath), e);
    }
    async pack() {
        let e = {
                filepath: this.testFilePath,
                added: 0,
                fileDeleted: !1,
                matched: 0,
                unchecked: 0,
                uncheckedKeys: [],
                unmatched: 0,
                updated: 0,
            },
            t = this.getUncheckedCount(),
            n = this.getUncheckedKeys();
        t && this.removeUncheckedKeys();
        let r = await this.save();
        return (
            (e.fileDeleted = r.deleted),
            (e.added = this.added.total()),
            (e.matched = this.matched.total()),
            (e.unmatched = this.unmatched.total()),
            (e.updated = this.updated.total()),
            (e.unchecked = r.deleted ? 0 : t),
            (e.uncheckedKeys = Array.from(n)),
            e
        );
    }
};
function Gf(e, t, n, r) {
    let i = Error(e);
    return (
        Object.defineProperty(i, 'actual', { value: n, enumerable: !0, configurable: !0, writable: !0 }),
        Object.defineProperty(i, 'expected', { value: r, enumerable: !0, configurable: !0, writable: !0 }),
        Object.defineProperty(i, 'diffOptions', { value: { expand: t } }),
        i
    );
}
var Kf = class {
    options;
    snapshotStateMap = new Map();
    constructor(e = {}) {
        this.options = e;
    }
    async setup(e, t) {
        this.snapshotStateMap.has(e) || this.snapshotStateMap.set(e, await Wf.create(e, t));
    }
    async finish(e) {
        let t = await this.getSnapshotState(e).pack();
        return (this.snapshotStateMap.delete(e), t);
    }
    skipTest(e, t) {
        this.getSnapshotState(e).markSnapshotsAsCheckedForTest(t);
    }
    clearTest(e, t) {
        this.getSnapshotState(e).clearTest(t);
    }
    getSnapshotState(e) {
        let t = this.snapshotStateMap.get(e);
        if (!t) throw Error(`The snapshot state for '${e}' is not found. Did you call 'SnapshotClient.setup()'?`);
        return t;
    }
    match(e) {
        let {
                filepath: t,
                name: n,
                testId: r = n,
                message: i,
                isInline: a = !1,
                properties: o,
                inlineSnapshot: s,
                error: c,
                errorMessage: l,
                rawSnapshot: u,
                assertionName: d,
            } = e,
            { received: f } = e;
        if (!t) throw Error(`Snapshot cannot be used outside of test`);
        let p = this.getSnapshotState(t);
        if (u?.file === p.snapshotPath)
            throw Error(`File snapshot cannot use the same path as the test snapshot file: ${u.file}`);
        let m = [n, ...(i ? [i] : [])].join(` > `),
            h = p.probeExpectedSnapshot({ testName: m, testId: r, isInline: a, inlineSnapshot: s });
        if (typeof o == `object`) {
            if (typeof f != `object` || !f)
                throw (h.markAsChecked(), Error(`Received value must be an object when the matcher has properties`));
            let e;
            try {
                e = this.options.isEqual?.(f, o) ?? !1;
            } catch (e) {
                throw (h.markAsChecked(), e);
            }
            if (!e)
                return (
                    h.markAsChecked(),
                    { pass: !1, message: () => l || `Snapshot properties mismatched`, actual: f, expected: o }
                );
            f = gf(f, o);
        }
        let {
            actual: g,
            expected: _,
            key: v,
            pass: y,
            update: b,
        } = p.match({
            testId: r,
            testName: m,
            received: f,
            isInline: a,
            error: c,
            inlineSnapshot: s,
            rawSnapshot: u,
            assertionName: d,
        });
        return {
            pass: y,
            message: () => `Snapshot \`${v || `unknown`}\` mismatched`,
            actual: u ? g : g?.trim(),
            expected: u ? _ : _?.trim(),
            meta: Yf(v, b),
        };
    }
    assert(e) {
        let t = this.match(e);
        if (!t.pass) {
            let n = this.getSnapshotState(e.filepath);
            throw Gf(t.message(), n.expand, t.actual, t.expected);
        }
    }
    matchDomain(e) {
        let {
            received: t,
            filepath: n,
            name: r,
            testId: i = r,
            message: a,
            adapter: o,
            isInline: s = !1,
            inlineSnapshot: c,
            error: l,
            assertionName: u,
        } = e;
        if (!n) throw Error(`Snapshot cannot be used outside of test`);
        let d = o.capture(t),
            f = o.render(d),
            p = this.getSnapshotState(n),
            m = [r, ...(a ? [a] : [])].join(` > `),
            h = p.probeExpectedSnapshot({ testName: m, testId: i, isInline: s, inlineSnapshot: c });
        h.markAsChecked();
        let g = h.data === void 0 ? void 0 : o.match(d, o.parseExpected(h.data)),
            {
                actual: _,
                expected: v,
                key: y,
                pass: b,
                update: x,
            } = p.processDomainSnapshot({
                testId: i,
                received: f,
                expectedSnapshot: h,
                matchResult: g,
                isInline: s,
                error: l,
                assertionName: u,
            });
        return {
            pass: b,
            message: () => `Snapshot \`${y}\` mismatched`,
            actual: _?.trim(),
            expected: v?.trim(),
            meta: Yf(y, x),
        };
    }
    async pollMatchDomain(e) {
        let {
            poll: t,
            filepath: n,
            name: r,
            testId: i = r,
            message: a,
            adapter: o,
            isInline: s = !1,
            inlineSnapshot: c,
            error: l,
            timeout: u = 1e3,
            interval: d = 50,
            assertionName: f,
        } = e;
        if (!n) throw Error(`Snapshot cannot be used outside of test`);
        let p = this.getSnapshotState(n),
            m = [r, ...(a ? [a] : [])].join(` > `),
            h = p.probeExpectedSnapshot({ testName: m, testId: i, isInline: s, inlineSnapshot: c }),
            g = h.data !== void 0 && p.snapshotUpdateState !== `all` ? o.parseExpected(h.data) : void 0,
            _ = new AbortController(),
            v = await qf({
                adapter: o,
                poll: () => t({ signal: _.signal }),
                interval: d,
                timedOut:
                    u > 0
                        ? new Promise((e) =>
                              setTimeout(() => {
                                  (_.abort(), e());
                              }, u),
                          )
                        : void 0,
                match: g ? (e) => o.match(e, g).pass : void 0,
            });
        if ((h.markAsChecked(), v?.rendered === void 0)) {
            if (v?.lastPollError) throw v.lastPollError;
            return { pass: !1, message: () => `poll() did not produce a stable snapshot within the timeout` };
        }
        let y = h.data === void 0 ? void 0 : o.match(v.captured, o.parseExpected(h.data)),
            {
                actual: b,
                expected: x,
                key: S,
                pass: C,
                update: w,
            } = p.processDomainSnapshot({
                testId: i,
                received: v.rendered,
                expectedSnapshot: h,
                matchResult: y,
                isInline: s,
                error: l,
                assertionName: f,
            });
        return {
            pass: C,
            message: () => `Snapshot \`${S}\` mismatched`,
            actual: b?.trim(),
            expected: x?.trim(),
            meta: Yf(S, w),
        };
    }
    async assertRaw(e) {
        if (!e.rawSnapshot) throw Error(`Raw snapshot is required`);
        let { filepath: t, rawSnapshot: n } = e;
        if (n.content == null) {
            if (!t) throw Error(`Snapshot cannot be used outside of test`);
            let r = this.getSnapshotState(t);
            ((e.filepath ||= t),
                (n.file = await r.environment.resolveRawPath(t, n.file)),
                (n.content = (await r.environment.readSnapshotFile(n.file)) ?? void 0));
        }
        return this.assert(e);
    }
    clear() {
        this.snapshotStateMap.clear();
    }
};
async function qf({ adapter: e, poll: t, interval: n, timedOut: r, match: i }) {
    let a, o, s;
    for (;;) {
        try {
            let n = await Jf(Promise.resolve(t()), r);
            if (!n.ok) break;
            let o = e.capture(n.value),
                c = e.render(o);
            if (a !== void 0 && c === a) {
                if (((s = { captured: o, rendered: c }), !i || i(o))) break;
            } else ((a = c), (s = void 0));
        } catch (e) {
            ((a = void 0), (s = void 0), (o = e));
        }
        if (!(await Jf(new Promise((e) => setTimeout(e, n)), r)).ok) break;
    }
    return { ...s, lastPollError: o };
}
function Jf(e, t) {
    let n = e.then((e) => ({ ok: !0, value: e }));
    return t ? Promise.race([n, t.then((e) => ({ ok: !1, value: e }))]) : n;
}
function Yf(e, t) {
    return t && { type: `snapshot`, key: e, update: t };
}
var Xf = (e, t) => {
        function n(n, r) {
            t.addProperty(e.Assertion.prototype, n, function () {
                let t = e.Assertion.prototype[r];
                if (!t)
                    throw Error(
                        `Cannot delegate to ${String(r)}: method not found. Ensure JestChaiExpect plugin is loaded first.`,
                    );
                return t.call(this);
            });
        }
        function r(n, r, ...i) {
            t.addProperty(e.Assertion.prototype, n, function () {
                let t = e.Assertion.prototype[r];
                if (!t)
                    throw Error(
                        `Cannot delegate to ${String(r)}: method not found. Ensure JestChaiExpect plugin is loaded first.`,
                    );
                return t.call(this, ...i);
            });
        }
        function i(n, r) {
            t.addMethod(e.Assertion.prototype, n, function (...t) {
                let n = e.Assertion.prototype[r];
                if (!n)
                    throw Error(
                        `Cannot delegate to ${String(r)}: method not found. Ensure JestChaiExpect plugin is loaded first.`,
                    );
                return n.call(this, ...t);
            });
        }
        (n(`called`, `toHaveBeenCalled`),
            n(`calledOnce`, `toHaveBeenCalledOnce`),
            r(`calledTwice`, `toHaveBeenCalledTimes`, 2),
            r(`calledThrice`, `toHaveBeenCalledTimes`, 3),
            i(`callCount`, `toHaveBeenCalledTimes`),
            i(`calledWith`, `toHaveBeenCalledWith`),
            i(`calledOnceWith`, `toHaveBeenCalledExactlyOnceWith`),
            i(`lastCalledWith`, `toHaveBeenLastCalledWith`),
            i(`nthCalledWith`, `toHaveBeenNthCalledWith`),
            i(`returned`, `toHaveReturnedWith`),
            i(`returnedWith`, `toHaveReturnedWith`),
            i(`returnedTimes`, `toHaveReturnedTimes`),
            i(`lastReturnedWith`, `toHaveLastReturnedWith`),
            i(`nthReturnedWith`, `toHaveNthReturnedWith`),
            i(`calledBefore`, `toHaveBeenCalledBefore`),
            i(`calledAfter`, `toHaveBeenCalledAfter`));
    },
    Zf = Symbol.for(`matchers-object`),
    Qf = Symbol.for(`$$jest-matchers-object`),
    $f = Symbol.for(`expect-global`),
    ep = Symbol.for(`asymmetric-matchers-object`),
    tp = {
        toSatisfy(e, t, n) {
            let { printReceived: r, printExpected: i, matcherHint: a } = this.utils,
                o = t(e);
            return {
                pass: o,
                message: () =>
                    o
                        ? `\
${a(`.not.toSatisfy`, `received`, ``)}

Expected value to not satisfy:
${n || i(t)}
Received:
${r(e)}`
                        : `\
${a(`.toSatisfy`, `received`, ``)}

Expected value to satisfy:
${n || i(t)}

Received:
${r(e)}`,
            };
        },
        toBeOneOf(e, t) {
            let { equals: n, customTesters: r } = this,
                { printReceived: i, printExpected: a, matcherHint: o, iterableEquality: s } = this.utils,
                c = [...r, s],
                l;
            if (Array.isArray(t)) l = t.length === 0 || t.some((t) => n(t, e, c));
            else if (t instanceof Set) l = t.size === 0 || t.has(e) || [...t].some((t) => n(t, e, c));
            else throw TypeError(`You must provide an array or set to ${o(`.toBeOneOf`)}, not '${typeof t}'.`);
            return {
                pass: l,
                message: () =>
                    l
                        ? `\
${o(`.not.toBeOneOf`, `received`, ``)}

Expected value to not be one of:
${a(t)}
Received:
${i(e)}`
                        : `\
${o(`.toBeOneOf`, `received`, ``)}

Expected value to be one of:
${a(t)}

Received:
${i(e)}`,
            };
        },
    },
    np = v.green,
    rp = v.red,
    ip = v.inverse,
    ap = v.bold,
    op = v.dim;
function sp(e, t = `received`, n = `expected`, r = {}) {
    let {
            comment: i = ``,
            isDirectExpectCall: a = !1,
            isNot: o = !1,
            promise: s = ``,
            secondArgument: c = ``,
            expectedColor: l = np,
            receivedColor: u = rp,
            secondArgumentColor: d = np,
        } = r,
        f = ``,
        p = `expect`;
    return (
        !a && t !== `` && ((f += op(`${p}(`) + u(t)), (p = `)`)),
        s !== `` && ((f += op(`${p}.`) + s), (p = ``)),
        o && ((f += `${op(`${p}.`)}not`), (p = ``)),
        e.includes(`.`) ? (p += e) : ((f += op(`${p}.`) + e), (p = ``)),
        n === `` ? (p += `()`) : ((f += op(`${p}(`) + l(n)), c && (f += op(`, `) + d(c)), (p = `)`)),
        i !== `` && (p += ` // ${i}`),
        p !== `` && (f += op(p)),
        f
    );
}
var cp = `·`;
function lp(e) {
    return e.replace(/\s+$/gm, (e) => cp.repeat(e.length));
}
function up(e) {
    return rp(lp(K(e)));
}
function dp(e) {
    return np(lp(K(e)));
}
function fp() {
    return {
        EXPECTED_COLOR: np,
        RECEIVED_COLOR: rp,
        INVERTED_COLOR: ip,
        BOLD_WEIGHT: ap,
        DIM_COLOR: op,
        diff: Yi,
        matcherHint: sp,
        printReceived: up,
        printExpected: dp,
        printDiffOrStringify: sa,
        printWithType: pp,
    };
}
function pp(e, t, n) {
    let r = un(t);
    return (r !== `null` && r !== `undefined` ? `${e} has type:  ${r}\n` : ``) + `${e} has value: ${n(t)}`;
}
function mp(e) {
    if (!Array.isArray(e))
        throw TypeError(`expect.customEqualityTesters: Must be set to an array of Testers. Was given "${un(e)}"`);
    globalThis[Qf].customEqualityTesters.push(...e);
}
function hp() {
    return globalThis[Qf].customEqualityTesters;
}
function $(e, t, n, r) {
    return ((n ||= []), yp(e, t, [], [], n, r ? Cp : Sp));
}
function gp(e) {
    return !!e && typeof e == `object` && `asymmetricMatch` in e && wp(`Function`, e.asymmetricMatch);
}
function _p(e, t, n) {
    let r = gp(e),
        i = gp(t);
    if (r && i) return;
    let a = n.filter((e) => !qp(e));
    if (r) return e.asymmetricMatch(t, a);
    if (i) return t.asymmetricMatch(e, a);
}
function vp(e) {
    if (typeof Error.isError == `function`) return Error.isError(e);
    switch (Object.prototype.toString.call(e)) {
        case `[object Error]`:
        case `[object Exception]`:
        case `[object DOMException]`:
            return !0;
        default:
            return e instanceof Error;
    }
}
function yp(e, t, n, r, i, a) {
    let o = !0,
        s = _p(e, t, i);
    if (s !== void 0) return s;
    let c = { equals: $ };
    for (let n = 0; n < i.length; n++) {
        let r = i[n].call(c, e, t, i);
        if (r !== void 0) return r;
    }
    if (typeof URL == `function` && e instanceof URL && t instanceof URL) return e.href === t.href;
    if (Object.is(e, t)) return !0;
    if (e === null || t === null) return e === t;
    let l = Object.prototype.toString.call(e);
    if (l !== Object.prototype.toString.call(t)) return !1;
    switch (l) {
        case `[object Boolean]`:
        case `[object String]`:
        case `[object Number]`:
            return typeof e == typeof t
                ? typeof e != `object` && typeof t != `object`
                    ? Object.is(e, t)
                    : Object.is(e.valueOf(), t.valueOf())
                : !1;
        case `[object Date]`: {
            let n = +e,
                r = +t;
            return n === r || (Number.isNaN(n) && Number.isNaN(r));
        }
        case `[object RegExp]`:
            return e.source === t.source && e.flags === t.flags;
        case `[object Temporal.Instant]`:
        case `[object Temporal.ZonedDateTime]`:
        case `[object Temporal.PlainDateTime]`:
        case `[object Temporal.PlainDate]`:
        case `[object Temporal.PlainTime]`:
        case `[object Temporal.PlainYearMonth]`:
        case `[object Temporal.PlainMonthDay]`:
            return e.equals(t);
        case `[object Temporal.Duration]`:
            return e.toString() === t.toString();
    }
    if (typeof e != `object` || typeof t != `object`) return !1;
    if (Tp(e) && Tp(t)) return e.isEqualNode(t);
    let u = n.length;
    for (; u--;)
        if (n[u] === e) return r[u] === t;
        else if (r[u] === t) return !1;
    if ((n.push(e), r.push(t), l === `[object Array]` && e.length !== t.length)) return !1;
    if (vp(e) && vp(t))
        try {
            return bp(e, t, n, r, i, a);
        } finally {
            (n.pop(), r.pop());
        }
    let d = xp(e, a),
        f,
        p = d.length;
    if (xp(t, a).length !== p) return !1;
    for (; p--;) if (((f = d[p]), (o = a(t, f) && yp(e[f], t[f], n, r, i, a)), !o)) return !1;
    return (n.pop(), r.pop(), o);
}
function bp(e, t, n, r, i, a) {
    let o =
        Object.prototype.toString.call(e) === Object.prototype.toString.call(t) &&
        e.name === t.name &&
        e.message === t.message;
    return (
        t.cause !== void 0 && (o &&= yp(e.cause, t.cause, n, r, i, a)),
        e instanceof AggregateError && t instanceof AggregateError && (o &&= yp(e.errors, t.errors, n, r, i, a)),
        (o &&= yp({ ...e }, { ...t }, n, r, i, a)),
        o
    );
}
function xp(e, t) {
    let n = [];
    for (let r in e) t(e, r) && n.push(r);
    return n.concat(Object.getOwnPropertySymbols(e).filter((t) => Object.getOwnPropertyDescriptor(e, t).enumerable));
}
function Sp(e, t) {
    return Cp(e, t) && e[t] !== void 0;
}
function Cp(e, t) {
    return Object.hasOwn(e, t);
}
function wp(e, t) {
    return Object.prototype.toString.apply(t) === `[object ${e}]`;
}
function Tp(e) {
    return (
        typeof e == `object` &&
        !!e &&
        `nodeType` in e &&
        typeof e.nodeType == `number` &&
        `nodeName` in e &&
        typeof e.nodeName == `string` &&
        `isEqualNode` in e &&
        typeof e.isEqualNode == `function`
    );
}
var Ep = `@@__IMMUTABLE_KEYED__@@`,
    Dp = `@@__IMMUTABLE_SET__@@`,
    Op = `@@__IMMUTABLE_LIST__@@`,
    kp = `@@__IMMUTABLE_ORDERED__@@`,
    Ap = `@@__IMMUTABLE_RECORD__@@`;
function jp(e) {
    return !!(e && e[Ep] && !e[kp]);
}
function Mp(e) {
    return !!(e && e[Dp] && !e[kp]);
}
function Np(e) {
    return typeof e == `object` && !!e && !Array.isArray(e);
}
function Pp(e) {
    return !!(e && Np(e) && e[Op]);
}
function Fp(e) {
    return !!(e && Np(e) && e[Ep] && e[kp]);
}
function Ip(e) {
    return !!(e && Np(e) && e[Dp] && e[kp]);
}
function Lp(e) {
    return !!(e && Np(e) && e[Ap]);
}
var Rp = Symbol.iterator;
function zp(e) {
    return !!(e != null && e[Rp]);
}
function Bp(e) {
    return ArrayBuffer.isView(e);
}
function Vp(e) {
    return Object.keys(e)
        .slice(e.length)
        .map((t) => [t, Reflect.get(e, t)]);
}
function Hp(e, t, n = [], r = [], i = []) {
    if (typeof e != `object` || typeof t != `object` || Array.isArray(e) || Array.isArray(t) || !zp(e) || !zp(t))
        return;
    if (e.constructor !== t.constructor) return !1;
    let a = r.length;
    for (; a--;) if (r[a] === e) return i[a] === t;
    (r.push(e), i.push(t));
    let o = [...n.filter((e) => e !== Hp), s];
    function s(e, t) {
        return Hp(e, t, [...n], [...r], [...i]);
    }
    if (e.size !== void 0) {
        if (e.size !== t.size) return !1;
        if (wp(`Set`, e) || Mp(e)) {
            let n = !0;
            for (let r of e)
                if (!t.has(r)) {
                    let e = !1;
                    for (let n of t) $(r, n, o) === !0 && (e = !0);
                    if (e === !1) {
                        n = !1;
                        break;
                    }
                }
            return (r.pop(), i.pop(), n);
        }
        if (wp(`Map`, e) || jp(e)) {
            let n = !0;
            for (let r of e)
                if (!t.has(r[0]) || !$(r[1], t.get(r[0]), o)) {
                    let e = !1;
                    for (let n of t) {
                        let t = $(r[0], n[0], o),
                            i = !1;
                        (t === !0 && (i = $(r[1], n[1], o)), i === !0 && (e = !0));
                    }
                    if (e === !1) {
                        n = !1;
                        break;
                    }
                }
            return (r.pop(), i.pop(), n);
        }
    }
    if (Bp(e) && Bp(t)) {
        if (e.length !== t.length) return !1;
        for (let n = 0; n < e.length; n++) if (!Object.is(e[n], t[n]) && !$(e[n], t[n], o)) return !1;
        return $(Vp(e), Vp(t), o) ? (r.pop(), i.pop(), !0) : !1;
    }
    let c = t[Rp]();
    for (let t of e) {
        let e = c.next();
        if (e.done || !$(t, e.value, o)) return !1;
    }
    return !c.next().done || (!Pp(e) && !Fp(e) && !Ip(e) && !Lp(e) && !$(Object.entries(e), Object.entries(t), o))
        ? !1
        : (r.pop(), i.pop(), !0);
}
function Up(e, t) {
    return !e || typeof e != `object` || e === Object.prototype
        ? !1
        : Object.hasOwn(e, t) || Up(Object.getPrototypeOf(e), t);
}
function Wp(e) {
    return cn(e) && !vp(e) && !Array.isArray(e) && !(e instanceof Date) && !(e instanceof Set) && !(e instanceof Map);
}
var Gp = new WeakSet();
function Kp(e) {
    return (Gp.add(e), e);
}
function qp(e) {
    return e === Jp || Gp.has(e);
}
function Jp(e, t, n = []) {
    let r = n.filter((e) => e !== Jp),
        i = (e = new WeakMap()) =>
            Kp((t, n) => {
                if (Wp(n))
                    return Object.keys(n).every((a) => {
                        if (n[a] != null && typeof n[a] == `object`) {
                            if (e.has(n[a])) return $(t[a], n[a], r);
                            e.set(n[a], !0);
                        }
                        let o = t != null && Up(t, a) && $(t[a], n[a], [...r, i(e)]);
                        return (e.delete(n[a]), o);
                    });
            });
    return i()(e, t);
}
function Yp(e, t) {
    if (e != null && t != null && e.constructor !== t.constructor) return !1;
}
function Xp(e, t) {
    let n = e,
        r = t;
    if (!(e instanceof DataView && t instanceof DataView)) {
        if (!(e instanceof ArrayBuffer) || !(t instanceof ArrayBuffer)) return;
        try {
            ((n = new DataView(e)), (r = new DataView(t)));
        } catch {
            return;
        }
    }
    if (n.byteLength !== r.byteLength) return !1;
    for (let e = 0; e < n.byteLength; e++) if (n.getUint8(e) !== r.getUint8(e)) return !1;
    return !0;
}
function Zp(e, t, n = []) {
    if (!Array.isArray(e) || !Array.isArray(t)) return;
    let r = Object.keys(e),
        i = Object.keys(t);
    return (
        $(
            e,
            t,
            n.filter((e) => e !== Zp),
            !0,
        ) && $(r, i)
    );
}
function Qp(e, t = `#{this}`, n = `#{exp}`) {
    let r = `expected ${t} to be ${n} // Object.is equality`;
    return [`toStrictEqual`, `toEqual`].includes(e)
        ? `${r}\n\nIf it should pass with deep equality, replace "toBe" with "${e}"\n\nExpected: ${t}\nReceived: serializes to the same string\n`
        : r;
}
function $p(e, t) {
    return `${t} ${e}${t === 1 ? `` : `s`}`;
}
function em(e) {
    return [
        ...Object.keys(e),
        ...Object.getOwnPropertySymbols(e).filter((t) => Object.getOwnPropertyDescriptor(e, t)?.enumerable),
    ];
}
function tm(e, t, n) {
    let r = 0,
        i =
            (e = new WeakMap()) =>
            (t, a) => {
                if (Array.isArray(t)) {
                    if (Array.isArray(a) && a.length === t.length) return a.map((n, r) => i(e)(t[r], n));
                } else if (t instanceof Date) return t;
                else if (cn(t) && cn(a)) {
                    if ($(t, a, [...n, Hp, Jp])) return a;
                    let o = {};
                    (e.set(t, o),
                        typeof t.constructor == `function` &&
                            typeof t.constructor.name == `string` &&
                            Object.defineProperty(o, 'constructor', { enumerable: !1, value: t.constructor }));
                    for (let n of em(t))
                        Up(a, n)
                            ? (o[n] = e.has(t[n]) ? e.get(t[n]) : i(e)(t[n], a[n]))
                            : e.has(t[n]) || ((r += 1), cn(t[n]) && (r += em(t[n]).length), i(e)(t[n], a[n]));
                    if (em(o).length > 0) return o;
                }
                return t;
            };
    return { subset: i()(e, t), stripped: r };
}
function nm(e) {
    return (
        !!e &&
        (typeof e == `object` || typeof e == `function`) &&
        e[`~standard`] &&
        typeof e[`~standard`].validate == `function`
    );
}
if (!Object.hasOwn(globalThis, Zf)) {
    let e = new WeakMap(),
        t = Object.create(null),
        n = [],
        r = Object.create(null);
    (Object.defineProperty(globalThis, Zf, { configurable: !0, get: () => e }),
        Object.defineProperty(globalThis, Qf, {
            configurable: !0,
            get: () => ({ state: e.get(globalThis[$f]), matchers: t, customEqualityTesters: n }),
        }),
        Object.defineProperty(globalThis, ep, { configurable: !0, get: () => r }));
}
function rm(e) {
    return globalThis[Zf].get(e);
}
function im(e, t) {
    let n = globalThis[Zf],
        r = n.get(t),
        i = Object.defineProperties(r || {}, Object.getOwnPropertyDescriptors(e));
    r || n.set(t, i);
}
var am = class {
    sample;
    inverse;
    $$typeof = Symbol.for(`jest.asymmetricMatcher`);
    constructor(e, t = !1) {
        ((this.sample = e), (this.inverse = t));
    }
    getMatcherContext(e) {
        return {
            ...rm(e || globalThis[$f]),
            equals: $,
            isNot: this.inverse,
            customTesters: hp(),
            utils: { ...fp(), diff: Yi, stringify: K, iterableEquality: Hp, subsetEquality: Jp },
        };
    }
};
am.prototype[Symbol.for(`chai/inspect`)] = function (e) {
    let t = K(this, e.depth, { min: !0 });
    return t.length <= e.truncate ? t : `${this.toString()}{…}`;
};
var om = class extends am {
        constructor(e, t = !1) {
            if (!wp(`String`, e)) throw Error(`Expected is not a string`);
            super(e, t);
        }
        asymmetricMatch(e) {
            let t = wp(`String`, e) && e.includes(this.sample);
            return this.inverse ? !t : t;
        }
        toString() {
            return `String${this.inverse ? `Not` : ``}Containing`;
        }
        getExpectedType() {
            return `string`;
        }
    },
    sm = class extends am {
        asymmetricMatch(e) {
            return e != null;
        }
        toString() {
            return `Anything`;
        }
        toAsymmetricMatcher() {
            return `Anything`;
        }
    },
    cm = class extends am {
        constructor(e, t = !1) {
            super(e, t);
        }
        getPrototype(e) {
            return Object.getPrototypeOf
                ? Object.getPrototypeOf(e)
                : e.constructor.prototype === e
                  ? null
                  : e.constructor.prototype;
        }
        hasProperty(e, t) {
            return e ? (Object.hasOwn(e, t) ? !0 : this.hasProperty(this.getPrototype(e), t)) : !1;
        }
        getProperties(e) {
            return [
                ...Object.keys(e),
                ...Object.getOwnPropertySymbols(e).filter((t) => Object.getOwnPropertyDescriptor(e, t)?.enumerable),
            ];
        }
        asymmetricMatch(e, t) {
            if (typeof this.sample != `object`)
                throw TypeError(`You must provide an object to ${this.toString()}, not '${typeof this.sample}'.`);
            let n = !0,
                r = this.getProperties(this.sample);
            for (let i of r) {
                if (!this.hasProperty(e, i)) {
                    n = !1;
                    break;
                }
                let r = this.sample[i],
                    a = e[i];
                if (!$(r, a, t)) {
                    n = !1;
                    break;
                }
            }
            return this.inverse ? !n : n;
        }
        toString() {
            return `Object${this.inverse ? `Not` : ``}Containing`;
        }
        getExpectedType() {
            return `object`;
        }
    },
    lm = class extends am {
        constructor(e, t = !1) {
            super(e, t);
        }
        asymmetricMatch(e, t) {
            if (!Array.isArray(this.sample))
                throw TypeError(`You must provide an array to ${this.toString()}, not '${typeof this.sample}'.`);
            let n =
                this.sample.length === 0 || (Array.isArray(e) && this.sample.every((n) => e.some((e) => $(n, e, t))));
            return this.inverse ? !n : n;
        }
        toString() {
            return `Array${this.inverse ? `Not` : ``}Containing`;
        }
        getExpectedType() {
            return `array`;
        }
    },
    um = class extends am {
        constructor(e) {
            if (e === void 0)
                throw TypeError(
                    `any() expects to be passed a constructor function. Please pass one or use anything() to match any object.`,
                );
            super(e);
        }
        fnNameFor(e) {
            if (e.name) return e.name;
            let t = Function.prototype.toString.call(e).match(/^(?:async)?\s*function\s*(?:\*\s*)?([\w$]+)\s*\(/);
            return t ? t[1] : `<anonymous>`;
        }
        asymmetricMatch(e) {
            return this.sample === String
                ? typeof e == `string` || e instanceof String
                : this.sample === Number
                  ? typeof e == `number` || e instanceof Number
                  : this.sample === Function
                    ? typeof e == `function` || typeof e == `function`
                    : this.sample === Boolean
                      ? typeof e == `boolean` || e instanceof Boolean
                      : this.sample === BigInt
                        ? typeof e == `bigint` || e instanceof BigInt
                        : this.sample === Symbol
                          ? typeof e == `symbol` || e instanceof Symbol
                          : this.sample === Object
                            ? typeof e == `object`
                            : e instanceof this.sample;
        }
        toString() {
            return `Any`;
        }
        getExpectedType() {
            return this.sample === String
                ? `string`
                : this.sample === Number
                  ? `number`
                  : this.sample === Function
                    ? `function`
                    : this.sample === Object
                      ? `object`
                      : this.sample === Boolean
                        ? `boolean`
                        : this.fnNameFor(this.sample);
        }
        toAsymmetricMatcher() {
            return `Any<${this.fnNameFor(this.sample)}>`;
        }
    },
    dm = class extends am {
        constructor(e, t = !1) {
            if (!wp(`String`, e) && !wp(`RegExp`, e)) throw Error(`Expected is not a String or a RegExp`);
            super(new RegExp(e), t);
        }
        asymmetricMatch(e) {
            let t = wp(`String`, e) && this.sample.test(e);
            return this.inverse ? !t : t;
        }
        toString() {
            return `String${this.inverse ? `Not` : ``}Matching`;
        }
        getExpectedType() {
            return `string`;
        }
    },
    fm = class extends am {
        precision;
        constructor(e, t = 2, n = !1) {
            if (!wp(`Number`, e)) throw Error(`Expected is not a Number`);
            if (!wp(`Number`, t)) throw Error(`Precision is not a Number`);
            (super(e), (this.inverse = n), (this.precision = t));
        }
        asymmetricMatch(e) {
            if (!wp(`Number`, e)) return !1;
            let t = !1;
            return (
                (t =
                    (e === 1 / 0 && this.sample === 1 / 0) ||
                    (e === -1 / 0 && this.sample === -1 / 0) ||
                    Math.abs(this.sample - e) < 10 ** -this.precision / 2),
                this.inverse ? !t : t
            );
        }
        toString() {
            return `Number${this.inverse ? `Not` : ``}CloseTo`;
        }
        getExpectedType() {
            return `number`;
        }
        toAsymmetricMatcher() {
            return [this.toString(), this.sample, `(${$p(`digit`, this.precision)})`].join(` `);
        }
    },
    pm = class extends am {
        result;
        constructor(e, t = !1) {
            if (!nm(e)) throw TypeError(`SchemaMatching expected to receive a Standard Schema.`);
            super(e, t);
        }
        asymmetricMatch(e) {
            let t = this.sample[`~standard`].validate(e);
            if (t instanceof Promise)
                throw TypeError(`Async schema validation is not supported in asymmetric matchers.`);
            this.result = t;
            let n = !this.result.issues || this.result.issues.length === 0;
            return this.inverse ? !n : n;
        }
        toString() {
            return `Schema${this.inverse ? `Not` : ``}Matching`;
        }
        getExpectedType() {
            return `object`;
        }
        toAsymmetricMatcher() {
            let { utils: e } = this.getMatcherContext();
            return (this.result?.issues || []).length > 0
                ? `${this.toString()} ${e.stringify(this.result, void 0, { printBasicPrototype: !1 })}`
                : this.toString();
        }
    },
    mm = (e, t) => {
        (t.addMethod(e.expect, `anything`, () => new sm()),
            t.addMethod(e.expect, `any`, (e) => new um(e)),
            t.addMethod(e.expect, `stringContaining`, (e) => new om(e)),
            t.addMethod(e.expect, `objectContaining`, (e) => new cm(e)),
            t.addMethod(e.expect, `arrayContaining`, (e) => new lm(e)),
            t.addMethod(e.expect, `stringMatching`, (e) => new dm(e)),
            t.addMethod(e.expect, `closeTo`, (e, t) => new fm(e, t)),
            t.addMethod(e.expect, `schemaMatching`, (e) => new pm(e)),
            (e.expect.not = {
                stringContaining: (e) => new om(e, !0),
                objectContaining: (e) => new cm(e, !0),
                arrayContaining: (e) => new lm(e, !0),
                stringMatching: (e) => new dm(e, !0),
                closeTo: (e, t) => new fm(e, t, !0),
                schemaMatching: (e) => new pm(e, !0),
            }));
    };
function hm(e, t, n) {
    let r = e.flag(t, `soft`) ? `.soft` : ``,
        i = e.flag(t, `negate`) ? `not.` : ``,
        a = `${e.flag(t, `_name`)}(${n ? `expected` : ``})`,
        o = e.flag(t, `promise`);
    return `expect${r}(actual)${o ? `.${o}` : ``}.${i}${a}`;
}
function gm(e, t, n, r, i) {
    let a = e;
    if (a && t instanceof Promise) {
        ((t = t.finally(() => {
            if (!a.promises) return;
            let e = a.promises.indexOf(t);
            e !== -1 && a.promises.splice(e, 1);
        })),
            (a.promises ||= []),
            i &&
                (t = t.then(gn, (e) => {
                    _m(a, e);
                })),
            a.promises.push(t));
        let e = !1;
        return (
            (a.onFinished ??= []),
            a.onFinished.push(() => {
                if (!e) {
                    let e = Error(
                        `Promise returned by \`${n}\` was not awaited. This assertion is asynchronous and must be awaited; otherwise, it is not guaranteed to complete before the test finishes:\n\nawait ${n}\n`,
                    );
                    throw (r.stack && (e.stack = r.stack.replace(r.message, e.message)), e);
                }
            }),
            {
                then(n, r) {
                    return ((e = !0), t.then(n, r));
                },
                catch(n) {
                    return ((e = !0), t.catch(n));
                },
                finally(n) {
                    return ((e = !0), t.finally(n));
                },
                [Symbol.toStringTag]: `Promise`,
            }
        );
    }
    return t;
}
function _m(e, t) {
    ((e.result ||= { state: `fail` }),
        (e.result.state = `fail`),
        (e.result.errors ||= []),
        e.result.errors.push(ya(t)));
}
function vm(e, t, n) {
    return function (...r) {
        if ((t !== `withTest` && e.flag(this, `_name`, t), !e.flag(this, `soft`) || e.flag(this, `promise`)))
            try {
                return n.apply(this, r);
            } finally {
            }
        let i = e.flag(this, `vitest-test`);
        if (!i) throw Error(`expect.soft() can only be used inside a test`);
        try {
            let e = n.apply(this, r);
            return e && typeof e == `object` && typeof e.then == `function`
                ? e.then(gn, (e) => {
                      _m(i, e);
                  })
                : e;
        } catch (e) {
            _m(i, e);
        }
    };
}
var ym = (e, t) => {
    let { AssertionError: n } = e,
        r = hp();
    function i(n, r) {
        let i = (n) => {
            let i = vm(t, n, r);
            (t.addMethod(e.Assertion.prototype, n, i), t.addMethod(globalThis[Qf].matchers, n, i));
        };
        Array.isArray(n) ? n.forEach((e) => i(e)) : i(n);
    }
    ([`throw`, `throws`, `Throw`].forEach((r) => {
        t.overwriteMethod(
            e.Assertion.prototype,
            r,
            (e) =>
                function (...r) {
                    let i = t.flag(this, `promise`),
                        a = t.flag(this, `object`),
                        o = t.flag(this, `negate`);
                    if (i === `rejects`)
                        t.flag(this, `object`, () => {
                            throw a;
                        });
                    else if (i === `resolves` && typeof a != `function`) {
                        if (o) return;
                        {
                            let e = t.flag(this, `message`) || `expected promise to throw an error, but it didn't`;
                            throw new n(e, { showDiff: !1 }, t.flag(this, `ssfi`));
                        }
                    }
                    e.apply(this, r);
                },
        );
    }),
        i(`withTest`, function (e) {
            return (t.flag(this, `vitest-test`, e), this);
        }),
        i(`toEqual`, function (e) {
            let n = t.flag(this, `object`),
                i = $(n, e, [...r, Hp]);
            return this.assert(
                i,
                `expected #{this} to deeply equal #{exp}`,
                `expected #{this} to not deeply equal #{exp}`,
                e,
                n,
            );
        }),
        i(`toStrictEqual`, function (e) {
            let n = t.flag(this, `object`),
                i = $(n, e, [...r, Hp, Yp, Zp, Xp], !0);
            return this.assert(
                i,
                `expected #{this} to strictly equal #{exp}`,
                `expected #{this} to not strictly equal #{exp}`,
                e,
                n,
            );
        }),
        i(`toBe`, function (e) {
            let t = this._obj,
                n = Object.is(t, e),
                i = ``;
            return (
                n ||
                    ($(t, e, [...r, Hp, Yp, Zp, Xp], !0)
                        ? (i = `toStrictEqual`)
                        : $(t, e, [...r, Hp]) && (i = `toEqual`)),
                this.assert(n, Qp(i), `expected #{this} not to be #{exp} // Object.is equality`, e, t)
            );
        }),
        i(`toMatchObject`, function (e) {
            let i = this._obj,
                a = $(i, e, [...r, Hp, Jp]),
                o = t.flag(this, `negate`),
                { subset: s, stripped: c } = tm(i, e, r);
            if ((a && o) || (!a && !o)) {
                let r = t.getMessage(this, [
                        a,
                        `expected #{this} to match object #{exp}`,
                        `expected #{this} to not match object #{exp}`,
                        e,
                        s,
                        !1,
                    ]),
                    i =
                        c === 0
                            ? r
                            : `${r}\n(${c} matching ${c === 1 ? `property` : `properties`} omitted from actual)`;
                throw new n(i, { showDiff: !0, expected: e, actual: s });
            }
        }),
        i(`toMatch`, function (e) {
            let t = this._obj;
            if (typeof t != `string`) throw TypeError(`.toMatch() expects to receive a string, but got ${typeof t}`);
            return this.assert(
                typeof e == `string` ? t.includes(e) : t.match(e),
                `expected #{this} to match #{exp}`,
                `expected #{this} not to match #{exp}`,
                e,
                t,
            );
        }),
        i(`toContain`, function (e) {
            let n = this._obj;
            if (typeof Node < `u` && n instanceof Node) {
                if (!(e instanceof Node))
                    throw TypeError(`toContain() expected a DOM node as the argument, but got ${typeof e}`);
                return this.assert(
                    n.contains(e),
                    `expected #{this} to contain element #{exp}`,
                    `expected #{this} not to contain element #{exp}`,
                    e,
                    n,
                );
            }
            if (typeof DOMTokenList < `u` && n instanceof DOMTokenList) {
                q(e, `class name`, [`string`]);
                let r = t.flag(this, `negate`) ? n.value.replace(e, ``).trim() : `${n.value} ${e}`;
                return this.assert(
                    n.contains(e),
                    `expected "${n.value}" to contain "${e}"`,
                    `expected "${n.value}" not to contain "${e}"`,
                    r,
                    n.value,
                );
            }
            return typeof n == `string` && typeof e == `string`
                ? this.assert(
                      n.includes(e),
                      `expected #{this} to contain #{exp}`,
                      `expected #{this} not to contain #{exp}`,
                      e,
                      n,
                  )
                : (n != null && typeof n != `string` && t.flag(this, `object`, Array.from(n)), this.contain(e));
        }),
        i(`toContainEqual`, function (e) {
            let n = t.flag(this, `object`),
                i = Array.from(n).findIndex((t) => $(t, e, [...r, Hp]));
            this.assert(
                i !== -1,
                `expected #{this} to deep equally contain #{exp}`,
                `expected #{this} to not deep equally contain #{exp}`,
                e,
            );
        }),
        i(`toBeTruthy`, function () {
            let e = t.flag(this, `object`);
            this.assert(!!e, `expected #{this} to be truthy`, `expected #{this} to not be truthy`, !0, e);
        }),
        i(`toBeFalsy`, function () {
            let e = t.flag(this, `object`);
            this.assert(!e, `expected #{this} to be falsy`, `expected #{this} to not be falsy`, !1, e);
        }),
        i(`toBeGreaterThan`, function (e) {
            let t = this._obj;
            return (
                q(t, `actual`, [`number`, `bigint`]),
                q(e, `expected`, [`number`, `bigint`]),
                this.assert(
                    t > e,
                    `expected ${t} to be greater than ${e}`,
                    `expected ${t} to be not greater than ${e}`,
                    e,
                    t,
                    !1,
                )
            );
        }),
        i(`toBeGreaterThanOrEqual`, function (e) {
            let t = this._obj;
            return (
                q(t, `actual`, [`number`, `bigint`]),
                q(e, `expected`, [`number`, `bigint`]),
                this.assert(
                    t >= e,
                    `expected ${t} to be greater than or equal to ${e}`,
                    `expected ${t} to be not greater than or equal to ${e}`,
                    e,
                    t,
                    !1,
                )
            );
        }),
        i(`toBeLessThan`, function (e) {
            let t = this._obj;
            return (
                q(t, `actual`, [`number`, `bigint`]),
                q(e, `expected`, [`number`, `bigint`]),
                this.assert(
                    t < e,
                    `expected ${t} to be less than ${e}`,
                    `expected ${t} to be not less than ${e}`,
                    e,
                    t,
                    !1,
                )
            );
        }),
        i(`toBeLessThanOrEqual`, function (e) {
            let t = this._obj;
            return (
                q(t, `actual`, [`number`, `bigint`]),
                q(e, `expected`, [`number`, `bigint`]),
                this.assert(
                    t <= e,
                    `expected ${t} to be less than or equal to ${e}`,
                    `expected ${t} to be not less than or equal to ${e}`,
                    e,
                    t,
                    !1,
                )
            );
        }),
        i(`toBeNaN`, function () {
            let e = t.flag(this, `object`);
            this.assert(Number.isNaN(e), `expected #{this} to be NaN`, `expected #{this} not to be NaN`, NaN, e);
        }),
        i(`toBeUndefined`, function () {
            let e = t.flag(this, `object`);
            this.assert(
                e === void 0,
                `expected #{this} to be undefined`,
                `expected #{this} not to be undefined`,
                void 0,
                e,
            );
        }),
        i(`toBeNull`, function () {
            let e = t.flag(this, `object`);
            this.assert(e === null, `expected #{this} to be null`, `expected #{this} not to be null`, null, e);
        }),
        i(`toBeNullable`, function () {
            let e = t.flag(this, `object`);
            this.assert(e == null, `expected #{this} to be nullish`, `expected #{this} not to be nullish`, null, e);
        }),
        i(`toBeDefined`, function () {
            let e = t.flag(this, `object`);
            this.assert(e !== void 0, `expected #{this} to be defined`, `expected #{this} to be undefined`, e);
        }),
        i(`toBeTypeOf`, function (e) {
            let t = typeof this._obj,
                n = e === t;
            return this.assert(
                n,
                `expected #{this} to be type of #{exp}`,
                `expected #{this} not to be type of #{exp}`,
                e,
                t,
            );
        }),
        i(`toBeInstanceOf`, function (e) {
            return this.instanceOf(e);
        }),
        i(`toHaveLength`, function (e) {
            return this.have.length(e);
        }),
        i(`toHaveProperty`, function (...e) {
            Array.isArray(e[0]) && (e[0] = e[0].map((e) => String(e).replace(/([.[\]])/g, `\\$1`)).join(`.`));
            let n = this._obj;
            if (n == null) throw TypeError(`.toHaveProperty() expects to receive a valid object, but got ${n}`);
            let [i, a] = e,
                { value: o, exists: s } = Object.hasOwn(n, i) ? { value: n[i], exists: !0 } : t.getPathInfo(n, i),
                c = s && (e.length === 1 || $(a, o, [...r, Hp])),
                l = e.length === 1 ? `` : ` with value ${Zt(a, { truncate: 40 })}`;
            return this.assert(
                c,
                `expected #{this} to have property "${i}"${l}`,
                `expected #{this} to not have property "${i}"${l}`,
                a,
                s ? o : void 0,
            );
        }),
        i(`toBeCloseTo`, function (e, t = 2) {
            let n = this._obj,
                r = !1,
                i = 0,
                a = 0;
            return (
                (e === 1 / 0 && n === 1 / 0) || (e === -1 / 0 && n === -1 / 0)
                    ? (r = !0)
                    : ((i = 10 ** -t / 2), (a = Math.abs(n - e)), (r = a < i)),
                this.assert(
                    r,
                    `expected #{this} to be close to #{exp}, received difference is ${a}, but expected ${i}`,
                    `expected #{this} to not be close to #{exp}, received difference is ${a}, but expected ${i}`,
                    e,
                    n,
                    !1,
                )
            );
        }));
    function a(e) {
        if (!qs(e._obj)) throw TypeError(`${t.inspect(e._obj)} is not a spy or a call to a spy!`);
    }
    function o(e) {
        return (a(e), e._obj);
    }
    (i([`toHaveBeenCalledTimes`, `toBeCalledTimes`], function (e) {
        let t = o(this),
            n = t.getMockName(),
            r = t.mock.calls.length;
        return this.assert(
            r === e,
            `expected "${n}" to be called #{exp} times, but got ${r} times`,
            `expected "${n}" to not be called #{exp} times`,
            e,
            r,
            !1,
        );
    }),
        i(`toHaveBeenCalledOnce`, function () {
            let e = o(this),
                t = e.getMockName(),
                n = e.mock.calls.length;
            return this.assert(
                n === 1,
                `expected "${t}" to be called once, but got ${n} times`,
                `expected "${t}" to not be called once`,
                1,
                n,
                !1,
            );
        }),
        i([`toHaveBeenCalled`, `toBeCalled`], function () {
            let e = o(this),
                r = e.getMockName(),
                i = e.mock.calls.length,
                a = i > 0,
                s = t.flag(this, `negate`),
                c = t.getMessage(this, [
                    a,
                    `expected "${r}" to be called at least once`,
                    `expected "${r}" to not be called at all, but actually been called ${i} times`,
                    !0,
                    a,
                ]);
            if ((a && s && (c = xm(e, c)), (a && s) || (!a && !s))) throw new n(c);
        }));
    function s(e, t) {
        return e.length === t.length && e.every((e, n) => $(e, t[n], [...r, Hp]));
    }
    (i([`toHaveBeenCalledWith`, `toBeCalledWith`], function (...e) {
        let r = o(this),
            i = r.getMockName(),
            a = r.mock.calls.some((t) => s(t, e)),
            c = t.flag(this, `negate`);
        if ((a && c) || (!a && !c)) {
            let o = t.getMessage(this, [
                a,
                `expected "${i}" to be called with arguments: #{exp}`,
                `expected "${i}" to not be called with arguments: #{exp}`,
                e,
            ]);
            throw new n(xm(r, o, e));
        }
    }),
        i(`toHaveBeenCalledExactlyOnceWith`, function (...e) {
            let r = o(this),
                i = r.getMockName(),
                a = r.mock.calls.length,
                c = r.mock.calls.some((t) => s(t, e)) && a === 1,
                l = t.flag(this, `negate`);
            if ((c && l) || (!c && !l)) {
                let a = t.getMessage(this, [
                    c,
                    `expected "${i}" to be called once with arguments: #{exp}`,
                    `expected "${i}" to not be called once with arguments: #{exp}`,
                    e,
                ]);
                throw new n(xm(r, a, e));
            }
        }),
        i(`toHaveBeenNthCalledWith`, function (e, ...t) {
            let n = o(this),
                r = n.getMockName(),
                i = n.mock.calls[e - 1],
                a = n.mock.calls.length,
                c = e <= a;
            this.assert(
                i && s(i, t),
                `expected ${xn(e)} "${r}" call to have been called with #{exp}${c ? `` : `, but called only ${a} times`}`,
                `expected ${xn(e)} "${r}" call to not have been called with #{exp}`,
                t,
                i,
                c,
            );
        }),
        i(`toHaveBeenLastCalledWith`, function (...e) {
            let t = o(this),
                n = t.getMockName(),
                r = t.mock.calls.at(-1);
            this.assert(
                r && s(r, e),
                `expected last "${n}" call to have been called with #{exp}`,
                `expected last "${n}" call to not have been called with #{exp}`,
                e,
                r,
            );
        }));
    function c(e, t, n) {
        let r = e.mock.invocationCallOrder,
            i = t.mock.invocationCallOrder;
        return r.length === 0 ? !n : i.length !== 0 && r[0] < i[0];
    }
    (i([`toHaveBeenCalledBefore`], function (e, n = !0) {
        let r = o(this);
        if (!qs(e)) throw TypeError(`${t.inspect(e)} is not a spy or a call to a spy`);
        this.assert(
            c(r, e, n),
            `expected "${r.getMockName()}" to have been called before "${e.getMockName()}"`,
            `expected "${r.getMockName()}" to not have been called before "${e.getMockName()}"`,
            e,
            r,
        );
    }),
        i([`toHaveBeenCalledAfter`], function (e, n = !0) {
            let r = o(this);
            if (!qs(e)) throw TypeError(`${t.inspect(e)} is not a spy or a call to a spy`);
            this.assert(
                c(e, r, n),
                `expected "${r.getMockName()}" to have been called after "${e.getMockName()}"`,
                `expected "${r.getMockName()}" to not have been called after "${e.getMockName()}"`,
                e,
                r,
            );
        }),
        i([`toThrow`, `toThrowError`], function (e) {
            if (typeof e == `string` || e === void 0 || e instanceof RegExp) return this.throws(e);
            let i = this._obj,
                a = t.flag(this, `promise`),
                o = t.flag(this, `negate`),
                s = null;
            if (a === `rejects`) s = i;
            else if (a === `resolves` && typeof i != `function`) {
                if (o) return;
                {
                    let e = t.flag(this, `message`) || `expected promise to throw an error, but it didn't`;
                    throw new n(e, { showDiff: !1 }, t.flag(this, `ssfi`));
                }
            } else {
                let e = !1;
                try {
                    i();
                } catch (t) {
                    ((e = !0), (s = t));
                }
                if (!e && !o) {
                    let e = t.flag(this, `message`) || `expected function to throw an error, but it didn't`;
                    throw new n(e, { showDiff: !1 }, t.flag(this, `ssfi`));
                }
            }
            if (typeof e == `function`) {
                let t = e.name || e.prototype.constructor.name;
                return this.assert(
                    s && s instanceof e,
                    `expected error to be instance of ${t}`,
                    `expected error not to be instance of ${t}`,
                    e,
                    s,
                );
            }
            if (vp(e)) {
                let t = $(s, e, [...r, Hp]);
                return this.assert(
                    t,
                    `expected a thrown error to be #{exp}`,
                    `expected a thrown error not to be #{exp}`,
                    e,
                    s,
                );
            }
            if (typeof e == `object` && `asymmetricMatch` in e && typeof e.asymmetricMatch == `function`) {
                let t = e;
                return this.assert(
                    s && t.asymmetricMatch(s, [...r, Hp]),
                    `expected error to match asymmetric matcher`,
                    `expected error not to match asymmetric matcher`,
                    t,
                    s,
                );
            }
            let c = $(s, e, [...r, Hp]);
            return this.assert(
                c,
                `expected a thrown value to equal #{exp}`,
                `expected a thrown value not to equal #{exp}`,
                e,
                s,
            );
        }),
        [
            {
                name: `toHaveResolved`,
                condition: (e) =>
                    e.mock.settledResults.length > 0 && e.mock.settledResults.some(({ type: e }) => e === `fulfilled`),
                action: `resolved`,
            },
            {
                name: [`toHaveReturned`, `toReturn`],
                condition: (e) => e.mock.calls.length > 0 && e.mock.results.some(({ type: e }) => e !== `throw`),
                action: `called`,
            },
        ].forEach(({ name: e, condition: t, action: n }) => {
            i(e, function () {
                let e = o(this),
                    r = e.getMockName(),
                    i = t(e);
                this.assert(
                    i,
                    `expected "${r}" to be successfully ${n} at least once`,
                    `expected "${r}" to not be successfully ${n}`,
                    i,
                    !i,
                    !1,
                );
            });
        }),
        [
            {
                name: `toHaveResolvedTimes`,
                condition: (e, t) =>
                    e.mock.settledResults.reduce((e, { type: t }) => (t === `fulfilled` ? ++e : e), 0) === t,
                action: `resolved`,
            },
            {
                name: [`toHaveReturnedTimes`, `toReturnTimes`],
                condition: (e, t) => e.mock.results.reduce((e, { type: t }) => (t === `throw` ? e : ++e), 0) === t,
                action: `called`,
            },
        ].forEach(({ name: e, condition: t, action: n }) => {
            i(e, function (e) {
                let r = o(this),
                    i = r.getMockName(),
                    a = t(r, e);
                this.assert(
                    a,
                    `expected "${i}" to be successfully ${n} ${e} times`,
                    `expected "${i}" to not be successfully ${n} ${e} times`,
                    `expected resolved times: ${e}`,
                    `received resolved times: ${a}`,
                    !1,
                );
            });
        }),
        [
            {
                name: `toHaveResolvedWith`,
                condition: (e, t) =>
                    e.mock.settledResults.some(({ type: e, value: n }) => e === `fulfilled` && $(t, n, [...r, Hp])),
                action: `resolve`,
            },
            {
                name: [`toHaveReturnedWith`, `toReturnWith`],
                condition: (e, t) =>
                    e.mock.results.some(({ type: e, value: n }) => e === `return` && $(t, n, [...r, Hp])),
                action: `return`,
            },
        ].forEach(({ name: e, condition: r, action: a }) => {
            i(e, function (e) {
                let i = o(this),
                    s = r(i, e),
                    c = t.flag(this, `negate`);
                if ((s && c) || (!s && !c)) {
                    let r = i.getMockName(),
                        o = t.getMessage(this, [
                            s,
                            `expected "${r}" to ${a} with: #{exp} at least once`,
                            `expected "${r}" to not ${a} with: #{exp}`,
                            e,
                        ]),
                        c = a === `return` ? i.mock.results : i.mock.settledResults;
                    throw new n(Sm(i, c, o, e));
                }
            });
        }),
        [
            {
                name: `toHaveLastResolvedWith`,
                condition: (e, t) => {
                    let n = e.mock.settledResults.at(-1);
                    return !!(n && n.type === `fulfilled` && $(n.value, t, [...r, Hp]));
                },
                action: `resolve`,
            },
            {
                name: `toHaveLastReturnedWith`,
                condition: (e, t) => {
                    let n = e.mock.results.at(-1);
                    return !!(n && n.type === `return` && $(n.value, t, [...r, Hp]));
                },
                action: `return`,
            },
        ].forEach(({ name: e, condition: t, action: n }) => {
            i(e, function (e) {
                let r = o(this),
                    i = (n === `return` ? r.mock.results : r.mock.settledResults).at(-1),
                    a = r.getMockName();
                this.assert(
                    t(r, e),
                    `expected last "${a}" call to ${n} #{exp}`,
                    `expected last "${a}" call to not ${n} #{exp}`,
                    e,
                    i?.value,
                );
            });
        }),
        [
            {
                name: `toHaveNthResolvedWith`,
                condition: (e, t, n) => {
                    let i = e.mock.settledResults[t - 1];
                    return i && i.type === `fulfilled` && $(i.value, n, [...r, Hp]);
                },
                action: `resolve`,
            },
            {
                name: `toHaveNthReturnedWith`,
                condition: (e, t, n) => {
                    let i = e.mock.results[t - 1];
                    return i && i.type === `return` && $(i.value, n, [...r, Hp]);
                },
                action: `return`,
            },
        ].forEach(({ name: e, condition: t, action: n }) => {
            i(e, function (e, r) {
                let i = o(this),
                    a = i.getMockName(),
                    s = (n === `return` ? i.mock.results : i.mock.settledResults)[e - 1],
                    c = `${xn(e)} call`;
                this.assert(
                    t(i, e, r),
                    `expected ${c} "${a}" call to ${n} #{exp}`,
                    `expected ${c} "${a}" call to not ${n} #{exp}`,
                    r,
                    s?.value,
                );
            });
        }),
        i(`withContext`, function (e) {
            for (let n in e) t.flag(this, n, e[n]);
            return this;
        }),
        t.addProperty(e.Assertion.prototype, `resolves`, function () {
            let r = Error(`resolves`);
            (t.flag(this, `promise`, `resolves`), t.flag(this, `error`, r));
            let i = t.flag(this, `vitest-test`),
                a = t.flag(this, `object`);
            if (t.flag(this, `poll`)) throw SyntaxError(`expect.poll() is not supported in combination with .resolves`);
            if (typeof a?.then != `function`)
                throw TypeError(`You must provide a Promise to expect() when using .resolves, not '${typeof a}'.`);
            let o = new Proxy(this, {
                get: (s, c, l) => {
                    let u = Reflect.get(s, c, l);
                    return typeof u == `function`
                        ? (...e) => {
                              t.flag(this, `_name`, c);
                              let o = Promise.resolve(a)
                                  .then(
                                      (n) => (t.flag(this, `object`, n), u.call(this, ...e)),
                                      (e) => {
                                          let r = new n(`promise rejected "${t.inspect(e)}" instead of resolving`, {
                                              showDiff: !1,
                                          });
                                          throw ((r.cause = e), r);
                                      },
                                  )
                                  .catch((e) => {
                                      throw (vp(e) && r.stack && (e.stack = r.stack.replace(r.message, e.message)), e);
                                  });
                              return gm(i, o, hm(t, this, !!e.length), r, t.flag(this, `soft`));
                          }
                        : u instanceof e.Assertion
                          ? o
                          : u;
                },
            });
            return o;
        }),
        t.addProperty(e.Assertion.prototype, `rejects`, function () {
            let r = Error(`rejects`);
            (t.flag(this, `promise`, `rejects`), t.flag(this, `error`, r));
            let i = t.flag(this, `vitest-test`),
                a = t.flag(this, `object`),
                o = typeof a == `function` ? a() : a;
            if (t.flag(this, `poll`)) throw SyntaxError(`expect.poll() is not supported in combination with .rejects`);
            if (typeof o?.then != `function`)
                throw TypeError(`You must provide a Promise to expect() when using .rejects, not '${typeof o}'.`);
            let s = new Proxy(this, {
                get: (a, c, l) => {
                    let u = Reflect.get(a, c, l);
                    return typeof u == `function`
                        ? (...e) => {
                              t.flag(this, `_name`, c);
                              let a = Promise.resolve(o)
                                  .then(
                                      (e) => {
                                          throw new n(`promise resolved "${t.inspect(e)}" instead of rejecting`, {
                                              showDiff: !0,
                                              expected: Error(`rejected promise`),
                                              actual: e,
                                          });
                                      },
                                      (n) => (t.flag(this, `object`, n), u.call(this, ...e)),
                                  )
                                  .catch((e) => {
                                      throw (vp(e) && r.stack && (e.stack = r.stack.replace(r.message, e.message)), e);
                                  });
                              return gm(i, a, hm(t, this, !!e.length), r, t.flag(this, `soft`));
                          }
                        : u instanceof e.Assertion
                          ? s
                          : u;
                },
            });
            return s;
        }));
};
function bm(e, t) {
    let { replacedExpected: n, replacedActual: r } = ca(mn(t, { forceWritable: !0 }), mn(e, { forceWritable: !0 }));
    return Yi(n, r, { omitAnnotationLines: !0 });
}
function xm(e, t, n) {
    return (
        e.mock.calls.length &&
            (t += v.gray(
                `\n\nReceived:\n\n${e.mock.calls.map((t, r) => {
                    let i = v.bold(`  ${xn(r + 1)} ${e.getMockName()} call:\n\n`);
                    return (
                        (i += n
                            ? bm(n, t)
                            : K(t)
                                  .split(`
`)
                                  .map((e) => `    ${e}`).join(`
`)),
                        (i += `
`),
                        i
                    );
                }).join(`
`)}`,
            )),
        (t += v.gray(`\n\nNumber of calls: ${v.bold(e.mock.calls.length)}\n`)),
        t
    );
}
function Sm(e, t, n, r) {
    return (
        t.length &&
            (n += v.gray(
                `\n\nReceived:\n\n${t.map((t, n) => {
                    let i = v.bold(`  ${xn(n + 1)} ${e.getMockName()} call return:\n\n`);
                    return (
                        (i += r
                            ? bm(r, t.value)
                            : K(t)
                                  .split(`
`)
                                  .map((e) => `    ${e}`).join(`
`)),
                        (i += `
`),
                        i
                    );
                }).join(`
`)}`,
            )),
        (n += v.gray(`\n\nNumber of calls: ${v.bold(e.mock.calls.length)}\n`)),
        n
    );
}
function Cm(e, t) {
    let n = e._obj,
        r = jc.flag(e, `negate`),
        i = jc.flag(e, `promise`) || ``,
        a = jc.flag(e, `message`),
        o = { ...fp(), diff: Yi, stringify: K, iterableEquality: Hp, subsetEquality: Jp },
        s = jc.flag(e, `vitest-test`),
        c = s?.fullTestName ?? ``;
    s?.type !== `test` && (s = void 0);
    let l = {
        ...rm(t),
        currentTestName: c,
        customTesters: hp(),
        isNot: r,
        utils: o,
        promise: i,
        equals: $,
        suppressedErrors: [],
        soft: jc.flag(e, `soft`),
        poll: jc.flag(e, `poll`),
        assertion: e,
    };
    return (Object.assign(l, { task: s }), { state: l, isNot: r, obj: n, customMessage: a });
}
var wm = class extends Error {
    actual;
    expected;
    __vitest_error_context__;
    constructor(e, t, n, r) {
        (super(e), (this.actual = t), (this.expected = n), (this.__vitest_error_context__ = r));
    }
};
function Tm(e, t, n) {
    return (r, i) => {
        Object.entries(n).forEach(([n, r]) => {
            function a(...e) {
                let { state: i, isNot: a, obj: o, customMessage: s } = Cm(this, t),
                    c = r.call(i, o, ...e);
                if (c && typeof c == `object` && typeof c.then == `function`)
                    return c.then(({ pass: e, message: t, actual: r, expected: i, meta: o }) => {
                        if ((e && a) || (!e && !a))
                            throw new wm((s ? `${s}: ` : ``) + t(), r, i, { assertionName: n, meta: o });
                    });
                let { pass: l, message: u, actual: d, expected: f, meta: p } = c;
                if ((l && a) || (!l && !a))
                    throw new wm((s ? `${s}: ` : ``) + u(), d, f, { assertionName: n, meta: p });
            }
            let o = vm(i, n, a);
            if (
                (i.addMethod(globalThis[Qf].matchers, n, o),
                i.addMethod(e.Assertion.prototype, n, o),
                r.__vitest_poll_takeover__)
            ) {
                let t = e.Assertion.prototype[n];
                Object.defineProperty(t, '__vitest_poll_takeover__', { value: !0 });
            }
            class s extends am {
                constructor(e = !1, ...t) {
                    super(t, e);
                }
                asymmetricMatch(e, n) {
                    let i = this.getMatcherContext(t),
                        { pass: a } = r.call(n ? { ...i, customTesters: n } : i, e, ...this.sample);
                    return this.inverse ? !a : a;
                }
                toString() {
                    return `${this.inverse ? `not.` : ``}${n}`;
                }
                getExpectedType() {
                    return `any`;
                }
                toAsymmetricMatcher() {
                    return `${this.toString()}<${this.sample.map((e) => K(e)).join(`, `)}>`;
                }
            }
            let c = (...e) => new s(!1, ...e);
            (Object.defineProperty(t, n, { configurable: !0, enumerable: !0, value: c, writable: !0 }),
                Object.defineProperty(t.not, n, {
                    configurable: !0,
                    enumerable: !0,
                    value: (...e) => new s(!0, ...e),
                    writable: !0,
                }),
                Object.defineProperty(globalThis[ep], n, { configurable: !0, enumerable: !0, value: c, writable: !0 }));
        });
    };
}
var Em = (e, t) => {
    t.addMethod(e.expect, `extend`, (n, r) => {
        Tm(e, n, r)(e, t);
    });
};
function Dm(e) {
    return typeof e == `object` && !!e && `latency` in e && typeof e.latency?.mean == `number`;
}
function Om(e) {
    return e.toLocaleString(`en-US`, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
var km = {
        toBeFasterThan(e, t, n) {
            let { matcherHint: r, RECEIVED_COLOR: i, EXPECTED_COLOR: a } = this.utils,
                o = n?.delta ?? 0;
            if (!Dm(e)) throw TypeError(`${r(`.toBeFasterThan`)} expects the actual value to be a benchmark result.`);
            if (!Dm(t)) throw TypeError(`${r(`.toBeFasterThan`)} expects the expected value to be a benchmark result.`);
            let s = t.latency.mean * (1 - o),
                c = e.latency.mean < s;
            return {
                pass: c,
                message: () => {
                    let n = (((e.latency.mean - t.latency.mean) / t.latency.mean) * 100).toFixed(2);
                    return c
                        ? `${r(`.not.toBeFasterThan`)}\n\nExpected to not be faster, but was ${Math.abs(Number(n))}% faster.\n\nReceived: ${i(Om(e.throughput.mean))} ops/sec\nExpected: ${a(Om(t.throughput.mean))} ops/sec\n`
                        : `${r(`.toBeFasterThan`)}\n\nExpected to be faster${o > 0 ? ` by at least ${(o * 100).toFixed(0)}%` : ``}, but was ${Number(n) > 0 ? `${n}% slower` : `only ${Math.abs(Number(n))}% faster`}.\n\nReceived: ${i(Om(e.throughput.mean))} ops/sec\nExpected: ${a(Om(t.throughput.mean))} ops/sec\n`;
                },
            };
        },
        toBeSlowerThan(e, t, n) {
            let { matcherHint: r, RECEIVED_COLOR: i, EXPECTED_COLOR: a } = this.utils,
                o = n?.delta ?? 0;
            if (!Dm(e)) throw TypeError(`${r(`.toBeSlowerThan`)} expects the actual value to be a benchmark result.`);
            if (!Dm(t)) throw TypeError(`${r(`.toBeSlowerThan`)} expects the expected value to be a benchmark result.`);
            let s = t.latency.mean * (1 + o),
                c = e.latency.mean > s;
            return {
                pass: c,
                message: () => {
                    let n = (((e.latency.mean - t.latency.mean) / t.latency.mean) * 100).toFixed(2);
                    return c
                        ? `${r(`.not.toBeSlowerThan`)}\n\nExpected to not be slower, but was ${n}% slower.\n\nReceived: ${i(Om(e.throughput.mean))} ops/sec\nExpected: ${a(Om(t.throughput.mean))} ops/sec\n`
                        : `${r(`.toBeSlowerThan`)}\n\nExpected to be slower${o > 0 ? ` by at least ${(o * 100).toFixed(0)}%` : ``}, but was ${Number(n) < 0 ? `${Math.abs(Number(n))}% faster` : `only ${n}% slower`}.\n\nReceived: ${i(Om(e.throughput.mean))} ops/sec\nExpected: ${a(Om(t.throughput.mean))} ops/sec\n`;
                },
            };
        },
    },
    Am = new WeakMap();
function jm(e) {
    return Am.get(e);
}
function Mm() {
    return Math.random().toString(36).slice(2);
}
function Nm(e, t, n) {
    e.entries.push({ entry: { ...t, startTime: performance.now() - e.startTime }, source: n });
}
function Pm(e, t) {
    return (e) => e;
}
function Fm(e, t) {
    return (t.stack !== void 0 && (e.stack = t.stack.replace(t.message, e.message)), e);
}
var Im = {},
    Lm,
    Rm;
function zm() {
    return (Rm || ((Rm = 1), (Lm = Be === void 0 ? (typeof window < `u` ? window : self) : Be)), Lm);
}
var Bm, Vm;
function Hm() {
    if (Vm) return Bm;
    Vm = 1;
    let e;
    try {
        ({}.__proto__, (e = !1));
    } catch {
        e = !0;
    }
    return ((Bm = e), Bm);
}
var Um, Wm;
function Gm() {
    if (Wm) return Um;
    Wm = 1;
    var e = Function.call,
        t = Hm(),
        n = [`size`, `caller`, `callee`, `arguments`];
    return (
        t && n.push(`__proto__`),
        (Um = function (t) {
            return Object.getOwnPropertyNames(t).reduce(function (r, i) {
                return (n.includes(i) || typeof t[i] != `function` || (r[i] = e.bind(t[i])), r);
            }, Object.create(null));
        }),
        Um
    );
}
var Km, qm;
function Jm() {
    return (qm || ((qm = 1), (Km = Gm()(Array.prototype))), Km);
}
var Ym, Xm;
function Zm() {
    if (Xm) return Ym;
    Xm = 1;
    var e = Jm().every;
    function t(e, t) {
        return (e[t.id] === void 0 && (e[t.id] = 0), e[t.id] < t.callCount);
    }
    function n(e, n, r, i) {
        var a = !0;
        return (r !== i.length - 1 && (a = n.calledBefore(i[r + 1])), t(e, n) && a ? ((e[n.id] += 1), !0) : !1);
    }
    function r(t) {
        return e(arguments.length > 1 ? arguments : t, n.bind(null, {}));
    }
    return ((Ym = r), Ym);
}
var Qm, $m;
function eh() {
    if ($m) return Qm;
    $m = 1;
    function e(e) {
        return (e.constructor && e.constructor.name) || null;
    }
    return ((Qm = e), Qm);
}
var th = {},
    nh;
function rh() {
    return (
        nh ||
            ((nh = 1),
            (function (e) {
                ((e.wrap = function (t, n) {
                    var r = function () {
                        return (e.printWarning(n), t.apply(this, arguments));
                    };
                    return (t.prototype && (r.prototype = t.prototype), r);
                }),
                    (e.defaultMsg = function (e, t) {
                        return `${e}.${t} is deprecated and will be removed from the public API in a future version of ${e}.`;
                    }),
                    (e.printWarning = function (e) {
                        typeof process == `object` && process.emitWarning
                            ? process.emitWarning(e)
                            : console.info
                              ? console.info(e)
                              : console.log(e);
                    }));
            })(th)),
        th
    );
}
var ih, ah;
function oh() {
    return (
        ah ||
            ((ah = 1),
            (ih = function (e, t) {
                var n = !0;
                try {
                    e.forEach(function () {
                        if (!t.apply(this, arguments)) throw Error();
                    });
                } catch {
                    n = !1;
                }
                return n;
            })),
        ih
    );
}
var sh, ch;
function lh() {
    return (
        ch ||
            ((ch = 1),
            (sh = function (e) {
                if (!e) return ``;
                try {
                    return e.displayName || e.name || (String(e).match(/function ([^\s(]+)/) || [])[1];
                } catch {
                    return ``;
                }
            })),
        sh
    );
}
var uh, dh;
function fh() {
    if (dh) return uh;
    dh = 1;
    var e = Jm().sort,
        t = Jm().slice;
    function n(e, t) {
        var n = e.getCall(0),
            r = t.getCall(0);
        return ((n && n.callId) || -1) < ((r && r.callId) || -1) ? -1 : 1;
    }
    function r(r) {
        return e(t(r), n);
    }
    return ((uh = r), uh);
}
var ph, mh;
function hh() {
    return (mh || ((mh = 1), (ph = Gm()(Function.prototype))), ph);
}
var gh, _h;
function vh() {
    return (_h || ((_h = 1), (gh = Gm()(Map.prototype))), gh);
}
var yh, bh;
function xh() {
    return (bh || ((bh = 1), (yh = Gm()(Object.prototype))), yh);
}
var Sh, Ch;
function wh() {
    return (Ch || ((Ch = 1), (Sh = Gm()(Set.prototype))), Sh);
}
var Th, Eh;
function Dh() {
    return (Eh || ((Eh = 1), (Th = Gm()(String.prototype))), Th);
}
var Oh, kh;
function Ah() {
    return (
        kh || ((kh = 1), (Oh = { array: Jm(), function: hh(), map: vh(), object: xh(), set: wh(), string: Dh() })), Oh
    );
}
var jh = { exports: {} },
    Mh = jh.exports,
    Nh;
function Ph() {
    return (
        Nh ||
            ((Nh = 1),
            (function (e, t) {
                (function (t, n) {
                    e.exports = n();
                })(Mh, function () {
                    var e = typeof Promise == `function`,
                        t = typeof self == `object` ? self : Be,
                        n = typeof Symbol < `u`,
                        r = typeof Map < `u`,
                        i = typeof Set < `u`,
                        a = typeof WeakMap < `u`,
                        o = typeof WeakSet < `u`,
                        s = typeof DataView < `u`,
                        c = n && Symbol.iterator !== void 0,
                        l = n && Symbol.toStringTag !== void 0,
                        u = i && typeof Set.prototype.entries == `function`,
                        d = r && typeof Map.prototype.entries == `function`,
                        f = u && Object.getPrototypeOf(new Set().entries()),
                        p = d && Object.getPrototypeOf(new Map().entries()),
                        m = c && typeof Array.prototype[Symbol.iterator] == `function`,
                        h = m && Object.getPrototypeOf([][Symbol.iterator]()),
                        g = c && typeof String.prototype[Symbol.iterator] == `function`,
                        _ = g && Object.getPrototypeOf(``[Symbol.iterator]()),
                        v = 8,
                        y = -1;
                    function b(n) {
                        var c = typeof n;
                        if (c !== `object`) return c;
                        if (n === null) return `null`;
                        if (n === t) return `global`;
                        if (Array.isArray(n) && (l === !1 || !(Symbol.toStringTag in n))) return `Array`;
                        if (typeof window == `object` && window !== null) {
                            if (typeof window.location == `object` && n === window.location) return `Location`;
                            if (typeof window.document == `object` && n === window.document) return `Document`;
                            if (typeof window.navigator == `object`) {
                                if (typeof window.navigator.mimeTypes == `object` && n === window.navigator.mimeTypes)
                                    return `MimeTypeArray`;
                                if (typeof window.navigator.plugins == `object` && n === window.navigator.plugins)
                                    return `PluginArray`;
                            }
                            if (
                                (typeof window.HTMLElement == `function` || typeof window.HTMLElement == `object`) &&
                                n instanceof window.HTMLElement
                            ) {
                                if (n.tagName === `BLOCKQUOTE`) return `HTMLQuoteElement`;
                                if (n.tagName === `TD`) return `HTMLTableDataCellElement`;
                                if (n.tagName === `TH`) return `HTMLTableHeaderCellElement`;
                            }
                        }
                        var u = l && n[Symbol.toStringTag];
                        if (typeof u == `string`) return u;
                        var d = Object.getPrototypeOf(n);
                        return d === RegExp.prototype
                            ? `RegExp`
                            : d === Date.prototype
                              ? `Date`
                              : e && d === Promise.prototype
                                ? `Promise`
                                : i && d === Set.prototype
                                  ? `Set`
                                  : r && d === Map.prototype
                                    ? `Map`
                                    : o && d === WeakSet.prototype
                                      ? `WeakSet`
                                      : a && d === WeakMap.prototype
                                        ? `WeakMap`
                                        : s && d === DataView.prototype
                                          ? `DataView`
                                          : r && d === p
                                            ? `Map Iterator`
                                            : i && d === f
                                              ? `Set Iterator`
                                              : m && d === h
                                                ? `Array Iterator`
                                                : g && d === _
                                                  ? `String Iterator`
                                                  : d === null
                                                    ? `Object`
                                                    : Object.prototype.toString.call(n).slice(v, y);
                    }
                    return b;
                });
            })(jh)),
        jh.exports
    );
}
var Fh, Ih;
function Lh() {
    if (Ih) return Fh;
    Ih = 1;
    var e = Ph();
    return (
        (Fh = function (t) {
            return e(t).toLowerCase();
        }),
        Fh
    );
}
var Rh, zh;
function Bh() {
    if (zh) return Rh;
    zh = 1;
    function e(e) {
        return e && e.toString ? e.toString() : String(e);
    }
    return ((Rh = e), Rh);
}
var Vh, Hh;
function Uh() {
    return (
        Hh ||
            ((Hh = 1),
            (Vh = {
                global: zm(),
                calledInOrder: Zm(),
                className: eh(),
                deprecated: rh(),
                every: oh(),
                functionName: lh(),
                orderByFirstCall: fh(),
                prototypes: Ah(),
                typeOf: Lh(),
                valueToString: Bh(),
            })),
        Vh
    );
}
var Wh;
function Gh() {
    if (Wh) return Im;
    Wh = 1;
    let e = Uh().global;
    function t(n) {
        let r = 2 ** 31 - 1,
            i = 0xe8d4a51000,
            a = function () {},
            o = function () {
                return [];
            },
            s = {},
            c,
            l = !1;
        (n.setTimeout && ((s.setTimeout = !0), (c = n.setTimeout(a, 0)), (l = typeof c == `object`)),
            (s.clearTimeout = !!n.clearTimeout),
            (s.setInterval = !!n.setInterval),
            (s.clearInterval = !!n.clearInterval),
            (s.hrtime = n.process && typeof n.process.hrtime == `function`),
            (s.hrtimeBigint = s.hrtime && typeof n.process.hrtime.bigint == `function`),
            (s.nextTick = n.process && typeof n.process.nextTick == `function`));
        let u = n.process && n.__vitest_required__?.util.promisify;
        s.performance = n.performance && typeof n.performance.now == `function`;
        let d = n.Performance && (typeof n.Performance).match(/^(function|object)$/),
            f = n.performance && n.performance.constructor && n.performance.constructor.prototype;
        ((s.queueMicrotask = Object.prototype.hasOwnProperty.call(n, `queueMicrotask`)),
            (s.requestAnimationFrame = n.requestAnimationFrame && typeof n.requestAnimationFrame == `function`),
            (s.cancelAnimationFrame = n.cancelAnimationFrame && typeof n.cancelAnimationFrame == `function`),
            (s.requestIdleCallback = n.requestIdleCallback && typeof n.requestIdleCallback == `function`),
            (s.cancelIdleCallback = n.cancelIdleCallback && typeof n.cancelIdleCallback == `function`),
            (s.setImmediate = n.setImmediate && typeof n.setImmediate == `function`),
            (s.clearImmediate = n.clearImmediate && typeof n.clearImmediate == `function`),
            (s.Intl = n.Intl && typeof n.Intl == `object`),
            (s.Temporal =
                n.Temporal !== null &&
                typeof n.Temporal == `object` &&
                n.Temporal.Now !== void 0 &&
                n.Temporal.Instant !== void 0),
            n.clearTimeout && n.clearTimeout(c));
        let p = n.Date,
            m = s.Intl
                ? Object.defineProperties(Object.create(null), Object.getOwnPropertyDescriptors(n.Intl))
                : void 0,
            h = s.Temporal ? n.Temporal : void 0,
            g = i,
            _ = 0;
        if (p === void 0)
            throw Error(
                "The global scope doesn't have a `Date` object (see https://github.com/sinonjs/sinon/issues/1852#issuecomment-419622780)",
            );
        s.Date = !0;
        class v {
            constructor(e, t, n, r) {
                ((this.name = e), (this.entryType = t), (this.startTime = n), (this.duration = r));
            }
            toJSON() {
                return JSON.stringify({ ...this });
            }
        }
        function y(e) {
            return Number.isFinite ? Number.isFinite(e) : isFinite(e);
        }
        function b(e, t) {
            e.loopLimit && t === e.loopLimit - 1 && (e.isNearInfiniteLimit = !0);
        }
        function x(e) {
            e && (e.isNearInfiniteLimit = !1);
        }
        function S(e) {
            if (!e) return 0;
            let t = e.split(`:`),
                n = t.length,
                r = n,
                i = 0,
                a;
            if (n > 3 || !/^(\d\d:){0,2}\d\d?$/.test(e))
                throw Error(`tick only understands numbers, 'm:s' and 'h:m:s'. Each part must be two digits`);
            for (; r--;) {
                if (((a = parseInt(t[r], 10)), a >= 60)) throw Error(`Invalid time ${e}`);
                i += a * 60 ** (n - r - 1);
            }
            return i * 1e3;
        }
        function C(e) {
            let t = 1e6,
                n = (e * 1e6) % t,
                r = n < 0 ? n + t : n;
            return Math.floor(r);
        }
        function w(e) {
            if (!e) return 0;
            if (typeof e == `number`) return e;
            if (typeof e.getTime == `function`) return e.getTime();
            if (typeof e.epochMilliseconds == `number`) return e.epochMilliseconds;
            throw TypeError(`now should be milliseconds since UNIX epoch`);
        }
        function T(e, t, n) {
            return n && n.callAt >= e && n.callAt <= t;
        }
        function ee(e, t) {
            let n = Error(`Aborting after running ${e.loopLimit} timers, assuming an infinite loop!`);
            if (!t.error) return n;
            let r = /target\.*[<|(|[].*?[>|\]|)]\s*/,
                i = new RegExp(String(Object.keys(e).join(`|`)));
            l && (i = RegExp(`\\s+at (Object\\.)?(?:${Object.keys(e).join(`|`)})\\s+`));
            let a = -1;
            t.error.stack
                .split(`
`)
                .some(function (e, t) {
                    return e.match(r) ? ((a = t), !0) : e.match(i) ? ((a = t), !1) : a >= 0;
                });
            let o = `${n}\n${t.type || `Microtask`} - ${t.func.name || `anonymous`}\n${t.error.stack
                .split(`
`)
                .slice(a + 1).join(`
`)}`;
            try {
                Object.defineProperty(n, 'stack', { value: o });
            } catch {}
            return n;
        }
        function te() {
            class e extends p {
                static clock;
                constructor(...t) {
                    (t.length === 0 ? super(e.clock.now) : super(...t),
                        Object.defineProperty(this, 'constructor', { value: p, enumerable: !1 }));
                }
                static [Symbol.hasInstance](e) {
                    return e instanceof p;
                }
            }
            ((e.isFake = !0),
                p.now &&
                    (e.now = function () {
                        return e.clock.now;
                    }));
            let t = p;
            return (
                t.toSource &&
                    (e.toSource = function () {
                        return t.toSource();
                    }),
                (e.toString = function () {
                    return t.toString();
                }),
                new Proxy(e, {
                    apply() {
                        if (this instanceof e)
                            throw TypeError(
                                'A Proxy should only capture `new` calls with the `construct` handler. This is not supposed to be possible, so check the logic.',
                            );
                        return new p(e.clock.now).toString();
                    },
                })
            );
        }
        function ne(e) {
            let t = { clock: e };
            return (
                Object.getOwnPropertyNames(m).forEach((e) => (t[e] = m[e])),
                (t.DateTimeFormat = function (...e) {
                    let n = new m.DateTimeFormat(...e),
                        r = {};
                    return (
                        [`formatRange`, `formatRangeToParts`, `resolvedOptions`].forEach((e) => {
                            r[e] = n[e].bind(n);
                        }),
                        [`format`, `formatToParts`].forEach((e) => {
                            r[e] = function (r) {
                                return n[e](r || t.clock.now);
                            };
                        }),
                        r
                    );
                }),
                (t.DateTimeFormat.prototype = Object.create(m.DateTimeFormat.prototype)),
                (t.DateTimeFormat.supportedLocalesOf = m.DateTimeFormat.supportedLocalesOf),
                t
            );
        }
        function E(e, t) {
            let n = {
                    instant() {
                        return h.Instant.fromEpochNanoseconds(BigInt(e.now) * 1000000n + BigInt(t()));
                    },
                    timeZoneId() {
                        return h.Now.timeZoneId();
                    },
                    zonedDateTimeISO(e) {
                        let t = e ?? h.Now.timeZoneId();
                        return n.instant().toZonedDateTimeISO(t);
                    },
                    plainDateTimeISO(e) {
                        return n.zonedDateTimeISO(e).toPlainDateTime();
                    },
                    plainDateISO(e) {
                        return n.zonedDateTimeISO(e).toPlainDate();
                    },
                    plainTimeISO(e) {
                        return n.zonedDateTimeISO(e).toPlainTime();
                    },
                },
                r = Object.create(Object.getPrototypeOf(h));
            return (
                [...Object.getOwnPropertyNames(h), ...Object.getOwnPropertySymbols(h)].forEach((e) => {
                    Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(h, e));
                }),
                Object.defineProperty(r, 'Now', { value: n, writable: !0, enumerable: !1, configurable: !0 }),
                r
            );
        }
        function D(e, t) {
            ((e.jobs ||= []), e.jobs.push(t));
        }
        function O(e) {
            if (!e.jobs) return;
            let t = e.isNearInfiniteLimit;
            for (let t = 0; t < e.jobs.length; t++) {
                let n = e.jobs[t];
                if ((n.func.apply(null, n.args), b(e, t), e.loopLimit && t > e.loopLimit)) throw ee(e, n);
            }
            (t || x(e), (e.jobs = []));
        }
        class re {
            constructor() {
                this.timers = [];
            }
            peek() {
                return this.timers[0];
            }
            push(e) {
                (this.timers.push(e), this.bubbleUp(this.timers.length - 1));
            }
            pop() {
                if (this.timers.length === 0) return;
                let e = this.timers[0],
                    t = this.timers.pop();
                return (
                    this.timers.length > 0 && ((this.timers[0] = t), (t.heapIndex = 0), this.bubbleDown(0)),
                    delete e.heapIndex,
                    e
                );
            }
            remove(e) {
                let t = e.heapIndex;
                if (t === void 0 || this.timers[t] !== e) return !1;
                let n = this.timers.pop();
                return (
                    e !== n &&
                        ((this.timers[t] = n), (n.heapIndex = t), N(n, e) < 0 ? this.bubbleUp(t) : this.bubbleDown(t)),
                    delete e.heapIndex,
                    !0
                );
            }
            bubbleUp(e) {
                let t = this.timers[e],
                    n = e;
                for (; n > 0;) {
                    let e = Math.floor((n - 1) / 2),
                        r = this.timers[e];
                    if (N(t, r) < 0) ((this.timers[n] = r), (r.heapIndex = n), (n = e));
                    else break;
                }
                ((this.timers[n] = t), (t.heapIndex = n));
            }
            bubbleDown(e) {
                let t = this.timers[e],
                    n = e,
                    r = Math.floor(this.timers.length / 2);
                for (; n < r;) {
                    let e = n * 2 + 1,
                        r = e + 1,
                        i = e,
                        a = this.timers[e];
                    if (
                        (r < this.timers.length && N(this.timers[r], a) < 0 && ((i = r), (a = this.timers[r])),
                        N(a, t) < 0)
                    )
                        ((this.timers[n] = a), (a.heapIndex = n), (n = i));
                    else break;
                }
                ((this.timers[n] = t), (t.heapIndex = n));
            }
        }
        function k(e) {
            e.timers || ((e.timers = new Map()), (e.timerHeap = new re()));
        }
        function ie(e, t) {
            return e.timers ? e.timers.has(t) : !1;
        }
        function ae(e, t) {
            return e.timers ? e.timers.get(t) : void 0;
        }
        function A(e, t) {
            (k(e), e.timers.set(t.id, t));
        }
        function j(e, t) {
            return e.timers ? e.timers.delete(t) : !1;
        }
        function M(e, t) {
            if (e.timers) for (let n of e.timers.values()) t(n);
        }
        function oe(e) {
            ((e.timerHeap = new re()),
                M(e, (t) => {
                    e.timerHeap.push(t);
                }));
        }
        function se(e, t) {
            if (t.func === void 0) throw Error(`Callback must be provided to timer calls`);
            if (typeof t.func != `function`)
                throw TypeError(
                    `[ERR_INVALID_CALLBACK]: Callback must be a function. Received ${t.func} of type ${typeof t.func}`,
                );
            for (
                e.isNearInfiniteLimit && (t.error = Error()),
                    t.type = t.immediate ? `Immediate` : `Timeout`,
                    Object.prototype.hasOwnProperty.call(t, `delay`) &&
                        (typeof t.delay != `number` && (t.delay = parseInt(t.delay, 10)),
                        y(t.delay) || (t.delay = 0),
                        (t.delay = t.delay > r ? 1 : t.delay),
                        (t.delay = Math.max(0, t.delay))),
                    Object.prototype.hasOwnProperty.call(t, `interval`) &&
                        ((t.type = `Interval`), (t.interval = t.interval > r ? 1 : t.interval)),
                    Object.prototype.hasOwnProperty.call(t, `animation`) &&
                        ((t.type = `AnimationFrame`), (t.animation = !0)),
                    Object.prototype.hasOwnProperty.call(t, `requestIdleCallback`) &&
                        (t.delay || (t.type = `IdleCallback`), (t.requestIdleCallback = !0)),
                    k(e);
                ie(e, g);
            )
                (g++, g >= 2 ** 53 - 1 && (g = i));
            return (
                (t.id = g++),
                g >= 2 ** 53 - 1 && (g = i),
                (t.order = _++),
                (t.createdAt = e.now),
                (t.callAt = e.now + (parseInt(String(t.delay)) || +!!e.duringTick)),
                A(e, t),
                e.timerHeap.push(t),
                l
                    ? {
                          refed: !0,
                          ref: function () {
                              return ((this.refed = !0), this);
                          },
                          unref: function () {
                              return ((this.refed = !1), this);
                          },
                          hasRef: function () {
                              return this.refed;
                          },
                          refresh: function () {
                              return (
                                  (t.callAt = e.now + (parseInt(String(t.delay)) || +!!e.duringTick)),
                                  e.timerHeap.remove(t),
                                  (t.order = _++),
                                  A(e, t),
                                  e.timerHeap.push(t),
                                  this
                              );
                          },
                          [Symbol.toPrimitive]: function () {
                              return t.id;
                          },
                      }
                    : t.id
            );
        }
        function N(e, t) {
            return e.type === `IdleCallback` && t.type !== `IdleCallback`
                ? 1
                : (e.type !== `IdleCallback` && t.type === `IdleCallback`) || e.callAt < t.callAt
                  ? -1
                  : e.callAt > t.callAt
                    ? 1
                    : e.immediate && !t.immediate
                      ? -1
                      : !e.immediate && t.immediate
                        ? 1
                        : e.order < t.order
                          ? -1
                          : e.order > t.order
                            ? 1
                            : e.createdAt < t.createdAt
                              ? -1
                              : e.createdAt > t.createdAt
                                ? 1
                                : e.id < t.id
                                  ? -1
                                  : +(e.id > t.id);
        }
        function P(e, t, n) {
            if (!e.timerHeap) return null;
            let r = e.timerHeap.timers;
            if (r.length === 1 && r[0].requestIdleCallback) return r[0];
            let i = e.timerHeap.peek();
            if (i && T(t, n, i)) return i;
            let a = null;
            for (let e = 0; e < r.length; e++) T(t, n, r[e]) && (!a || N(a, r[e]) === 1) && (a = r[e]);
            return a;
        }
        function F(e) {
            return (e.timerHeap && e.timerHeap.peek()) || null;
        }
        function ce(e) {
            if (!e.timerHeap) return null;
            let t = e.timerHeap.timers,
                n = null;
            for (let e = 0; e < t.length; e++) (n && N(n, t[e]) !== -1) || (n = t[e]);
            return n;
        }
        function le(e, t) {
            (typeof t.interval == `number`
                ? (e.timerHeap.remove(t),
                  (t.callAt += t.interval),
                  (t.order = _++),
                  e.isNearInfiniteLimit && (t.error = Error()),
                  e.timerHeap.push(t))
                : (j(e, t.id), e.timerHeap.remove(t)),
                typeof t.func == `function` && t.func.apply(null, t.args));
        }
        function I(e) {
            return e === `IdleCallback` || e === `AnimationFrame` ? `cancel${e}` : `clear${e}`;
        }
        function ue(e) {
            return e === `IdleCallback` || e === `AnimationFrame` ? `request${e}` : `set${e}`;
        }
        function de() {
            let e = 0;
            return function (t) {
                !e++ && console.warn(t);
            };
        }
        let fe = de();
        function pe(e, t, n) {
            if (!t) return;
            let r = Number(t);
            if (Number.isNaN(r) || r < i) {
                let r = I(n);
                if (e.shouldClearNativeTimers === !0) {
                    let n = e[`_${r}`];
                    return typeof n == `function` ? n(t) : void 0;
                }
                let i = Error()
                    .stack.split(`
`)
                    .slice(1).join(`
`);
                fe(`FakeTimers: ${r} was invoked to clear a native timer instead of one created by this library.
To automatically clean-up native timers, use \`shouldClearNativeTimers\`.\n${i}`);
            }
            if (ie(e, r)) {
                let t = ae(e, r);
                if (
                    t.type === n ||
                    (t.type === `Timeout` && n === `Interval`) ||
                    (t.type === `Interval` && n === `Timeout`)
                )
                    (j(e, r), e.timerHeap.remove(t));
                else {
                    let e = I(n),
                        r = ue(t.type);
                    throw Error(`Cannot clear timer: timer created with ${r}() but cleared with ${e}()`);
                }
            }
        }
        function me(e, t, n) {
            if (((n[t].hasOwnProperty = Object.prototype.hasOwnProperty.call(e, t)), (n[`_${t}`] = e[t]), t === `Date`))
                e[t] = n[t];
            else if (t === `Intl`) e[t] = n[t];
            else if (t === `Temporal`) e[t] = n[t];
            else if (t === `performance`) {
                let r = Object.getOwnPropertyDescriptor(e, t);
                if (r && r.get && !r.set) {
                    Object.defineProperty(n, `_${t}`, r);
                    let i = Object.getOwnPropertyDescriptor(n, t);
                    Object.defineProperty(e, t, i);
                } else e[t] = n[t];
            } else
                ((e[t] = function () {
                    return n[t].apply(n, arguments);
                }),
                    Object.defineProperties(e[t], Object.getOwnPropertyDescriptors(n[t])));
            e[t].clock = n;
        }
        function he(e, t) {
            e.tick(t);
        }
        let ge = {
            setTimeout: n.setTimeout,
            clearTimeout: n.clearTimeout,
            setInterval: n.setInterval,
            clearInterval: n.clearInterval,
            Date: n.Date,
        };
        (s.setImmediate && (ge.setImmediate = n.setImmediate),
            s.clearImmediate && (ge.clearImmediate = n.clearImmediate),
            s.hrtime && (ge.hrtime = n.process.hrtime),
            s.nextTick && (ge.nextTick = n.process.nextTick),
            s.performance && (ge.performance = n.performance),
            s.requestAnimationFrame && (ge.requestAnimationFrame = n.requestAnimationFrame),
            s.queueMicrotask && (ge.queueMicrotask = n.queueMicrotask),
            s.cancelAnimationFrame && (ge.cancelAnimationFrame = n.cancelAnimationFrame),
            s.requestIdleCallback && (ge.requestIdleCallback = n.requestIdleCallback),
            s.cancelIdleCallback && (ge.cancelIdleCallback = n.cancelIdleCallback),
            s.Intl && (ge.Intl = m),
            s.Temporal && (ge.Temporal = h));
        let L = n.setImmediate || n.setTimeout,
            _e = n.clearInterval,
            ve = n.setInterval;
        function ye(e, t) {
            e = Math.floor(w(e));
            let r = e;
            t ||= 1e3;
            let i = 0,
                a = !1,
                o = [0, 0],
                c = {
                    now: e,
                    Date: te(),
                    loopLimit: t,
                    isNearInfiniteLimit: !1,
                    tickMode: { mode: `manual`, counter: 0, delta: void 0 },
                };
            c.Date.clock = c;
            function l() {
                return 16 - ((c.now - r) % 16);
            }
            function d(e) {
                let t = c.now - o[0] - r,
                    n = Math.floor(t / 1e3),
                    a = (t - n * 1e3) * 1e6 + i - o[1];
                if (Array.isArray(e)) {
                    if (e[1] > 1e9) throw TypeError(`Number of nanoseconds can't exceed a billion`);
                    let t = e[0],
                        r = a - e[1],
                        i = n - t;
                    return (r < 0 && ((r += 1e9), --i), [i, r]);
                }
                return [n, a];
            }
            function f() {
                let e = d();
                return e[0] * 1e3 + e[1] / 1e6;
            }
            (s.hrtimeBigint &&
                (d.bigint = function () {
                    let e = d();
                    return BigInt(e[0]) * BigInt(1e9) + BigInt(e[1]);
                }),
                s.Intl && ((c.Intl = ne(c)), (c.Intl.clock = c)),
                s.Temporal && (c.Temporal = E(c, () => i)),
                (c.setTickMode = function (e) {
                    let { mode: t, delta: n } = e,
                        { mode: r, delta: i } = c.tickMode;
                    (t !== r || n !== i) &&
                        (r === `interval` && _e(c.attachedInterval),
                        (c.tickMode = { counter: c.tickMode.counter + 1, mode: t, delta: n }),
                        t === `nextAsync` ? p() : t === `interval` && be(c, n || 20));
                }));
            async function p() {
                async function e() {
                    let e = new MessageChannel();
                    (await new Promise((t) => {
                        ((e.port1.onmessage = () => {
                            (t(void 0), e.port1.close());
                        }),
                            e.port2.postMessage(void 0));
                    }),
                        e.port1.close(),
                        e.port2.close(),
                        await new Promise((e) => {
                            L(e);
                        }));
                }
                let { counter: t } = c.tickMode;
                for (; c.tickMode.counter === t;) {
                    if ((await e(), c.tickMode.counter !== t)) return;
                    c.next();
                }
            }
            function m(e) {
                return c.tickMode.mode === `nextAsync`
                    ? (c.setTickMode({ mode: `manual` }),
                      e.finally(() => {
                          a || c.setTickMode({ mode: `nextAsync` });
                      }))
                    : e;
            }
            function g() {
                let e = 0;
                return (c.countTimers() > 0 && (e = 50), e);
            }
            ((c.requestIdleCallback = function (e, { timeout: t } = {}) {
                let n = se(c, {
                    func: e,
                    args: [{ didTimeout: !0, timeRemaining: g }],
                    delay: t,
                    requestIdleCallback: !0,
                });
                return Number(n);
            }),
                (c.cancelIdleCallback = function (e) {
                    return pe(c, e, `IdleCallback`);
                }),
                (c.setTimeout = function (e, t) {
                    return se(c, { func: e, args: Array.prototype.slice.call(arguments, 2), delay: t });
                }),
                n.Promise !== void 0 &&
                    u &&
                    (c.setTimeout[u.custom] = function (e, t) {
                        return new n.Promise(function (n) {
                            se(c, { func: n, args: [t], delay: e });
                        });
                    }),
                (c.clearTimeout = function (e) {
                    return pe(c, e, `Timeout`);
                }),
                (c.nextTick = function (e) {
                    return D(c, {
                        func: e,
                        args: Array.prototype.slice.call(arguments, 1),
                        error: c.isNearInfiniteLimit ? Error() : null,
                    });
                }),
                (c.queueMicrotask = function (e) {
                    return c.nextTick(e);
                }),
                (c.setInterval = function (e, t) {
                    return (
                        (t = parseInt(String(t), 10)),
                        se(c, { func: e, args: Array.prototype.slice.call(arguments, 2), delay: t, interval: t })
                    );
                }),
                (c.clearInterval = function (e) {
                    return pe(c, e, `Interval`);
                }),
                s.setImmediate &&
                    ((c.setImmediate = function (e) {
                        return se(c, { func: e, args: Array.prototype.slice.call(arguments, 1), immediate: !0 });
                    }),
                    n.Promise !== void 0 &&
                        u &&
                        (c.setImmediate[u.custom] = function (e) {
                            return new n.Promise(function (t) {
                                se(c, { func: t, args: [e], immediate: !0 });
                            });
                        }),
                    (c.clearImmediate = function (e) {
                        return pe(c, e, `Immediate`);
                    })),
                (c.countTimers = function () {
                    return (c.timerHeap ? c.timerHeap.timers.length : 0) + (c.jobs || []).length;
                }),
                (c.requestAnimationFrame = function (e) {
                    let t = se(c, {
                        func: e,
                        delay: l(),
                        get args() {
                            return [f()];
                        },
                        animation: !0,
                    });
                    return Number(t);
                }),
                (c.cancelAnimationFrame = function (e) {
                    return pe(c, e, `AnimationFrame`);
                }),
                (c.runMicrotasks = function () {
                    O(c);
                }));
            function _(e) {
                let t = h.Instant.fromEpochMilliseconds(c.now).toZonedDateTimeISO(h.Now.timeZoneId());
                return e.total({ unit: `millisecond`, relativeTo: t });
            }
            function v(e) {
                return typeof e == `number`
                    ? e
                    : s.Temporal && typeof e == `object` && e && typeof e.total == `function`
                      ? _(e)
                      : S(e);
            }
            function y(e) {
                let t = v(e),
                    n = Math.floor(t),
                    r = C(t),
                    a = i + r,
                    o = c.now + n;
                if (t < 0) throw TypeError(`Negative ticks are not supported`);
                return (
                    a >= 1e6 && ((o += 1), (a -= 1e6)),
                    {
                        msFloat: t,
                        ms: n,
                        nanosTotal: a,
                        tickFrom: c.now,
                        tickTo: o,
                        previous: c.now,
                        timer: null,
                        firstException: null,
                        oldNow: null,
                    }
                );
            }
            function T(e, t, n) {
                if (t !== c.now) {
                    let r = c.now - t;
                    ((e.tickFrom += r), (e.tickTo += r), n && n.includePrevious && (e.previous += r));
                }
            }
            function k(e) {
                ((e.oldNow = c.now), O(c), T(e, e.oldNow));
            }
            function ae(e) {
                ((e.oldNow = c.now), O(c), T(e, e.oldNow));
            }
            function A(e) {
                ((e.timer = P(c, e.previous, e.tickTo)), (e.previous = e.tickFrom));
            }
            function j(e, t, n, r) {
                for (e.timer = P(c, e.tickFrom, e.tickTo); e.timer && e.tickFrom <= e.tickTo;) {
                    if (ie(c, e.timer.id)) {
                        ((e.tickFrom = e.timer.callAt), (c.now = e.timer.callAt), (e.oldNow = c.now));
                        try {
                            (O(c), le(c, e.timer));
                        } catch (t) {
                            e.firstException = e.firstException || t;
                        }
                        if (t) return (L(n), !0);
                        r();
                    }
                    A(e);
                }
                return !1;
            }
            function N(e, t, n) {
                if (((e.timer = P(c, e.tickFrom, e.tickTo)), e.timer))
                    try {
                        c.tick(e.tickTo - c.now);
                    } catch (t) {
                        e.firstException = e.firstException || t;
                    }
                else ((c.now = e.tickTo), (i = e.nanosTotal));
                if (e.firstException) throw e.firstException;
                if (t) n(c.now);
                else return c.now;
            }
            function I(e, t, n, r) {
                let a = y(e);
                ((i = a.nanosTotal), (c.duringTick = !0), k(a));
                let o = function () {
                        T(a, a.oldNow, { includePrevious: !0 });
                    },
                    s =
                        t &&
                        function () {
                            try {
                                (o(), A(a), l());
                            } catch (e) {
                                r(e);
                            }
                        };
                function l() {
                    if (!j(a, t, s, o)) return (ae(a), (c.duringTick = !1), N(a, t, n));
                }
                return l();
            }
            ((c.tick = function (e) {
                return I(e, !1);
            }),
                (c.next = function () {
                    O(c);
                    let e = F(c);
                    if (!e) return c.now;
                    c.duringTick = !0;
                    try {
                        return ((c.now = e.callAt), le(c, e), O(c), c.now);
                    } finally {
                        c.duringTick = !1;
                    }
                }));
            function ue(e) {
                return m(
                    new n.Promise(function (t, n) {
                        L(function () {
                            try {
                                e(t, n);
                            } catch (e) {
                                n(e);
                            }
                        });
                    }),
                );
            }
            return (
                (c.runAll = function () {
                    O(c);
                    for (let e = 0; e < c.loopLimit; e++) {
                        if (!c.timers || c.timerHeap.timers.length === 0) return (x(c), c.now);
                        (b(c, e), c.next());
                    }
                    let e = F(c);
                    throw ee(c, e);
                }),
                (c.runToFrame = function () {
                    return c.tick(l());
                }),
                (c.runToLast = function () {
                    let e = ce(c);
                    return e ? c.tick(e.callAt - c.now) : (O(c), c.now);
                }),
                n.Promise !== void 0 &&
                    ((c.tickAsync = function (e) {
                        return ue(function (t, n) {
                            I(e, !0, t, n);
                        });
                    }),
                    (c.nextAsync = function () {
                        return ue(function (e, t) {
                            let n = F(c);
                            if (!n) {
                                e(c.now);
                                return;
                            }
                            let r;
                            ((c.duringTick = !0), (c.now = n.callAt));
                            try {
                                le(c, n);
                            } catch (e) {
                                r = e;
                            }
                            ((c.duringTick = !1),
                                L(function () {
                                    r ? t(r) : e(c.now);
                                }));
                        });
                    }),
                    (c.runAllAsync = function () {
                        let e = 0;
                        function t(n, r) {
                            try {
                                O(c);
                                let i;
                                if (e < c.loopLimit) {
                                    if (!c.timerHeap || ((i = c.timerHeap.timers.length), i === 0)) {
                                        (x(c), n(c.now));
                                        return;
                                    }
                                    (b(c, e),
                                        c.next(),
                                        e++,
                                        L(function () {
                                            t(n, r);
                                        }));
                                    return;
                                }
                                let a = F(c);
                                r(ee(c, a));
                            } catch (e) {
                                r(e);
                            }
                        }
                        return ue(function (e, n) {
                            t(e, n);
                        });
                    }),
                    (c.runToLastAsync = function () {
                        return ue(function (e) {
                            let t = ce(c);
                            t ? e(c.tickAsync(t.callAt - c.now)) : (O(c), e(c.now));
                        });
                    })),
                (c.reset = function () {
                    ((i = 0), (c.timers = new Map()), (c.timerHeap = new re()), (c.jobs = []), (c.now = e));
                }),
                (c.setSystemTime = function (e) {
                    let t = w(e),
                        n = t - c.now;
                    ((o[0] += n),
                        (o[1] += i),
                        (c.now = t),
                        (i = 0),
                        M(c, (e) => {
                            ((e.createdAt += n), (e.callAt += n));
                        }));
                }),
                (c.jump = function (e) {
                    let t = v(e),
                        n = Math.floor(t);
                    return (
                        M(c, (e) => {
                            c.now + n > e.callAt && (e.callAt = c.now + n);
                        }),
                        oe(c),
                        c.tick(n),
                        c.now
                    );
                }),
                s.performance && ((c.performance = Object.create(null)), (c.performance.now = f)),
                s.hrtime && (c.hrtime = d),
                (c.uninstall = function () {
                    ((a = !0), c.setTickMode({ mode: `manual` }));
                    let { timersModule: e, timersPromisesModule: t } = c;
                    if (c.methods) {
                        let r, i, a;
                        for (i = 0, a = c.methods.length; i < a; i++) {
                            if (((r = c.methods[i]), r === `hrtime` && n.process)) n.process.hrtime = c._hrtime;
                            else if (r === `nextTick` && n.process) n.process.nextTick = c._nextTick;
                            else if (r === `performance`) {
                                let e = Object.getOwnPropertyDescriptor(c, `_${r}`);
                                e && e.get && !e.set
                                    ? Object.defineProperty(n, r, e)
                                    : e.configurable && (n[r] = c[`_${r}`]);
                            } else if (c[r] && c[r].hasOwnProperty) n[r] = c[`_${r}`];
                            else
                                try {
                                    delete n[r];
                                } catch {}
                            if (c.timersModuleMethods !== void 0)
                                for (let t = 0; t < c.timersModuleMethods.length; t++) {
                                    let n = c.timersModuleMethods[t];
                                    e[n.methodName] = n.original;
                                }
                            if (c.timersPromisesModuleMethods !== void 0)
                                for (let e = 0; e < c.timersPromisesModuleMethods.length; e++) {
                                    let n = c.timersPromisesModuleMethods[e];
                                    t[n.methodName] = n.original;
                                }
                        }
                        c.methods = [];
                    }
                    if (c.abortListenerMap)
                        for (let [e, t] of c.abortListenerMap.entries())
                            (t.removeEventListener(`abort`, e), c.abortListenerMap.delete(e));
                    return c.timerHeap ? c.timerHeap.timers.slice() : [];
                }),
                c
            );
        }
        function be(e, t) {
            let n = he.bind(null, e, t);
            e.attachedInterval = ve(n, t);
        }
        function xe(t) {
            if (arguments.length > 1 || t instanceof Date || Array.isArray(t) || typeof t == `number`)
                throw TypeError(`FakeTimers.install called with ${String(t)} install requires an object parameter`);
            if (n.Date.isFake === !0) throw TypeError(`Can't install fake timers twice on the same global object.`);
            ((t = t === void 0 ? {} : t),
                (t.shouldAdvanceTime = t.shouldAdvanceTime || !1),
                (t.advanceTimeDelta = t.advanceTimeDelta || 20),
                (t.shouldClearNativeTimers = t.shouldClearNativeTimers || !1));
            let r = Object.prototype.hasOwnProperty.call(t, `toFake`),
                i = Object.prototype.hasOwnProperty.call(t, `toNotFake`);
            if (r && i) throw TypeError(`config.toFake and config.toNotFake cannot be used together`);
            if (t.target) throw TypeError('config.target is no longer supported. Use `withGlobal(target)` instead.');
            function c(e) {
                if (!t.ignoreMissingTimers)
                    throw ReferenceError(`non-existent timers and/or objects cannot be faked: '${e}'`);
            }
            let l,
                u,
                p = ye(t.now, t.loopLimit);
            p.shouldClearNativeTimers = t.shouldClearNativeTimers;
            let m = t.fakeNodeBuiltins && n.__vitest_required__,
                h = m?.timers,
                g = m?.timersPromises,
                _ = m?.syncBuiltinESMExports;
            if (((p.timersModule = h), (p.timersPromisesModule = g), (p.abortListenerMap = new Map()), r))
                ((p.methods = t.toFake || []), p.methods.length === 0 && (p.methods = Object.keys(ge)));
            else if (i) {
                let e = t.toNotFake || [];
                p.methods = Object.keys(ge).filter((t) => !e.includes(t));
            } else p.methods = Object.keys(ge);
            if (
                (t.shouldAdvanceTime === !0 && p.setTickMode({ mode: `interval`, delta: t.advanceTimeDelta }),
                p.methods.includes(`performance`))
            ) {
                let e = (() => {
                    if (f) return n.performance.constructor.prototype;
                    if (d) return n.Performance.prototype;
                })();
                e
                    ? (Object.getOwnPropertyNames(e).forEach(function (e) {
                          e !== `now` && (p.performance[e] = e.indexOf(`getEntries`) === 0 ? o : a);
                      }),
                      (p.performance.mark = (e) => new v(e, `mark`, 0, 0)),
                      (p.performance.measure = (e) => new v(e, `measure`, 0, 100)),
                      (p.performance.timeOrigin = w(t.now)))
                    : (t.toFake || []).includes(`performance`) && c(`performance`);
            }
            for (
                n === e && h && (p.timersModuleMethods = []),
                    n === e && g && (p.timersPromisesModuleMethods = []),
                    l = 0,
                    u = p.methods.length;
                l < u;
                l++
            ) {
                let e = p.methods[l];
                if (!s[e]) c(e);
                else {
                    if (
                        (e === `hrtime`
                            ? n.process && typeof n.process.hrtime == `function` && me(n.process, e, p)
                            : e === `nextTick`
                              ? n.process && typeof n.process.nextTick == `function` && me(n.process, e, p)
                              : me(n, e, p),
                        p.timersModuleMethods !== void 0 && h[e])
                    ) {
                        let t = h[e];
                        (p.timersModuleMethods.push({ methodName: e, original: t }), (h[e] = n[e]));
                    }
                    p.timersPromisesModuleMethods !== void 0 &&
                        (e === `setTimeout`
                            ? (p.timersPromisesModuleMethods.push({ methodName: `setTimeout`, original: g.setTimeout }),
                              (g.setTimeout = (e, t, n = {}) =>
                                  new Promise((r, i) => {
                                      let a = () => {
                                              (n.signal.removeEventListener(`abort`, a),
                                                  p.abortListenerMap.delete(a),
                                                  p.clearTimeout(o),
                                                  i(n.signal.reason));
                                          },
                                          o = p.setTimeout(() => {
                                              (n.signal &&
                                                  (n.signal.removeEventListener(`abort`, a),
                                                  p.abortListenerMap.delete(a)),
                                                  r(t));
                                          }, e);
                                      n.signal &&
                                          (n.signal.aborted
                                              ? a()
                                              : (n.signal.addEventListener(`abort`, a),
                                                p.abortListenerMap.set(a, n.signal)));
                                  })))
                            : e === `setImmediate`
                              ? (p.timersPromisesModuleMethods.push({
                                    methodName: `setImmediate`,
                                    original: g.setImmediate,
                                }),
                                (g.setImmediate = (e, t = {}) =>
                                    new Promise((n, r) => {
                                        let i = () => {
                                                (t.signal.removeEventListener(`abort`, i),
                                                    p.abortListenerMap.delete(i),
                                                    p.clearImmediate(a),
                                                    r(t.signal.reason));
                                            },
                                            a = p.setImmediate(() => {
                                                (t.signal &&
                                                    (t.signal.removeEventListener(`abort`, i),
                                                    p.abortListenerMap.delete(i)),
                                                    n(e));
                                            });
                                        t.signal &&
                                            (t.signal.aborted
                                                ? i()
                                                : (t.signal.addEventListener(`abort`, i),
                                                  p.abortListenerMap.set(i, t.signal)));
                                    })))
                              : e === `setInterval` &&
                                (p.timersPromisesModuleMethods.push({
                                    methodName: `setInterval`,
                                    original: g.setInterval,
                                }),
                                (g.setInterval = (e, t, n = {}) => ({
                                    [Symbol.asyncIterator]: () => {
                                        let r = () => {
                                                let e,
                                                    t,
                                                    n = new Promise((n, r) => {
                                                        ((e = n), (t = r));
                                                    });
                                                return ((n.resolve = e), (n.reject = t), n);
                                            },
                                            i = !1,
                                            a = !1,
                                            o,
                                            s = 0,
                                            c = [],
                                            l = p.setInterval(() => {
                                                c.length > 0 ? c.shift().resolve() : s++;
                                            }, e),
                                            u = () => {
                                                (n.signal.removeEventListener(`abort`, u),
                                                    p.abortListenerMap.delete(u),
                                                    p.clearInterval(l),
                                                    (i = !0));
                                                for (let e of c) e.resolve();
                                            };
                                        return (
                                            n.signal &&
                                                (n.signal.aborted
                                                    ? (i = !0)
                                                    : (n.signal.addEventListener(`abort`, u),
                                                      p.abortListenerMap.set(u, n.signal))),
                                            {
                                                next: async () => {
                                                    if (n.signal?.aborted && !a) throw ((a = !0), n.signal.reason);
                                                    if (i) return { done: !0, value: void 0 };
                                                    if (s > 0) return (s--, { done: !1, value: t });
                                                    let e = r();
                                                    if (
                                                        (c.push(e),
                                                        await e,
                                                        o && c.length === 0 && o.resolve(),
                                                        n.signal?.aborted && !a)
                                                    )
                                                        throw ((a = !0), n.signal.reason);
                                                    return i ? { done: !0, value: void 0 } : { done: !1, value: t };
                                                },
                                                return: async () => (
                                                    i ||
                                                        (c.length > 0 && ((o = r()), await o),
                                                        p.clearInterval(l),
                                                        (i = !0),
                                                        n.signal &&
                                                            (n.signal.removeEventListener(`abort`, u),
                                                            p.abortListenerMap.delete(u))),
                                                    { done: !0, value: void 0 }
                                                ),
                                            }
                                        );
                                    },
                                }))));
                }
            }
            if (_ && (p.timersModuleMethods?.length || p.timersPromisesModuleMethods?.length)) {
                let e = p.uninstall;
                ((p.uninstall = () => {
                    let t = e();
                    return (_(), t);
                }),
                    _());
            }
            return p;
        }
        return { timers: ge, createClock: ye, install: xe, withGlobal: t };
    }
    let n = t(e);
    return (
        (Im.timers = n.timers), (Im.createClock = n.createClock), (Im.install = n.install), (Im.withGlobal = t), Im
    );
}
var Kh = Gh(),
    qh = globalThis.Date,
    Jh = class {
        _global;
        _clock;
        _fakingTime;
        _fakingDate;
        _fakeTimers;
        _userConfig;
        _now = qh.now;
        constructor({ global: e, config: t }) {
            ((this._userConfig = t),
                (this._fakingDate = null),
                (this._fakingTime = !1),
                (this._fakeTimers = Kh.withGlobal(e)),
                (this._global = e));
        }
        clearAllTimers() {
            this._fakingTime && this._clock.reset();
        }
        dispose() {
            this.useRealTimers();
        }
        runAllTimers() {
            this._checkFakeTimers() && this._clock.runAll();
        }
        async runAllTimersAsync() {
            this._checkFakeTimers() && (await this._clock.runAllAsync());
        }
        runOnlyPendingTimers() {
            this._checkFakeTimers() && this._clock.runToLast();
        }
        async runOnlyPendingTimersAsync() {
            this._checkFakeTimers() && (await this._clock.runToLastAsync());
        }
        advanceTimersToNextTimer(e = 1) {
            if (this._checkFakeTimers())
                for (
                    let t = e;
                    t > 0 && (this._clock.next(), this._clock.tick(0), this._clock.countTimers() !== 0);
                    t--
                );
        }
        async advanceTimersToNextTimerAsync(e = 1) {
            if (this._checkFakeTimers())
                for (
                    let t = e;
                    t > 0 && (await this._clock.nextAsync(), this._clock.tick(0), this._clock.countTimers() !== 0);
                    t--
                );
        }
        advanceTimersByTime(e) {
            this._checkFakeTimers() && this._clock.tick(e);
        }
        async advanceTimersByTimeAsync(e) {
            this._checkFakeTimers() && (await this._clock.tickAsync(e));
        }
        advanceTimersToNextFrame() {
            this._checkFakeTimers() && this._clock.runToFrame();
        }
        runAllTicks() {
            this._checkFakeTimers() && this._clock.runMicrotasks();
        }
        useRealTimers() {
            ((this._fakingDate &&= (this._clock.uninstall(), null)),
                (this._fakingTime &&= (this._clock.uninstall(), !1)));
        }
        useFakeTimers() {
            let e = this._fakingDate || Date.now();
            ((this._fakingDate &&= (this._clock.uninstall(), null)), this._fakingTime && this._clock.uninstall());
            let t = this._userConfig?.toFake;
            if (xs() && t?.includes(`nextTick`)) throw Error(`process.nextTick cannot be mocked inside child_process`);
            let n = this._userConfig?.toNotFake;
            if (t === void 0 && n === void 0)
                t = Object.keys(this._fakeTimers.timers).filter((e) => e !== `nextTick` && e !== `queueMicrotask`);
            else if (t === void 0 && n !== void 0)
                for (let e of [`nextTick`, `queueMicrotask`]) n.includes(e) || (n = [...n, e]);
            (xs() && n && !n.includes(`nextTick`) && (n = [...n, `nextTick`]),
                (this._clock = this._fakeTimers.install({
                    now: e,
                    ...this._userConfig,
                    ...(t && { toFake: t }),
                    ...(n && { toNotFake: n }),
                    ignoreMissingTimers: !0,
                })),
                (this._fakingTime = !0));
        }
        reset() {
            if (this._checkFakeTimers()) {
                let { now: e } = this._clock;
                (this._clock.reset(), this._clock.setSystemTime(e));
            }
        }
        setSystemTime(e) {
            let t = Yh(e),
                n = t === void 0 || t instanceof Date ? t : new Date(t);
            if (this._fakingTime) this._clock.setSystemTime(n);
            else {
                let e = n ?? new Date(this.getRealSystemTime());
                this._fakingDate
                    ? ((this._fakingDate = e), this._clock.setSystemTime(e))
                    : ((this._fakingDate = e),
                      (this._clock = this._fakeTimers.install({
                          now: e,
                          toFake: [`Date`, `Temporal`],
                          ignoreMissingTimers: !0,
                      })));
            }
        }
        getMockedSystemTime() {
            return this._fakingTime ? new Date(this._clock.now) : this._fakingDate;
        }
        getRealSystemTime() {
            return this._now();
        }
        getTimerCount() {
            return this._checkFakeTimers() ? this._clock.countTimers() : 0;
        }
        setTimerTickMode(e, t) {
            if (this._checkFakeTimers()) {
                if (e === `manual`) this._clock.setTickMode({ mode: `manual` });
                else if (e === `nextTimerAsync`) this._clock.setTickMode({ mode: `nextAsync` });
                else if (e === `interval`) this._clock.setTickMode({ mode: `interval`, delta: t });
                else throw Error(`Invalid tick mode: ${e}`);
            }
        }
        configure(e) {
            this._userConfig = e;
        }
        isFakeTimers() {
            return this._fakingTime;
        }
        _checkFakeTimers() {
            if (!this._fakingTime)
                throw Error(
                    'A function to advance timers was called but the timers APIs are not mocked. Call `vi.useFakeTimers()` in the test file first.',
                );
            return this._fakingTime;
        }
    };
function Yh(e) {
    return e && typeof e == `object` && `epochMilliseconds` in e ? e.epochMilliseconds : e;
}
var Xh = Symbol.for(`$$vitest:when`);
function Zh(e) {
    try {
        return Reflect.has(e, Xh);
    } catch {
        return !1;
    }
}
function Qh(e, t) {
    if (!qs(e)) throw TypeError('vi.when: the argument must be a mock function created with `vi.fn()` or `vi.spyOn()`');
    let n = [],
        r = e.getMockImplementation();
    function i(e) {
        let t = [...hp(), Hp];
        for (let r of n)
            if ($(e, r.arguments, t)) return r.actions.findLast((e) => !(e.remaining === 0 && e.called)) ?? null;
        return null;
    }
    e.mockImplementation((...e) => {
        let n = i(e);
        if (n === null)
            return (
                typeof t?.onUnmatched == `function`
                    ? t.onUnmatched
                    : t?.onUnmatched === `throw`
                      ? () => {
                            throw Error(
                                `vi.when: no behavior defined when called with [${e.map((e) => K(e)).join(`, `)}]`,
                            );
                        }
                      : r
            )?.(...e);
        switch ((--n.remaining, (n.called = !0), n.type)) {
            case `return`:
                return n.value;
            case `throw`:
                throw n.value;
            case `resolve`:
                return Promise.resolve(n.value);
            case `reject`:
                return Promise.reject(n.value);
        }
    });
    function a(e) {
        let t = [...hp(), Hp],
            r = n.find((n) => $(e, n.arguments, t));
        return (r === void 0 && ((r = { arguments: e, actions: [] }), n.push(r)), r);
    }
    let o = eg({
        calledWith: (...e) => {
            let t = a(e);
            function n(e, t, n, r) {
                e.actions.push({ type: t, value: n, times: r, remaining: r, called: !1 });
            }
            let r = eg({
                ...o,
                thenThrow: (e, i) => (og(i), n(t, `throw`, e, i?.times ?? 1 / 0), r),
                thenThrowOnce: (e) => (n(t, `throw`, e, 1), r),
                thenReturn: (e, i) => (og(i), n(t, `return`, e, i?.times ?? 1 / 0), r),
                thenReturnOnce: (e) => (n(t, `return`, e, 1), r),
                thenResolve: (e, i) => (og(i), n(t, `resolve`, e, i?.times ?? 1 / 0), r),
                thenResolveOnce: (e) => (n(t, `resolve`, e, 1), r),
                thenReject: (e, i) => (og(i), n(t, `reject`, e, i?.times ?? 1 / 0), r),
                thenRejectOnce: (e) => (n(t, `reject`, e, 1), r),
            });
            return r;
        },
        _getDiagnostics: () => {
            let e = n.filter((e) => e.actions.length === 0 || e.actions.some((e) => !rg(e)));
            return {
                isExhausted: n.length !== 0 && e.length === 0,
                pendingBehaviors: e.map(
                    (e) =>
                        `calledWith(${e.arguments.map((e) => K(e)).join(`, `)})${e.actions.length === 0 ? `  → no actions` : `\n${tg(e.actions)}`}`,
                ).join(`

`),
            };
        },
    });
    return (
        Symbol.dispose &&
            (o[Symbol.dispose] = () => {
                e.mockImplementation(r ?? gn);
            }),
        o
    );
}
var $h = {};
function eg(e) {
    return (Reflect.defineProperty(e, Xh, $h), e);
}
function tg(e) {
    let t = e.map((t, n) => {
            let r = ng(t.type),
                i = `  ${ag(t)} ${r}(${K(t.value)}${t.times === 1 / 0 ? `` : `, { times: ${t.times} }`})`,
                a = !rg(t) && e.slice(n + 1).some((e) => e.times === 1 / 0);
            return { left: i, remaining: ig(t) + (a ? `  → unreachable action` : ``) };
        }),
        n = Math.max(...t.map((e) => e.left.length));
    return t.map(({ left: e, remaining: t }) => `${e.padEnd(n + 2)}${t}`).join(`
`);
}
function ng(e) {
    switch (e) {
        case `return`:
            return `thenReturn`;
        case `resolve`:
            return `thenResolve`;
        case `throw`:
            return `thenThrow`;
        case `reject`:
            return `thenReject`;
        default:
            throw Error(`vi.when: "${e}" is not a known method`);
    }
}
function rg(e) {
    return e.remaining === 0 || (e.remaining === 1 / 0 && e.called);
}
function ig(e) {
    return rg(e)
        ? e.remaining === 1 / 0
            ? `exhausted`
            : `exhausted (${e.times} of ${e.times})`
        : e.remaining === 1 / 0
          ? `never called`
          : `${e.remaining} remaining (out of ${e.times})`;
}
function ag(e) {
    return rg(e) ? `✓` : `✗`;
}
function og(e) {
    if (typeof e?.times == `number` && e.times <= 0) throw RangeError('vi.when: `times` option must be greater than 0');
}
function sg(e, t) {
    if (t && e instanceof Error) {
        let n = e.message;
        try {
            e.message = `${t}: ${n}`;
        } catch {
            return e;
        }
        e.stack !== void 0 && (e.stack = e.stack.replace(n, e.message));
    }
    return e;
}
function cg(e, t) {
    return t ? `${t} (${e})` : `${e}()`;
}
function lg(e, t = {}) {
    let { setTimeout: n, setInterval: r, clearTimeout: i, clearInterval: a } = Un(),
        { interval: o = 50, timeout: s = 1e3, message: c } = typeof t == `number` ? { timeout: t } : t,
        l = Error(`STACK_TRACE_ERROR`);
    return Pm(
        cg(`vi.waitFor`, c),
        l,
    )(
        new Promise((t, u) => {
            let d,
                f = `idle`,
                p,
                m,
                h = (e) => {
                    (p && i(p), m && a(m), t(e));
                },
                g = () => {
                    m && a(m);
                    let e = d;
                    ((e ||= Fm(Error(`Timed out in waitFor!`), l)), u(sg(e, c)));
                },
                _ = () => {
                    if ((fg.isFakeTimers() && fg.advanceTimersByTime(o), f !== `pending`))
                        try {
                            let t = e();
                            if (typeof t == `object` && t && typeof t.then == `function`) {
                                let e = t;
                                ((f = `pending`),
                                    e.then(
                                        (e) => {
                                            ((f = `resolved`), h(e));
                                        },
                                        (e) => {
                                            ((f = `rejected`), (d = e));
                                        },
                                    ));
                            } else return (h(t), !0);
                        } catch (e) {
                            d = e;
                        }
                };
            _() !== !0 && ((p = n(g, s)), (m = r(_, o)));
        }),
    );
}
function ug(e, t = {}) {
    let { setTimeout: n, setInterval: r, clearTimeout: i, clearInterval: a } = Un(),
        { interval: o = 50, timeout: s = 1e3, message: c } = typeof t == `number` ? { timeout: t } : t,
        l = Error(`STACK_TRACE_ERROR`);
    return Pm(
        cg(`vi.waitUntil`, c),
        l,
    )(
        new Promise((t, u) => {
            let d = `idle`,
                f,
                p,
                m = (e) => {
                    (p && a(p), (e ||= Fm(Error(`Timed out in waitUntil!`), l)), u(sg(e, c)));
                },
                h = (e) => {
                    if (e) return (f && i(f), p && a(p), t(e), !0);
                },
                g = () => {
                    if ((fg.isFakeTimers() && fg.advanceTimersByTime(o), d !== `pending`))
                        try {
                            let t = e();
                            if (typeof t == `object` && t && typeof t.then == `function`) {
                                let e = t;
                                ((d = `pending`),
                                    e.then(
                                        (e) => {
                                            ((d = `resolved`), h(e));
                                        },
                                        (e) => {
                                            ((d = `rejected`), m(e));
                                        },
                                    ));
                            } else return h(t);
                        } catch (e) {
                            m(e);
                        }
                };
            g() !== !0 && ((f = n(m, s)), (p = r(g, o)));
        }),
    );
}
function dg() {
    let e = null,
        t = () => bs(),
        n,
        r = () => (n ||= new Jh({ global: globalThis, config: t().config.fakeTimers })),
        i = new Map(),
        a = new Map(),
        o = [`PROD`, `DEV`, `SSR`],
        s = {
            useFakeTimers(e) {
                if (xs() && (e?.toFake?.includes(`nextTick`) || t().config?.fakeTimers?.toFake?.includes(`nextTick`)))
                    throw Error(
                        `vi.useFakeTimers({ toFake: ["nextTick"] }) is not supported in node:child_process. Use --pool=threads if mocking nextTick is required.`,
                    );
                return (
                    e ? r().configure({ ...t().config.fakeTimers, ...e }) : r().configure(t().config.fakeTimers),
                    r().useFakeTimers(),
                    s
                );
            },
            isFakeTimers() {
                return r().isFakeTimers();
            },
            useRealTimers() {
                return (r().useRealTimers(), s);
            },
            runOnlyPendingTimers() {
                return (r().runOnlyPendingTimers(), s);
            },
            async runOnlyPendingTimersAsync() {
                return (await r().runOnlyPendingTimersAsync(), s);
            },
            runAllTimers() {
                return (r().runAllTimers(), s);
            },
            async runAllTimersAsync() {
                return (await r().runAllTimersAsync(), s);
            },
            runAllTicks() {
                return (r().runAllTicks(), s);
            },
            advanceTimersByTime(e) {
                return (r().advanceTimersByTime(e), s);
            },
            async advanceTimersByTimeAsync(e) {
                return (await r().advanceTimersByTimeAsync(e), s);
            },
            advanceTimersToNextTimer() {
                return (r().advanceTimersToNextTimer(), s);
            },
            async advanceTimersToNextTimerAsync() {
                return (await r().advanceTimersToNextTimerAsync(), s);
            },
            advanceTimersToNextFrame() {
                return (r().advanceTimersToNextFrame(), s);
            },
            getTimerCount() {
                return r().getTimerCount();
            },
            setSystemTime(e) {
                return (r().setSystemTime(e), s);
            },
            getMockedSystemTime() {
                return r().getMockedSystemTime();
            },
            getRealSystemTime() {
                return r().getRealSystemTime();
            },
            clearAllTimers() {
                return (r().clearAllTimers(), s);
            },
            setTimerTickMode(e, t) {
                return (r().setTimerTickMode(e, t), s);
            },
            spyOn: oc,
            fn: ac,
            when: Qh,
            isWhenChain: Zh,
            waitFor: lg,
            waitUntil: ug,
            defineHelper: (e) =>
                function (...t) {
                    let n = e.apply(this, t);
                    if (n && typeof n == `object` && typeof n.then == `function`) {
                        let e = Error(`STACK_TRACE_ERROR`);
                        return (async function () {
                            try {
                                return await n;
                            } catch (t) {
                                throw (t instanceof Error && !t.stack?.includes(`__VITEST_HELPER__`) && Fm(t, e), t);
                            }
                        })();
                    }
                    return n;
                },
            hoisted(e) {
                return (q(e, `"vi.hoisted" factory`, [`function`]), e());
            },
            mock(e, t) {
                if (typeof e != `string`)
                    throw TypeError(`vi.mock() expects a string path, but received a ${typeof e}`);
                let n = mg(`mock`);
                pg().queueMock(
                    e,
                    n,
                    typeof t == `function`
                        ? () => t(() => pg().importActual(e, n, pg().getMockContext().callstack))
                        : t,
                );
            },
            unmock(e) {
                if (typeof e != `string`)
                    throw TypeError(`vi.unmock() expects a string path, but received a ${typeof e}`);
                pg().queueUnmock(e, mg(`unmock`));
            },
            doMock(e, t) {
                if (typeof e != `string`)
                    throw TypeError(`vi.doMock() expects a string path, but received a ${typeof e}`);
                let n = mg(`doMock`);
                pg().queueMock(
                    e,
                    n,
                    typeof t == `function`
                        ? () => t(() => pg().importActual(e, n, pg().getMockContext().callstack))
                        : t,
                );
                let r = {};
                return (
                    Symbol.dispose &&
                        (r[Symbol.dispose] = () => {
                            pg().queueUnmock(e, n);
                        }),
                    r
                );
            },
            doUnmock(e) {
                if (typeof e != `string`)
                    throw TypeError(`vi.doUnmock() expects a string path, but received a ${typeof e}`);
                let t = mg(`doUnmock`);
                pg().queueUnmock(e, t);
            },
            async importActual(e) {
                let t = mg(`importActual`);
                return pg().importActual(e, t, pg().getMockContext().callstack);
            },
            async importMock(e) {
                let t = mg(`importMock`);
                return pg().importMock(e, t);
            },
            mockObject(e, t) {
                return pg().mockObject({ value: e }, void 0, t?.spy ? `autospy` : `automock`).value;
            },
            mocked(e, t = {}) {
                return e;
            },
            isMockFunction(e) {
                return qs(e);
            },
            clearAllMocks() {
                return (wc(), s);
            },
            resetAllMocks() {
                return (Tc(), s);
            },
            restoreAllMocks() {
                return (Cc(), s);
            },
            stubGlobal(e, t) {
                return (
                    i.has(e) || i.set(e, Object.getOwnPropertyDescriptor(globalThis, e)),
                    Object.defineProperty(globalThis, e, { value: t, writable: !0, configurable: !0, enumerable: !0 }),
                    s
                );
            },
            stubEnv(e, n) {
                let r = t().metaEnv;
                return (
                    a.has(e) || a.set(e, r[e]),
                    n === void 0 ? delete r[e] : (r[e] = o.includes(e) ? (n ? `1` : ``) : String(n)),
                    s
                );
            },
            unstubAllGlobals() {
                return (
                    i.forEach((e, t) => {
                        e ? Object.defineProperty(globalThis, t, e) : Reflect.deleteProperty(globalThis, t);
                    }),
                    i.clear(),
                    s
                );
            },
            unstubAllEnvs() {
                let e = t().metaEnv;
                return (
                    a.forEach((t, n) => {
                        t === void 0 ? delete e[n] : (e[n] = t);
                    }),
                    a.clear(),
                    s
                );
            },
            resetModules() {
                return (Ss(t().evaluatedModules), s);
            },
            async dynamicImportSettled() {
                return gg();
            },
            setConfig(n) {
                ((e ||= { ...t().config }), Object.assign(t().config, n));
            },
            resetConfig() {
                e && Object.assign(t().config, e);
            },
        };
    return s;
}
var fg = dg();
function pg() {
    return typeof __vitest_mocker__ < `u`
        ? __vitest_mocker__
        : new Proxy(
              {},
              {
                  get(e, t) {
                      throw Error(
                          `Vitest mocker was not initialized in this environment. vi.${String(t)}() is forbidden.`,
                      );
                  },
              },
          );
}
function mg(e) {
    let t = nn({ stackTraceLimit: 5 }).split(`
`);
    return (
        kr(
            t[
                t.findLastIndex(
                    (t) => t.includes(` at Object.${e}`) || t.includes(`${e}@`) || t.includes(` at ${e} (`),
                ) + 1
            ],
        )?.file || ``
    );
}
function hg() {
    let { setTimeout: e } = Un();
    return new Promise((t) => e(t, 0));
}
async function gg() {
    await hg();
    let e = bs(),
        t = [],
        n = e.resolvingModules.size;
    for (let [n, r] of e.evaluatedModules.idToModuleMap) r.promise && !r.evaluated && t.push(r.promise);
    (t.length || n) && (await Promise.allSettled(t), await gg());
}
var _g = [
    `matchSnapshot`,
    `toMatchSnapshot`,
    `toMatchInlineSnapshot`,
    `toThrowErrorMatchingSnapshot`,
    `toThrowErrorMatchingInlineSnapshot`,
    `throws`,
    `Throw`,
    `throw`,
    `toThrow`,
    `toThrowError`,
];
function vg(e, t, n) {
    if (
        ((e.cause ??= Error(`Matcher did not succeed in time.`)),
        n && typeof e.message == `string` && !e.message.startsWith(`${n}: `))
    )
        try {
            e.message = `${n}: ${e.message}`;
        } catch {}
    throw Fm(e, t);
}
function yg(e, t) {
    return function (n, r = {}) {
        let i = bs().config.expect?.poll ?? {},
            { interval: a = i.interval ?? 50, timeout: o = i.timeout ?? 1e3, message: s } = r,
            c = e(null, s).withContext({ poll: !0 });
        ((n = n.bind(c)), jc.flag(c, `_poll.fn`, n), jc.flag(c, `_poll.timeout`, o), jc.flag(c, `_poll.interval`, a));
        let l = jc.flag(c, `vitest-test`);
        if (!l) throw Error(`expect.poll() must be called inside a test`);
        (t || ro().size === 1) && bg(c, l);
        let u = new Proxy(c, {
            get(e, t, r) {
                let i = Reflect.get(e, t, r);
                if (typeof i != `function`) return i instanceof X ? u : i;
                if (t === `assert`) return i;
                if (typeof t == `string` && _g.includes(t))
                    throw SyntaxError(
                        `expect.poll() is not supported in combination with .${t}(). Use vi.waitFor() if your assertion condition is unstable.`,
                    );
                return function (...e) {
                    let r = Error(`STACK_TRACE_ERROR`),
                        u = async () => {
                            (jc.flag(c, `_name`, t), jc.flag(c, `error`, r));
                            let l = jc.flag(c, `_poll.onStart`),
                                u = jc.flag(c, `_poll.onSettled`);
                            if (
                                (await l?.({ assertion: c }),
                                Object.getOwnPropertyDescriptor(i, `__vitest_poll_takeover__`)?.value)
                            )
                                try {
                                    let t = await i.call(c, ...e);
                                    return (await u?.({ assertion: c, status: `pass` }), t);
                                } catch (e) {
                                    (await u?.({ assertion: c, status: `fail` }), vg(e, r, s));
                                }
                            let { setTimeout: d, clearTimeout: f } = Un(),
                                p,
                                m = new AbortController(),
                                h = new Promise((e) => {
                                    p = d(() => {
                                        (m.abort(), e());
                                    }, o);
                                }),
                                g;
                            try {
                                for (;;)
                                    try {
                                        let t = await xg(
                                            Promise.resolve().then(() => n({ signal: m.signal })),
                                            h,
                                        );
                                        if (!t.ok) {
                                            g ??= Error(`expect.poll() function didn't resolve in time.`);
                                            break;
                                        }
                                        let r = t.value;
                                        jc.flag(c, `object`, r);
                                        let a = await xg(
                                            Promise.resolve().then(() => i.apply(c, e)),
                                            h,
                                        );
                                        if (!a.ok) {
                                            g ??= Error(`expect.poll() assertion didn't resolve in time.`);
                                            break;
                                        }
                                        let o = a.value;
                                        return (await u?.({ assertion: c, status: `pass` }), o);
                                    } catch (e) {
                                        if (((g = e), t === `toMatchScreenshot` || !(await xg(Wn(a, d), h)).ok)) break;
                                        fg.isFakeTimers() && fg.advanceTimersByTime(a);
                                    }
                            } finally {
                                f(p);
                            }
                            g && (await u?.({ assertion: c, status: `fail` }), vg(g, r, s));
                        },
                        d = !1;
                    ((l.onFinished ??= []),
                        l.onFinished.push(() => {
                            if (!d) {
                                let e = jc.flag(c, `negate`) ? `not.` : ``,
                                    n = `expect.${jc.flag(c, `_poll.element`) ? `element(locator)` : `poll(assertion)`}.${e}${String(t)}()`;
                                throw Fm(
                                    Error(
                                        `${n} was not awaited. This assertion is asynchronous and must be awaited; otherwise, it is not executed to avoid unhandled rejections:\n\nawait ${n}\n`,
                                    ),
                                    r,
                                );
                            }
                        }));
                    let f,
                        p = jc.flag(c, `_poll.wrap`),
                        m = () => (f ||= p ? p(u(), r) : u());
                    return {
                        then(e, t) {
                            return ((d = !0), m().then(e, t));
                        },
                        catch(e) {
                            return ((d = !0), m().catch(e));
                        },
                        finally(e) {
                            return ((d = !0), m().finally(e));
                        },
                        [Symbol.toStringTag]: `Promise`,
                    };
                };
            },
        });
        return u;
    };
}
function bg(e, t) {
    let n = jm(t);
    if (!n) return;
    let r = Mm(),
        i = (e) => {
            let t = jc.flag(e, `negate`) ? `not.` : ``,
                n = jc.flag(e, `message`),
                r = `expect.poll().${t}${jc.flag(e, `_name`)}`;
            return n ? `${n} (${r})` : `${r}()`;
        };
    (jc.flag(e, `_poll.onStart`, ({ assertion: e }) => {
        Nm(n, { name: i(e), kind: `expect`, range: { id: r, phase: `start` } }, jc.flag(e, `error`));
    }),
        jc.flag(e, `_poll.onSettled`, ({ assertion: e, status: t }) => {
            Nm(n, { name: i(e), kind: `expect`, range: { id: r, phase: `end` }, status: t }, jc.flag(e, `error`));
        }));
}
function xg(e, t) {
    let n = e.then((e) => ({ ok: !0, value: e }));
    return t ? Promise.race([n, t.then((e) => ({ ok: !1, value: e }))]) : n;
}
var Sg = (e, t) => {
        t.addMethod(
            e.Assertion.prototype,
            `toHaveBeenExhausted`,
            vm(t, `toHaveBeenExhausted`, function () {
                let e = t.flag(this, `object`);
                if (!Zh(e)) throw TypeError(`${t.inspect(e)} is not a \`vi.when\` instance`);
                let n = e._getDiagnostics();
                this.assert(
                    n.isExhausted,
                    `expected all behaviors to have been exhausted, but some remain:\n\n  ${n.pendingBehaviors.replaceAll(
                        /\n(?!\n)/g,
                        `
  `,
                    )}`,
                    `expected at least one behavior to remain un-exhausted, but all were`,
                );
            }),
        );
    },
    Cg;
function wg() {
    return ((Cg ||= new Kf({ isEqual: (e, t) => $(e, t, [Hp, Jp]) })), Cg);
}
function Tg(e, t) {
    if (typeof e != `function`) {
        if (!t) throw Error(`expected must be a function, received ${typeof e}`);
        return e;
    }
    try {
        e();
    } catch (e) {
        return e;
    }
    throw Error(`snapshot function didn't throw`);
}
function Eg(e) {
    return { filepath: e.file.filepath, name: Br(e).slice(1).join(` > `), testId: e.id };
}
function Dg(e) {
    let t = jc.flag(e, `_name`);
    if (!t)
        throw Error(`Assertion name is not set. This is a bug in Vitest. Please, open a new issue with reproduction.`);
    return t;
}
function Og(e) {
    let t = jc.flag(e, `vitest-test`);
    if (!t) throw Error(`'${Dg(e)}' cannot be used without test context`);
    if (t.fails) throw new Oa(`'${Dg(e)}' cannot be used with 'test.fails'`);
    return t;
}
function kg(e) {
    if (jc.flag(e, `negate`)) throw Error(`${Dg(e)} cannot be used with "not"`);
}
var Ag = (e, t) => {
    for (let n of [`matchSnapshot`, `toMatchSnapshot`])
        t.addMethod(
            e.Assertion.prototype,
            n,
            vm(t, n, function (n, r) {
                return Fg(
                    Ng({ assertion: this, received: t.flag(this, `object`), ...jg(n, r) }),
                    e.util.flag(this, `message`),
                );
            }),
        );
    (t.addMethod(e.Assertion.prototype, `toMatchFileSnapshot`, function (n, r) {
        (t.flag(this, `_name`, `toMatchFileSnapshot`), kg(this));
        let i = Pg({ assertion: this, received: t.flag(this, `object`), filepath: n, hint: r }).then((t) =>
                Fg(t, e.util.flag(this, `message`)),
            ),
            a = t.flag(this, `soft`) && !t.flag(this, `promise`);
        return gm(Og(this), i, hm(t, this, !0), Error(`resolves`), a);
    }),
        t.addMethod(
            e.Assertion.prototype,
            `toMatchInlineSnapshot`,
            vm(t, `toMatchInlineSnapshot`, function (n, r, i) {
                return Fg(
                    Ng({ assertion: this, received: t.flag(this, `object`), isInline: !0, ...Mg(n, r, i) }),
                    e.util.flag(this, `message`),
                );
            }),
        ),
        t.addMethod(
            e.Assertion.prototype,
            `toThrowErrorMatchingSnapshot`,
            vm(t, `toThrowErrorMatchingSnapshot`, function (n, r) {
                kg(this);
                let i = t.flag(this, `object`),
                    a = t.flag(this, `promise`);
                return Fg(Ng({ assertion: this, received: Tg(i, a), ...jg(n, r) }), e.util.flag(this, `message`));
            }),
        ),
        t.addMethod(
            e.Assertion.prototype,
            `toThrowErrorMatchingInlineSnapshot`,
            vm(t, `toThrowErrorMatchingInlineSnapshot`, function (n, r) {
                kg(this);
                let i = t.flag(this, `object`),
                    a = t.flag(this, `promise`);
                return Fg(
                    Ng({ assertion: this, received: Tg(i, a), isInline: !0, ...Mg(void 0, n, r) }),
                    e.util.flag(this, `message`),
                );
            }),
        ),
        t.addMethod(e.expect, `addSnapshotSerializer`, qd));
};
function jg(e, t) {
    return typeof e == `string` ? { hint: e } : { properties: e, hint: t };
}
function Mg(e, t, n) {
    let r;
    return typeof e == `string`
        ? ((r = Nf(e)), { inlineSnapshot: r, hint: t })
        : (t && (r = Nf(t)), { properties: e, inlineSnapshot: r, hint: n });
}
function Ng(e) {
    let { assertion: t } = e;
    kg(t);
    let n = Dg(t),
        r = Og(t);
    return wg().match({
        received: e.received,
        properties: e.properties,
        message: e.hint,
        isInline: e.isInline,
        inlineSnapshot: e.inlineSnapshot,
        assertionName: n,
        error: jc.flag(t, `error`),
        ...Eg(r),
    });
}
async function Pg(e) {
    let { assertion: t } = e;
    kg(t);
    let n = Eg(Og(t)),
        r = wg().getSnapshotState(n.filepath),
        i = await r.environment.resolveRawPath(n.filepath, e.filepath),
        a = await r.environment.readSnapshotFile(i),
        o = Dg(t);
    return wg().match({
        received: e.received,
        message: e.hint,
        rawSnapshot: { file: i, content: a ?? void 0 },
        assertionName: o,
        ...n,
    });
}
function Fg(e, t) {
    if (!e.pass) {
        let n = (t ? `${t}: ` : ``) + e.message();
        throw Object.assign(Error(n), {
            actual: e.actual,
            expected: e.expected,
            diffOptions: { expand: bs().config.snapshotOptions.expand },
            __vitest_error_context__: { meta: e.meta },
        });
    }
}
(Rd(Em), Rd(ym), Rd(Xf), Rd(Ag), Rd(mm), Rd(Sg));
function Ig(e) {
    let t = (n, r) => {
        let { assertionCalls: i } = rm(t);
        im({ assertionCalls: i + 1 }, t);
        let a = Md(n, r),
            o = e || void 0;
        return o ? a.withTest(o) : a;
    };
    (Object.assign(t, Md),
        Object.assign(t, globalThis[ep]),
        (t.getState = () => rm(t)),
        (t.setState = (e) => im(e, t)));
    let n = rm(globalThis[$f]) || {};
    (im(
        {
            ...n,
            assertionCalls: 0,
            isExpectingAssertions: !1,
            isExpectingAssertionsError: null,
            expectedAssertionsNumber: null,
            expectedAssertionsNumberErrorGen: null,
            get testPath() {
                return bs().filepath;
            },
            currentTestName: e ? (e.fullTestName ?? ``) : n.currentTestName,
        },
        t,
    ),
        (t.assert = Q),
        (t.extend = (e) => Md.extend(t, e)),
        (t.addEqualityTesters = (e) => mp(e)),
        (t.soft = (...e) => t(...e).withContext({ soft: !0 })),
        (t.poll = yg(t, !!e)),
        (t.unreachable = (e) => {
            Q.fail(`expected${e ? ` "${e}" ` : ` `}not to be reached`);
        }));
    function r(e) {
        let n = () => Error(`expected number of assertions to be ${e}, but got ${t.getState().assertionCalls}`);
        (Error.captureStackTrace && Error.captureStackTrace(n(), r),
            t.setState({ expectedAssertionsNumber: e, expectedAssertionsNumberErrorGen: n }));
    }
    function i() {
        let e = Error(`expected any number of assertion, but got none`);
        (Error.captureStackTrace && Error.captureStackTrace(e, i),
            t.setState({ isExpectingAssertions: !0, isExpectingAssertionsError: e }));
    }
    return (jc.addMethod(t, `assertions`, r), jc.addMethod(t, `hasAssertions`, i), t);
}
var Lg = Ig();
(Lg.extend(tp),
    Lg.extend(km),
    Object.defineProperty(globalThis, $f, { value: Lg, writable: !0, configurable: !0 }),
    globalThis.performance ? globalThis.performance.now.bind(globalThis.performance) : Date.now);
export { o as i, To as n, Eo as r, Lg as t };
