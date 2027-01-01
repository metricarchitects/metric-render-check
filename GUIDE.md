# Metric Render Check user guide

[Launch the app](https://metricarchitects.github.io/metric-render-check/?v=8) · [Русский](#ru) · [O‘zbekcha](#uz)

## Starting a review

Use a modern desktop browser. The interface starts in Russian. Select EN at the top right. For offline work extract the ZIP, keep index.html, app.js and demo.js together and open index.html.

1. Export both views from the same camera at exactly the same resolution. Use lossless PNG when possible. Align the images before opening them. Auto-align can correct small translations only.
2. Click **A** and select the original. Click **B** and select the revision. Replace both demo images. A temporary size warning is expected while only one file has been replaced.
3. In **Slider**, drag left to see more of B or right to see more of A. Touching the example stops its animation. **Reset demo** discards both current selections and restores the example.
4. In **Differences**, red indicates pixels whose difference exceeds the threshold. Inspect narrow edges such as mullions even if very little of the image changed.
5. Choose **Allow area**. Drag across the intended edit and release. A turquoise outline shows the excluded rectangle. The result switches to Differences. Choose Allow area again to add another rectangle. Overlaps count once. Undo area removes the last rectangle. **Clear area** returns to a full-frame comparison.
6. Select **Print / Save PDF**. Check the preview, select a PDF destination in the browser and save. The report shows the difference map, dimensions, threshold and results. Disable browser headers and footers if local paths should remain private.

## Client review

Choose **Download comparison · HTML** to save a standalone slider in your selected language. Open the file locally and check it before sharing. It contains both full-resolution images flattened on white. Comments are included. No original filenames, exclusion boxes, score or heatmap are added. If aligned, the exported revision shows only the shifted frame. Reset shift before export to retain the original edges. Only share images you have permission to distribute. The file may be large because the images are encoded as PNG.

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


## Review tools in 1.2

- Use **+** and **−** to zoom both views together up to 8×. Scroll to navigate. Ctrl and the mouse wheel zoom around the pointer. Click the percentage to return to the full frame. Zoom does not change scoring.
- **Auto-align** estimates an integer translation of B using sampled RGB differences. The search covers up to 64 px on either axis, capped at one fifth of the shorter side. The comparison excludes non-overlapping edges. Check the displayed shift visually before relying on it. Repeated patterns, large edits and flat surfaces can give false matches. **Reset shift** restores B. There is no perspective, scale or rotation correction.
- Use **Pin note**, click a detail and type a comment. Download the HTML. The client clicks **Add pin**, selects a point and types a note. **Download notes** saves review.json. Send this file back manually. Load the original pair with the same alignment, then **Import notes**. Import replaces existing notes and checks image dimensions only. No comments are synced automatically.
- **Batch comparison** below the image accepts two groups of files. Match names without extensions, ignoring case. For instance A/front.png matches B/FRONT.jpg. Select **Compare pairs**, then CSV. The report uses the threshold at start without alignment or exclusion areas. Missing, duplicate and mismatched files have no score.

## Blender

Download metric_render_check_blender_1.2.0.zip from the release. In Blender Preferences → Add-ons → menu → Install from Disk, select the intact ZIP and enable Metric Render Check. Tested with Blender 4.5.10. In Image Editor press N and open Metric. Choose two saved PNG, JPEG or WebP renders and click **Compare in Browser**. The add-on creates a temporary HTML containing both images in the Blender session folder. Keep it private. It does not render the scene or change geometry. Save Render Result to disk first. To package from source place blender_addon.py renamed to __init__.py, app.js, index.html and LICENSE in a metric_render_check folder and ZIP the folder.

### RU · Новые функции

Увеличивайте оба изображения кнопкой «+». Нажмите процент масштаба для сброса. После «Выровнять» проверьте сдвиг. Повторяйте «Выделить зону» для каждой согласованной правки. Кнопка «Метка» добавляет комментарий. В скачанном HTML заказчик может добавить метки и вернуть файл review.json. Нажмите «Загрузить отзывы» на той же паре. Список заменится. Для пакетной проверки выберите две группы файлов с совпадающими именами. CSV учитывает порог без сдвигов и исключений.

### UZ · Yangi imkoniyatlar

«+» ikki rasmni birgalikda kattalashtiradi. Tekislashdan keyin siljishni tekshiring. Bir nechta hudud belgilash mumkin. «Izoh» orqali belgi qo‘ying. Mijoz HTML faylda izohlar qo‘shib, review.json faylini qaytaradi. «Izohlarni yuklash» joriy izohlarni almashtiradi. Guruhli tekshiruvda bir xil nomli fayllar solishtiriladi. CSV hisobotida siljish va belgilangan hududlar hisobga olinmaydi.
