# Ganga Water Intelligence

An interactive Ganga water-quality dashboard with station-level monitoring views and an academic Sahibganj analysis module.

## Features

- Existing Ganga Water Intelligence website sections carried forward from the original UIETPROJECT site.
- Sahibganj dashboard with four monitoring locations:
  - Upstream near LCT Ghat (10144)
  - Downstream near Janta Ghat (10145)
  - Rajmahal (1059)
  - Sangi Dalan (10146)
- BOD, dissolved oxygen (DO), and pH monthly history, baseline deviation, reference screening, and Jan–Jun 2026 illustrative forecasts.
- Random Forest model notes, validation metrics, and clear limitations.

## Run locally

Open `index.html` in a browser. The dashboard uses Tailwind CSS from its CDN and the separate `sahibganj.js` file.

## Publish with GitHub Pages

In repository Settings → Pages, select **Deploy from a branch**, choose `main` and `/(root)`, then save. The site will be published at:

`https://keshavxrawal.github.io/ganga-water-intelligence/`

## Data and interpretation

The Sahibganj numerical series is based on the supplied Jharkhand BOD, DO and pH workbooks for Jan–Dec 2025; the Sahibganj CSV was used to confirm station names and locations. Only one year of source data is available, so the forecasts are academic illustrations, not official or operational predictions. Reference bands shown in the dashboard are demonstrative screening values and are not a formal regulatory compliance determination.

The original repository was not modified. This repository is a separate copy for independent development and publishing.
