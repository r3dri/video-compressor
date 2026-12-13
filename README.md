<div align="center">

# 🎬 Video Compressor

### Локальное сжатие видео прямо в браузере на FFmpeg.wasm

[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-blue?logo=github)](https://r3dri.github.io/Video-compressor/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Made with JavaScript](https://img.shields.io/badge/Made%20with-JavaScript-f7df1e?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![FFmpeg.wasm](https://img.shields.io/badge/FFmpeg-wasm-007808?logo=ffmpeg&logoColor=white)](https://ffmpegwasm.netlify.app/)

![Video Compressor Preview](preview.png)

**Ваше видео остаётся на вашем устройстве. Никаких серверов. Полная приватность.**

<div align="center">
  <a href="https://r3dri.github.io/Video-compressor/" target="_blank">
    <img src="https://img.shields.io/badge/_Открыть_приложение-007AFF?style=for-the-badge&logo=rocket&logoColor=white" alt="Открыть приложение">
  </a>
</div>

</div>

---

## 📖 О проекте

**Video Compressor** — это локальный браузерный инструмент для сжатия видео, который помогает:

- 📉 Уменьшить размер видеофайла перекодированием в H.264/AAC
- 📐 Понизить разрешение до 720p или 1080p с сохранением пропорций кадра
- 🔁 Скопировать исходные потоки без перекодирования и потери качества

Всё работает **полностью в вашем браузере** — видео никогда не покидает ваше устройство и не отправляется на сервер.

Интерфейс продолжает стилистику [Code Cleaner](https://r3dri.github.io/Code-cleaner/): Apple-like дизайн, тёмная и светлая темы, синие акценты, скруглённые панели, SVG-иконки и плавные анимации.

---

## Возможности

<table>
<tr>
<td width="50%">

### 🔒 Приватность
- 100% локальная обработка
- Видео не отправляется на сервер
- Ваши данные в безопасности

</td>
<td width="50%">

### 🎨 Современный UI
- Тёмная и светлая темы
- Apple-like дизайн
- Плавные анимации

</td>
</tr>
<tr>
<td width="50%">

### 🚀 Производительность
- Кодирование на FFmpeg.wasm прямо в браузере
- Режим копирования потоков без перекодирования
- Сохранение пропорций и ориентации кадра

</td>
<td width="50%">

### ⚙️ Гибкие настройки
- Выбор разрешения: 720p, 1080p, оригинал
- Степень сжатия от 0% до 100%
- Без апскейла исходного видео

</td>
</tr>
</table>

### Разрешение

1. **720p** — длинная сторона до 1280 px
2. **1080p** — длинная сторона до 1920 px
3. **Оригинал** — исходные размеры

Пропорции кадра сохраняются: вертикальные ролики остаются вертикальными, горизонтальные — горизонтальными. Апскейл не выполняется.

### Степень сжатия

1. **0%** — копирование исходных потоков без перекодирования и потери качества. В этом режиме разрешение не меняется
2. **1–100%** — перекодирование в H.264/AAC. Чем выше значение, тем агрессивнее сжатие и потенциально заметнее потеря качества

> [!NOTE]
> Процент задаёт агрессивность кодирования, а не гарантированное уменьшение размера на соответствующий процент. Итоговый размер зависит от исходного кодека, битрейта, разрешения, частоты кадров и содержимого.

---

## 🌍 Технологии и форматы

<div align="center">

### 💻 Стек

[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](#)
[![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)](#)
[![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css3&logoColor=white)](#)
[![FFmpeg](https://img.shields.io/badge/FFmpeg.wasm-007808?logo=ffmpeg&logoColor=white)](#)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?logo=webassembly&logoColor=white)](#)

### 🎞️ Выходной формат

[![H.264](https://img.shields.io/badge/Video-H.264-444444)](#)
[![AAC](https://img.shields.io/badge/Audio-AAC-444444)](#)

</div>

Поддерживаемые входные форматы зависят от кодеков, доступных в FFmpeg.wasm и вашем браузере.

---

## Использование

### Онлайн (через GitHub Pages)

1. Перейдите на [демо-страницу](https://r3dri.github.io/Video-compressor/)
2. Перетащите видео в зону загрузки или нажмите для выбора
3. Выберите разрешение и степень сжатия
4. Нажмите "Сжать видео"
5. Скачайте готовый файл

> [!IMPORTANT]
> Для первой загрузки FFmpeg требуется интернет-соединение и доступ к jsDelivr CDN. Само видео обрабатывается в браузере и не отправляется на сервер.

### Локально

```bash
# Клонируйте репозиторий
git clone https://github.com/r3dri/Video-compressor.git

# Запустите локальный сервер
cd Video-compressor
python -m http.server 8000
```

Откройте http://localhost:8000 в браузере. Запуск через `file://` не рекомендуется.

### Свой хостинг на GitHub Pages

Проект является статическим сайтом. Загрузите содержимое репозитория и включите GitHub Pages для нужной ветки/папки в настройках репозитория.

---

## ⚠️ Ограничения

- FFmpeg.wasm работает в рамках браузера, поэтому есть ограничения по оперативной памяти — очень большие файлы могут не обработаться
- Поддержка кодеков ограничена возможностями FFmpeg.wasm
- Скорость кодирования ниже, чем у нативного FFmpeg
