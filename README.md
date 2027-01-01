# Metric Render Check

**Did the window change when you asked for a new sign?** Compare two architectural renders, mark the approved edit and inspect everything outside it.

[Open the live demo](https://metricarchitects.github.io/metric-render-check/?v=8) · [Download offline](https://github.com/metricarchitects/metric-render-check/releases/latest) · [User guide](GUIDE.md) · [Share feedback](https://github.com/metricarchitects/metric-render-check/issues)

[![Before and after slider across a restaurant facade. Excluding the new sign reveals two added awnings and a missing upper window bar in red.](preview.gif)](https://metricarchitects.github.io/metric-render-check/?v=8)

### New in 1.2

- Inspect both versions at up to 8× zoom and correct small pixel shifts.
- Exclude multiple approved edits without counting overlaps twice.
- Exchange numbered feedback pins through offline HTML and JSON.
- Match two batches by filename and download a CSV report.
- Launch a comparison of two saved renders from Blender’s Image Editor.

[Review workflow](GUIDE.md#review-tools-in-12) · [Blender installation](GUIDE.md#blender)

### Try it in 30 seconds

1. Select **EN** in the upper right. Drag the divider across the facade.
2. Choose **Allow area** and draw a rectangle around the METRIC sign.
3. Look for the red awnings and the thin vertical mark in the top right window. The sign is excluded from the score.

### Send a client one interactive file

Choose **Download comparison · HTML** and open the saved file in a browser. Your client can move the divider with a mouse, touch or arrow keys, even offline. Both images and your notes are embedded. Excluding a region does not hide it from the recipient. [Export guide](GUIDE.md#client-review)

### Review your own revision

Choose **A** for the original and **B** for the revision. Use the same camera, crop and resolution. Switch to **Differences**, adjust the RGB threshold and use **Print / Save PDF** to keep a record.

| Feature | Details |
| --- | --- |
| Local processing | Images stay in the browser. No account, analytics or image uploads. |
| Offline use | Extract the release ZIP and open index.html. No installation or build. |
| Formats | PNG, JPEG and WebP up to 17 megapixels per image |
| Languages | English · Русский · O‘zbekcha |
| Method | Pixel comparison with multiple rectangular exclusions |

Camera shifts, lighting changes and JPEG noise can affect the result. A high match score can still hide a missing detail. [How the score works](GUIDE.md#reading-the-score)

### Help test Metric Render Check

I would like to hear from architects and visualization artists. Try one revision and [tell me what you caught or missed](https://github.com/metricarchitects/metric-render-check/issues/new?title=Render%20review%20feedback). Please keep client images and private project details out of public issues.

[Development and tests](CONTRIBUTING.md) · [MIT license](LICENSE)

**RU** · [Инструкция](GUIDE.md#ru)  **UZ** · [Qo‘llanma](GUIDE.md#uz)

