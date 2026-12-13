(() => {
'use strict';
const $ = id => document.getElementById(id);
const fileInput = $('fileInput'), dropZone = $('dropZone'), dropZoneInner = $('dropZoneInner'), workspace = $('workspace');
let sourceFile = null, videoURL = null, outputURL = null, ffmpeg = null, ffmpegLoaded = false, fetchFileFn = null, resolution = '720', lastProgress = 0;
const formatSize = bytes => { if (!bytes) return '0 Б'; const units=['Б','КБ','МБ','ГБ']; const i=Math.min(Math.floor(Math.log(bytes)/Math.log(1024)),3); return `${(bytes/1024**i).toFixed(i?2:0)} ${units[i]}`; };

function applyTheme(theme) {
    const dark = theme !== 'light';
    document.documentElement.classList.toggle('dark', dark);
    $('themeToggle').setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    $('themeToggle').title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = dark ? '#000000' : '#f5f5f7';
}
let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('theme') || 'dark'; } catch (_) {}
applyTheme(savedTheme);
$('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (_) {}
});

function showError(message) { $('error').textContent = message; $('error').classList.remove('hidden'); }
function clearError() { $('error').textContent = ''; $('error').classList.add('hidden'); }
function cleanupURLs() {
    if (videoURL) URL.revokeObjectURL(videoURL);
    if (outputURL) URL.revokeObjectURL(outputURL);
    videoURL = null; outputURL = null;
}
function openFilePicker() {
    try {
        if (typeof fileInput.showPicker === 'function') fileInput.showPicker();
        else fileInput.click();
    } catch (_) { fileInput.click(); }
}
$('chooseBtn').addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); openFilePicker(); });
dropZoneInner.addEventListener('click', event => {
    if (event.target.closest('button') || event.target.closest('a')) return;
    openFilePicker();
});
fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) loadVideo(file);
});

['dragenter','dragover'].forEach(type => dropZone.addEventListener(type, event => {
    event.preventDefault(); event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    dropZone.classList.add('active');
}));
['dragleave','dragend'].forEach(type => dropZone.addEventListener(type, event => {
    event.preventDefault();
    if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('active');
}));
dropZone.addEventListener('drop', event => {
    event.preventDefault(); event.stopPropagation(); dropZone.classList.remove('active');
    const files = event.dataTransfer && event.dataTransfer.files;
    if (files && files.length) loadVideo(files[0]);
});
window.addEventListener('dragover', event => event.preventDefault());
window.addEventListener('drop', event => { if (!dropZone.contains(event.target)) event.preventDefault(); });

function loadVideo(file) {
    clearError();
    if (!file.type.startsWith('video/') && !/\.(mkv|avi|mov|mp4|webm|m4v|mpeg|mpg|ogv|3gp)$/i.test(file.name)) {
        showError('Похоже, это не видеофайл. Выберите видео в поддерживаемом формате.'); return;
    }
    cleanupURLs(); sourceFile = file; videoURL = URL.createObjectURL(file);
    const video = $('videoPreview');
    video.pause(); video.src = videoURL; video.load();
    $('fileInfo').textContent = `${file.name} · ${formatSize(file.size)}`;
    $('dimensions').textContent = 'Определяем разрешение видео…';
    $('workspace').classList.remove('hidden'); $('workspace').classList.add('flex');
    dropZone.classList.add('hidden'); $('result').classList.add('hidden'); $('statusArea').classList.add('hidden');
    video.onloadedmetadata = () => {
        $('dimensions').textContent = `Разрешение: ${video.videoWidth} × ${video.videoHeight} px · ${video.videoWidth >= video.videoHeight ? 'горизонтальное' : 'вертикальное'} видео`;
    };
    video.onerror = () => { $('dimensions').textContent = 'Предпросмотр недоступен для этого формата. FFmpeg всё ещё может попробовать обработать файл.'; };
    fileInput.value = '';
}
$('removeBtn').addEventListener('click', () => {
    cleanupURLs(); sourceFile = null;
    const video = $('videoPreview'); video.pause(); video.removeAttribute('src'); video.load();
    workspace.classList.add('hidden'); workspace.classList.remove('flex'); dropZone.classList.remove('hidden');
    $('statusArea').classList.add('hidden'); $('result').classList.add('hidden'); clearError();
});

