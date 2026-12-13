# Security Policy

## Supported Versions

SubYourVid is currently in beta. Only the latest `v0.1.0-beta.x` release and
the `main` branch are supported with security fixes.

| Version         | Supported |
| ---------------- | --------- |
| `main`            | ✅ |
| `v0.1.0-beta.x` (latest) | ✅ |
| older betas       | ❌ |

## Reporting a Vulnerability

Please do not open a public issue for security vulnerabilities.

Report privately using GitHub's private vulnerability reporting: open the
[Security tab](https://github.com/IfuuIbad/subyourvid/security) on this
repository and click **"Report a vulnerability"** to start a draft security
advisory. This reaches the maintainer directly without exposing details
publicly.

If private reporting is not available, contact the maintainer
([@IfuuIbad](https://github.com/IfuuIbad)) through GitHub instead.

## Scope

SubYourVid is a local-first application: video files, transcripts, and
generated subtitles are processed and stored entirely on your own machine.
Your data never leaves your computer. Security reports in scope include bugs
in the app itself (e.g. how it handles local files, local HTTP server,
or bundled binaries) — not the behavior of third-party dependencies, which
should be reported upstream.

## Response Expectations

This is a beta, community-maintained project with no dedicated security team.
Reports are handled on a best-effort basis — there is no guaranteed response
time, but valid reports will be acknowledged and fixed as soon as reasonably
possible.
