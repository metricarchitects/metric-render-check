# Metric Render Check user guide

[Launch the app](https://metricarchitects.github.io/metric-render-check/?v=7) · [Русский](#ru) · [O‘zbekcha](#uz)

## Starting a review

Use a modern desktop browser. The interface starts in Russian. Select EN at the top right. For offline work extract the ZIP, keep index.html, app.js and demo.js together and open index.html.

1. Export both views from the same camera at exactly the same resolution. Use lossless PNG when possible. Align the images before opening them. The app does not register, resize or rotate images to match.
2. Click **A** and select the original. Click **B** and select the revision. Replace both demo images. A temporary size warning is expected while only one file has been replaced.
3. In **Slider**, drag left to see more of B or right to see more of A. Touching the example stops its animation. **Reset demo** discards both current selections and restores the example.
4. In **Differences**, red indicates pixels whose difference exceeds the threshold. Inspect narrow edges such as mullions even if very little of the image changed.
5. Choose **Allow area**. Drag across the intended edit and release. A turquoise outline shows the excluded rectangle. The result switches to Differences. Drawing again replaces the previous rectangle. **Clear area** returns to a full-frame comparison.
6. Select **Print / Save PDF**. Check the preview, select a PDF destination in the browser and save. The report shows the difference map, dimensions, threshold and results. Disable browser headers and footers if local paths should remain private.

## Client review

Choose **Download comparison · HTML** to save a standalone slider in your selected language. Open the file locally and check it before sharing. It contains both full-resolution images flattened on white. No original filenames, exclusion box, score or heatmap are added. Only share images you have permission to distribute. The file may be large because the images are encoded as PNG.

The recipient opens the HTML file in a browser with JavaScript enabled. Drag anywhere on the image or use Tab and the arrow keys. Some email systems block HTML attachments. Follow your organization’s sharing rules or use the printable report.

## Reading the score

Each pixel is composited over white. For each location the largest absolute difference among the red, green and blue channels is compared to the threshold. Only values strictly above the threshold count as changed.

- **0** counts every detectable RGB change. **24** is the initial setting. **255** ignores every change.
- **Match** = 100 × (evaluated pixels − changed pixels) / evaluated pixels.
- If 10,000 pixels are excluded from a 100,000 pixel image and 900 of the remaining pixels changed, the match is 99%. Excluding the whole image leaves no score.
- Region X and Y are measured from the top left in original image pixels. The right and bottom boundaries are excluded.

The percentage measures pixel agreement. It cannot tell whether an edit is architecturally correct. An omitted handle may matter more than thousands of pixels of sky.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Nearly everything is red | Check camera, exposure, color management, crop and render noise. Try a slightly higher threshold and check that important edges still show. |
| Print button unavailable | Load two files with identical pixel dimensions. |
| File rejected | Check JPEG, PNG or WebP format, 17,000,000 pixel limit and 16,384 pixel maximum side. Convert EXR or TIFF first. |
| Slow or blank canvas | Close other heavy tabs or export two smaller matching images. Browser memory limits vary. |
| No demo animation | Check your reduced motion preference. Click Reset demo to restart after interacting. |
| Transparent areas look white | Both images are flattened against white before comparison. |

## Privacy

The comparison runs in the current tab. The hosted site downloads static files from GitHub Pages. Use the offline ZIP to avoid contacting the host. Original files remain untouched. Save the report before refreshing. GitHub issues and their attachments are public.

## RU

Выберите исходник A и правку B с одинаковым ракурсом и разрешением. В режиме «Шторка» двигайте линию мышью или пальцем. Нажмите «Выделить зону» и обведите согласованную правку. Красный цвет покажет изменения снаружи. Чем выше порог RGB, тем меньше различий будет видно. Для отчёта выберите «Печать / Сохранить PDF». Проверяйте мелкие детали даже при высоком проценте совпадения.

## UZ

Yuqori o‘ng burchakda UZ tilini tanlang. A uchun asl, B uchun tahrirlangan rasmni oching. Rakurs va o‘lcham bir xil bo‘lsin. «Hudud tanlash» orqali rejalashtirilgan o‘zgarishni belgilang. Qizil rang bilan uning tashqarisidagi farqlar ko‘rsatiladi. RGB chegarasini oshirsangiz, mayda farqlar kamroq ko‘rinadi. Hisobotni saqlash uchun «Chop etish / PDF» tugmasini bosing.