document.querySelectorAll('[data-resolution]').forEach(button => button.addEventListener('click', () => {
    resolution = button.dataset.resolution;
    document.querySelectorAll('[data-resolution]').forEach(item => {
        const selected = item === button; item.classList.toggle('selected', selected); item.setAttribute('aria-pressed', String(selected));
    });
}));
function updateCompressionHint() {
    const value = Number($('compression').value); $('compressionValue').textContent = value;
    $('compressionHint').textContent = value === 0 ? '0%: исходные аудио- и видеопотоки копируются без перекодирования.' : value < 25 ? 'Лёгкое сжатие — приоритет качества.' : value < 70 ? 'Баланс размера файла и качества.' : value < 90 ? 'Сильное сжатие — возможна заметная потеря деталей.' : 'Максимальное сжатие — качество может существенно снизиться.';
}
$('compression').addEventListener('input', updateCompressionHint);
$('resetBtn').addEventListener('click', () => {
    $('compression').value = 50; updateCompressionHint(); resolution = '720';
    document.querySelectorAll('[data-resolution]').forEach(button => { const selected = button.dataset.resolution === '720'; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); });
});

function setProgress(percent, message) {
    $('statusArea').classList.remove('hidden'); $('statusArea').classList.add('flex');
    $('progressBar').style.width = `${percent}%`; $('progressText').textContent = `${Math.round(percent)}%`; $('statusText').textContent = message;
}
const VENDOR = 'vendor/';
const localURL = path => new URL(VENDOR + path, document.baseURI).href;
let ffmpegLoading = null;
async function getFFmpeg() {
    if (ffmpegLoaded) return { engine: ffmpeg, fetchFile: fetchFileFn };
    if (!ffmpegLoading) ffmpegLoading = loadFFmpeg().finally(() => { ffmpegLoading = null; });
    return ffmpegLoading;
}
async function loadFFmpeg() {
    $('statusNote').textContent = 'Загружаем движок FFmpeg. При первом запуске это может занять некоторое время…';
    // FFmpeg и воркер лежат в репозитории (тот же origin), иначе браузер блокирует создание Worker с чужого домена (CDN).
    let FFmpegClass;
    const entry = localURL('ffmpeg/ffmpeg/index.js');
    try {
        ({ FFmpeg: FFmpegClass } = await import(entry));
    } catch (error) {
        throw new Error('не удалось загрузить ' + entry + ' — проверьте, что файл есть в репозитории и открывается в браузере (' + (error && error.message ? error.message : error) + ')');
    }
    const instance = new FFmpegClass();
    instance.on('log', ({ message }) => { $('statusNote').textContent = message.slice(0, 220); });
    instance.on('progress', ({ progress }) => {
        const value = Math.max(lastProgress, Math.min(99, Math.round(progress * 100)));
        lastProgress = value; $('progressBar').style.width = `${value}%`; $('progressText').textContent = `${value}%`; $('statusText').textContent = 'Кодирование видео…';
    });
    await instance.load({
        coreURL: localURL('ffmpeg/core/ffmpeg-core.js'),
        wasmURL: localURL('ffmpeg/core/ffmpeg-core.wasm')
    });
    ffmpeg = instance; fetchFileFn = async file => new Uint8Array(await file.arrayBuffer()); ffmpegLoaded = true;
    return { engine: ffmpeg, fetchFile: fetchFileFn };
}
function scaledDimensions(width, height, maxLongEdge) {
    if (!width || !height) throw new Error('Не удалось определить разрешение видео.');
    const longEdge = Math.max(width, height);
    const scale = maxLongEdge ? Math.min(1, maxLongEdge / longEdge) : 1;
    // libx264/yuv420p expects even dimensions. Aspect ratio is retained to within one pixel.
    return [Math.max(2, Math.floor(width * scale / 2) * 2), Math.max(2, Math.floor(height * scale / 2) * 2)];
}
$('compressBtn').addEventListener('click', async () => {
    if (!sourceFile) return;
    const button = $('compressBtn'); button.disabled = true; button.textContent = 'Обработка…';
    clearError(); $('result').classList.add('hidden'); lastProgress = 0; setProgress(1, 'Подготовка FFmpeg…');
    let inputName = null, outputName = null, engine = null;
    try {
        const loaded = await getFFmpeg(); engine = loaded.engine;
        const extension = (sourceFile.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
        inputName = `source.${extension}`;
        const amount = Number($('compression').value), passthrough = amount === 0;
        const outputExtension = passthrough ? extension : 'mp4'; outputName = `compressed.${outputExtension}`;
        setProgress(2, 'Читаем исходный файл…'); await engine.writeFile(inputName, await loaded.fetchFile(sourceFile));
        const args = ['-i', inputName];
        if (passthrough) {
            args.push('-map', '0', '-c', 'copy', '-map_metadata', '0');
        } else {
            const maxLongEdge = resolution === '720' ? 1280 : resolution === '1080' ? 1920 : 0;
            const video = $('videoPreview');
            const [width, height] = scaledDimensions(video.videoWidth, video.videoHeight, maxLongEdge);
            if (resolution !== 'original') args.push('-vf', `scale=${width}:${height}`);
            const crf = Math.round(18 + amount * 0.22);
            const audioBitrate = Math.round(160 - amount * 1.12);
            // Map the primary video and optional audio only; this avoids unsupported subtitle/data streams breaking MP4 output.
            args.push('-map', '0:v:0', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', `${audioBitrate}k`, '-movflags', '+faststart');
        }
        args.push(outputName); setProgress(4, 'Кодирование видео…'); await engine.exec(args);
        const data = await engine.readFile(outputName);
        const blob = new Blob([data], { type: passthrough ? (sourceFile.type || 'application/octet-stream') : 'video/mp4' });
        if (outputURL) URL.revokeObjectURL(outputURL); outputURL = URL.createObjectURL(blob);
        $('downloadBtn').href = outputURL; $('downloadBtn').download = `${sourceFile.name.replace(/\.[^.]+$/, '')}-compressed.${outputExtension}`;
        $('oldSize').textContent = formatSize(sourceFile.size); $('newSize').textContent = formatSize(blob.size);
        const difference = (1 - blob.size / sourceFile.size) * 100;
        $('savedInfo').textContent = difference >= 0 ? `Экономия места: ${difference.toFixed(1)}%.` : `Файл стал больше на ${Math.abs(difference).toFixed(1)}% — такое возможно для коротких или уже сжатых видео.`;
        $('result').classList.remove('hidden'); $('result').classList.add('flex'); setProgress(100, 'Обработка завершена');
        $('statusNote').textContent = passthrough ? 'Потоки скопированы без перекодирования. Выбранное разрешение при 0% не применяется.' : 'Готово. Исходный файл не изменён.';
    } catch (error) {
        console.error(error);
        showError(`Не удалось обработать видео: ${error && error.message ? error.message : error}. Если ошибка повторяется, откройте консоль браузера (F12) или попробуйте файл меньшего размера.`);
        $('statusText').textContent = 'Ошибка обработки';
    } finally {
        if (engine) {
            if (inputName) { try { await engine.deleteFile(inputName); } catch (_) {} }
            if (outputName) { try { await engine.deleteFile(outputName); } catch (_) {} }
        }
        button.disabled = false; button.textContent = 'Сжать видео';
    }
});

document.querySelectorAll('.faq-question').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('.faq-item'); const shouldOpen = !item.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(other => { other.classList.remove('active'); other.querySelector('.faq-question').setAttribute('aria-expanded', 'false'); });
    if (shouldOpen) { item.classList.add('active'); button.setAttribute('aria-expanded', 'true'); }
}));
updateCompressionHint();
})();