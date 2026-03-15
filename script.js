
// ─── HAMBURGER ───
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// ─── SMOOTH SCROLL FOR CTAs ───
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ─── TOOL CARD ANIMATIONS ───
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('fade-in'), i * 60);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.tool-card').forEach(card => {
  card.style.opacity = '0';
  observer.observe(card);
});

// ─── HISTORY SYSTEM ───
const HISTORY_KEY = 'imgtools_history';

function saveToHistory(dataUrl, toolName) {
  try {
    let history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    history.unshift({ dataUrl, toolName, ts: Date.now() });
    history = history.slice(0, 12);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) { }
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch (e) { return []; }
}

function renderHistory(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const history = loadHistory();
  if (!history.length) { container.parentElement.style.display = 'none'; return; }
  container.innerHTML = history.map(item => `
    <div class="history-item" title="${item.toolName}">
      <img src="${item.dataUrl}" alt="${item.toolName}">
    </div>
  `).join('');
}

// ─── FORMAT BYTES ───
function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// ─── DOWNLOAD HELPER ───
function downloadImage(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

// ─── TEST ADS VISUALIZER ───
// window.addEventListener('load', () => {
//   document.querySelectorAll('.ad-container').forEach(container => {
//     // Check if AdSense iframe was loaded after 2 seconds
//     setTimeout(() => {
//       const ins = container.querySelector('ins');
//       // AdSense leaves the ins tag completely empty if it fails to serve an ad
//       if (ins && ins.innerHTML.trim() === '') {
//         let text = "Test Ad";
//         if (container.classList.contains('ad-banner-size')) text = "Banner Ad (728x90)";
//         if (container.classList.contains('ad-native-small')) text = "Small Native Ad";
//         if (container.classList.contains('ad-native-big')) text = "Big Native Ad";

//         ins.style.display = "flex";
//         ins.style.alignItems = "center";
//         ins.style.justifyContent = "center";
//         ins.style.flexDirection = "column";
//         ins.style.background = "rgba(93, 173, 226, 0.05)";
//         ins.style.border = "1px dashed rgba(93, 173, 226, 0.5)";
//         ins.style.borderRadius = "8px";
//         ins.style.color = "#5dade2";
//         ins.style.fontFamily = "'Nunito', sans-serif";
//         ins.style.fontWeight = "700";
//         ins.style.letterSpacing = "0.5px";
//         ins.style.width = "100%";
//         ins.style.height = "100%";
//         ins.style.minHeight = container.classList.contains('ad-banner-size') ? "90px" : "250px";
//         ins.innerHTML = `<span style="font-size:1.8rem;margin-bottom:0.5rem">📢</span><span>${text}</span>`;
//       }
//     }, 2000);
//   });
// });
