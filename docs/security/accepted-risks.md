# Accepted Security Risks

## 2026-06-21: Next.js transitive PostCSS advisory

- Package path: `next@16.2.9 -> postcss@8.4.31`
- Advisory: `GHSA-qx2v-qp2m-jg93`, moderate severity, PostCSS CSS stringification XSS in versions `<8.5.10`
- Current status: `next@latest` is `16.2.9`; `npm audit fix` recommends `next@9.3.3`, which is a breaking downgrade and incompatible with the App Router stack selected for this MVP.
- Decision: Accept short-term for the scaffold while keeping `package-lock.json` committed and direct dependencies pinned. Revisit when a non-canary Next.js release updates its transitive PostCSS dependency or when an override is verified against lint, tests, typecheck, and production build.
- Mitigation: Do not expose user-controlled CSS stringification paths in server routes. Re-run `npm audit` during dependency updates and before production deployment.
