# Contributing

Open index.html directly. The application uses browser Canvas APIs and has no runtime dependencies. The bundled demo.js contains the embedded facade image for offline use. The GIF illustrates the demo and is not loaded by the app.

## Browser tests

From the repository root with Python 3.12 and a virtual environment active, run

```sh
python -m pip install playwright
python -m playwright install chromium
python -m unittest -v test_render.py
```

To use an installed Google Chrome instead of bundled Chromium set the BROWSER_CHANNEL environment variable to chrome. On PowerShell use `$env:BROWSER_CHANNEL = "chrome"`.

Tests run locally against index.html. They cover threshold boundaries, exclusion math, file selection, PDF generation, localization and reverse dragging. For visual changes also inspect the demo at desktop and phone widths.

## Submitting changes

1. [Open an issue](https://github.com/metricarchitects/metric-render-check/issues/new) with the task, expected result, actual result, browser, image dimensions and threshold.
2. Reproduce the issue with synthetic images. Do not share confidential renders or client names.
3. Create a focused branch, add a regression test and run the suite.
4. Open a pull request with reproduction steps and test results. Keep RU, EN and UZ labels consistent. Preserve offline operation and avoid remote image processing.
