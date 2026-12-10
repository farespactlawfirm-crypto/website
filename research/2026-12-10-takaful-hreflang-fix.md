# Takaful hreflang repair — 2026-12-10

Removed inherited conflicting language alternates from both draft pages; retained exactly en, ar and x-default pointing to the existing takaful pair. No legal text or production changes.

```json
[
  {
    "path": "cbb-takaful-license.html",
    "commit": "a9a6f5168bf33be3a07d6aba57bde0fb3c2d5652",
    "checks": {
      "exactReadback": true,
      "threeAlternates": true,
      "correctAlternates": true,
      "unchangedBody": true,
      "noindex": true,
      "unchangedStyles": true
    }
  },
  {
    "path": "ar-cbb-takaful-license.html",
    "commit": "4d4cb1f4d3b796da856cbd819a8f5848ed0c75fb",
    "checks": {
      "exactReadback": true,
      "threeAlternates": true,
      "correctAlternates": true,
      "unchangedBody": true,
      "noindex": true,
      "unchangedStyles": true
    }
  }
]
```

Remaining: audit other licensing pairs, live routing, mobile rendering, external sources, legal currency, competitor research and Search Console. Production sitemap remains untouched pending approval.
