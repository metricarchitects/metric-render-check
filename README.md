# Metric Render Check

Offline architectural image comparison. Open index.html in a modern desktop browser. No build, dependencies, analytics or network requests.

1. Replace both demo images using A (original) and B (revision). Use aligned renders of equal dimensions. PNG, JPEG or WebP up to 17 MP and 16384 px per side.
2. Drag the slider or switch to Differences. Red pixels exceed the RGB threshold in at least one channel (0–255). Transparency is composited over white.
3. Draw one allowed rectangle to exclude it from both counts. Match = 100 × unchanged pixels / evaluated pixels. An empty evaluation area shows a dash.
4. Use Print and choose Save as PDF for the difference map. Check filenames before sharing.

Pixel differences include camera shifts, lighting, compression and noise. The tool does not identify objects or automatically align images. Large images require substantial browser memory.

## Быстрый старт

Откройте index.html, замените оба примера своими рендерами одинакового размера. Выберите «Выделить зону» и обведите допустимую правку. Красным отмечаются изменения вне зоны. Для отчёта выберите сохранение в PDF в окне печати.

## Boshlash

index.html faylini oching. A va B uchun bir xil o‘lchamdagi rasmlarni tanlang. Ruxsat etilgan hududni belgilang. Tashqaridagi farqlar qizil rangda ko‘rsatiladi.

## Smoke test

At threshold 24 draw a rectangle around only the demo sign. The missing vertical window bar to its right should remain red. At threshold 255 the difference count should be zero.

MIT License
