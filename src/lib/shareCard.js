// Draws the 1080x1350 share image (FR-10) and shares or downloads it.

export const BAND_COLORS = {
  excellent: '#3DDC97',
  good: '#5AA9FF',
  fair: '#FFC857',
  poor: '#FF6B6B',
};

export async function drawShareCard({ city, score, band, condition, temp }) {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const color = BAND_COLORS[band.key];

  if (document.fonts?.ready) await document.fonts.ready;
  const display = '"Space Grotesk", system-ui, sans-serif';
  const body = 'Inter, system-ui, sans-serif';

  // Background
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B1026');
  bg.addColorStop(1, '#1C2757');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 640, 40, W / 2, 640, 560);
  glow.addColorStop(0, hexA(color, 0.28));
  glow.addColorStop(1, hexA(color, 0));
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  g.textAlign = 'center';
  g.fillStyle = '#E8ECF8';

  // Brand
  g.font = `700 44px ${display}`;
  g.fillText('SkyCred', W / 2, 130);
  g.font = `500 30px ${body}`;
  g.fillStyle = '#9AA6C8';
  g.fillText("The sky's score for today", W / 2, 180);

  // City
  g.fillStyle = '#FFFFFF';
  g.font = `600 72px ${display}`;
  g.fillText(city, W / 2, 330);
  g.font = `400 36px ${body}`;
  g.fillStyle = '#B7C0DD';
  g.fillText(`${Math.round(temp)}°C · ${condition}`, W / 2, 390);

  // Gauge
  const cx = W / 2;
  const cy = 820;
  const r = 320;
  g.lineCap = 'round';
  g.lineWidth = 44;
  g.strokeStyle = 'rgba(255,255,255,0.1)';
  g.beginPath();
  g.arc(cx, cy, r, Math.PI, 2 * Math.PI);
  g.stroke();
  const frac = (score - 300) / 600;
  g.strokeStyle = color;
  g.beginPath();
  g.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * Math.max(0.01, frac));
  g.stroke();

  g.fillStyle = '#FFFFFF';
  g.font = `700 210px ${display}`;
  g.fillText(String(score), cx, cy - 40);
  g.font = `600 52px ${display}`;
  g.fillStyle = color;
  g.fillText(`${band.emoji}  ${band.label}`, cx, cy + 50);

  g.fillStyle = '#E8ECF8';
  g.font = `500 44px ${body}`;
  g.fillText(band.mood, cx, 1010);

  g.font = `400 28px ${body}`;
  g.fillStyle = '#7F8AAE';
  g.fillText('300 – 900 · Not a real credit score, just vibes', cx, 1230);
  g.fillText(location.host, cx, 1280);

  return new Promise((resolve) => c.toBlob(resolve, 'image/png'));
}

/** Returns 'native' or 'download' depending on what the browser supports. */
export async function shareOrDownload(blob, fileName, text) {
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title: 'SkyCred' });
      return 'native';
    } catch (err) {
      if (err?.name === 'AbortError') return 'native';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'download';
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
