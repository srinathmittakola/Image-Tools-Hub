// ─── IMAGE TOOLS LIBRARY ───
// Canvas-based image processing for all tools

const ImageTools = {

  // Load image from File → returns {img, dataUrl, width, height, size}
  loadImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => resolve({
          img, dataUrl: e.target.result,
          width: img.naturalWidth, height: img.naturalHeight,
          size: file.size, name: file.name,
          type: file.type
        });
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // Convert image to specified mime type
  convert(imageData, targetMime, quality = 0.92) {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      // White background for JPG
      if (targetMime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL(targetMime, quality));
    });
  },

  // Resize image
  resize(imageData, newWidth, newHeight, maintainAspect = false) {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      let w = newWidth, h = newHeight;
      if (maintainAspect) {
        const ratio = Math.min(w / width, h / height);
        w = Math.round(width * ratio);
        h = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ dataUrl: canvas.toDataURL('image/png'), width: w, height: h });
    });
  },

  // Resize by percentage
  resizeByPercent(imageData, percent, targetMime = 'image/jpeg') {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      const w = Math.round(width * percent / 100);
      const h = Math.round(height * percent / 100);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      resolve({ dataUrl: canvas.toDataURL(targetMime, 0.9), width: w, height: h });
    });
  },

  // Compress image
  compress(imageData, quality = 0.7, targetMime = 'image/jpeg') {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (targetMime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL(targetMime, quality);
      // Estimate size from base64
      const base64 = dataUrl.split(',')[1];
      const size = Math.round((base64.length * 3) / 4);
      resolve({ dataUrl, size, width, height });
    });
  },

  // Rotate image
  rotate(imageData, degrees) {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      const rad = (degrees * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const newW = Math.round(width * cos + height * sin);
      const newH = Math.round(width * sin + height * cos);
      const canvas = document.createElement('canvas');
      canvas.width = newW; canvas.height = newH;
      const ctx = canvas.getContext('2d');
      ctx.translate(newW / 2, newH / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -width / 2, -height / 2);
      resolve(canvas.toDataURL('image/png'));
    });
  },

  // Crop image
  crop(imageData, x, y, w, h) {
    return new Promise(resolve => {
      const { img } = imageData;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      resolve(canvas.toDataURL('image/png'));
    });
  },

  // Basic background removal using edge detection (client-side approximation)
  removeBackground(imageData) {
    return new Promise(resolve => {
      const { img, width, height } = imageData;
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imagePixels = ctx.getImageData(0, 0, width, height);
      const data = imagePixels.data;

      // Sample corner colors as background
      const corners = [
        [0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1],
        [Math.floor(width / 2), 0], [0, Math.floor(height / 2)],
        [width - 1, Math.floor(height / 2)], [Math.floor(width / 2), height - 1]
      ];
      let bgR = 0, bgG = 0, bgB = 0;
      corners.forEach(([cx, cy]) => {
        const idx = (cy * width + cx) * 4;
        bgR += data[idx]; bgG += data[idx + 1]; bgB += data[idx + 2];
      });
      bgR = Math.round(bgR / corners.length);
      bgG = Math.round(bgG / corners.length);
      bgB = Math.round(bgB / corners.length);

      const threshold = 55;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const dist = Math.sqrt(
          Math.pow(r - bgR, 2) + Math.pow(g - bgG, 2) + Math.pow(b - bgB, 2)
        );
        if (dist < threshold) {
          data[i + 3] = Math.max(0, data[i + 3] - Math.round((1 - dist / threshold) * 255));
        }
      }
      ctx.putImageData(imagePixels, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    });
  },

  // Get data URL size in bytes
  dataUrlSize(dataUrl) {
    try {
      const base64 = dataUrl.split(',')[1];
      return Math.round((base64.length * 3) / 4);
    } catch(e) { return 0; }
  },

  // Convert dataUrl format
  changeFormat(dataUrl, targetMime, quality = 0.92) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (targetMime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL(targetMime, quality));
      };
      img.src = dataUrl;
    });
  },

  mimeToExt: {
    'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp',
    'image/gif': 'gif'
  },

  extToMime: {
    'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
    'webp': 'image/webp'
  }
};

// ─── SHARED UPLOAD SETUP ───
function setupUploadZone(zoneId, inputId, onLoad) {
  const zone = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  if (!zone || !input) return;

  zone.addEventListener('click', () => input.click());
  input.addEventListener('change', e => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  });
  zone.addEventListener('dragover', e => {
    e.preventDefault(); zone.classList.add('dragover');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  });

  function handleFile(file) {
    ImageTools.loadImage(file).then(data => {
      zone.style.display = 'none';
      document.getElementById('workspace')?.style && (document.getElementById('workspace').style.display = 'block');
      onLoad(data);
    });
  }
}

// ─── PROGRESS SIMULATION ───
function animateProgress(barId, duration = 1200, onComplete) {
  const bar = document.getElementById(barId);
  if (!bar) return;
  let width = 0;
  const step = 100 / (duration / 16);
  const id = setInterval(() => {
    width = Math.min(100, width + step * (Math.random() * 1.5 + 0.5));
    bar.style.width = width + '%';
    if (width >= 100) { clearInterval(id); if (onComplete) onComplete(); }
  }, 16);
}
