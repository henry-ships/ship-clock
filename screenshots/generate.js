const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const WIDTH = 1280;
const HEIGHT = 800;

function createGradientBg(ctx) {
  // Dark gradient background
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, '#1a1a2e');
  gradient.addColorStop(1, '#16213e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  
  // Add subtle glow effects
  ctx.fillStyle = 'rgba(99, 102, 241, 0.1)';
  ctx.beginPath();
  ctx.arc(WIDTH * 0.2, HEIGHT * 0.8, 300, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(244, 63, 94, 0.1)';
  ctx.beginPath();
  ctx.arc(WIDTH * 0.8, HEIGHT * 0.2, 300, 0, Math.PI * 2);
  ctx.fill();
}

function drawPopup(ctx, x, y, data) {
  const w = 320;
  const h = data.compact ? 280 : 400;
  
  // Popup background
  ctx.fillStyle = '#1e1e2e';
  ctx.beginPath();
  ctx.roundRect(x - w/2, y - h/2, w, h, 16);
  ctx.fill();
  
  // Border
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
  
  let offsetY = y - h/2 + 30;
  
  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🚀 Ship Clock', x, offsetY);
  
  offsetY += 20;
  ctx.fillStyle = '#888888';
  ctx.font = '12px system-ui';
  ctx.fillText('accountability for builders', x, offsetY);
  
  // Big number
  offsetY += 70;
  ctx.fillStyle = data.color;
  ctx.font = `bold 96px system-ui`;
  ctx.fillText(data.days.toString(), x, offsetY);
  
  offsetY += 25;
  ctx.fillStyle = '#888888';
  ctx.font = '14px system-ui';
  ctx.fillText('days since last ship', x, offsetY);
  
  // Stats
  offsetY += 40;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.moveTo(x - w/2 + 20, offsetY);
  ctx.lineTo(x + w/2 - 20, offsetY);
  ctx.stroke();
  
  offsetY += 30;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui';
  ctx.fillText(data.totalShips.toString(), x - 60, offsetY);
  ctx.fillText(data.bestStreak.toString(), x + 60, offsetY);
  
  offsetY += 18;
  ctx.fillStyle = '#666666';
  ctx.font = '11px system-ui';
  ctx.fillText('TOTAL SHIPS', x - 60, offsetY);
  ctx.fillText('BEST STREAK', x + 60, offsetY);
  
  offsetY += 15;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.moveTo(x - w/2 + 20, offsetY);
  ctx.lineTo(x + w/2 - 20, offsetY);
  ctx.stroke();
  
  if (!data.compact) {
    // Quote
    offsetY += 30;
    ctx.fillStyle = '#666666';
    ctx.font = 'italic 12px system-ui';
    ctx.fillText(`"${data.quote}"`, x, offsetY);
    
    // Button
    offsetY += 35;
    const btnGradient = ctx.createLinearGradient(x - 130, offsetY, x + 130, offsetY);
    btnGradient.addColorStop(0, '#6366f1');
    btnGradient.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = btnGradient;
    ctx.beginPath();
    ctx.roundRect(x - 130, offsetY - 15, 260, 44, 10);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui';
    ctx.fillText('🚀 I Shipped Something!', x, offsetY + 7);
  }
  
  // Recent ships list
  if (data.recentShips) {
    offsetY += 40;
    ctx.fillStyle = '#666666';
    ctx.font = '11px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('RECENT SHIPS', x - 130, offsetY);
    
    data.recentShips.forEach((ship, i) => {
      offsetY += 25;
      ctx.fillStyle = '#cccccc';
      ctx.font = '13px system-ui';
      ctx.fillText(ship.name, x - 130, offsetY);
      ctx.fillStyle = '#666666';
      ctx.textAlign = 'right';
      ctx.fillText(ship.date, x + 130, offsetY);
      ctx.textAlign = 'left';
    });
    ctx.textAlign = 'center';
  }
}

function drawTagline(ctx, y, text1, text2) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px system-ui';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text1 + ' ', WIDTH/2 - 60, y);
  ctx.fillStyle = '#6366f1';
  ctx.fillText(text2, WIDTH/2 + 80, y);
}

function drawCaption(ctx, y, text) {
  ctx.textAlign = 'center';
  ctx.font = '18px system-ui';
  ctx.fillStyle = '#888888';
  ctx.fillText(text, WIDTH/2, y);
}

function drawBadge(ctx, x, y, text, color) {
  const w = text.length > 1 ? 24 : 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, w/2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = color === '#22c55e' ? '#000000' : '#ffffff';
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 4);
}

function drawToolbar(ctx, y) {
  const w = 280;
  const h = 56;
  ctx.fillStyle = '#3a3a4a';
  ctx.beginPath();
  ctx.roundRect(WIDTH/2 - w/2, y - h/2, w, h, 12);
  ctx.fill();
  
  // Dummy icons
  for (let i = 0; i < 5; i++) {
    const ix = WIDTH/2 - 100 + i * 50;
    if (i === 3) {
      // Ship Clock icon
      const gradient = ctx.createLinearGradient(ix - 16, y - 16, ix + 16, y + 16);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = '#555555';
    }
    ctx.beginPath();
    ctx.roundRect(ix - 16, y - 16, 32, 32, 4);
    ctx.fill();
    
    if (i === 3) {
      ctx.font = '14px system-ui';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('🚀', ix, y + 5);
      drawBadge(ctx, ix + 14, y - 14, '12', '#ef4444');
    }
  }
}

// Screenshot 1: Just Shipped (Green)
function screenshot1() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  
  createGradientBg(ctx);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Just shipped?', WIDTH/2 - 50, 160);
  ctx.fillStyle = '#6366f1';
  ctx.fillText('Log it.', WIDTH/2 + 100, 160);
  
  drawPopup(ctx, WIDTH/2, 420, {
    days: 0,
    color: '#22c55e',
    totalShips: 12,
    bestStreak: 5,
    quote: 'Real artists ship. — Steve Jobs'
  });
  
  drawCaption(ctx, 720, 'Reset the clock every time you launch');
  
  return canvas;
}

// Screenshot 2: Guilt Mode (Red)
function screenshot2() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  
  createGradientBg(ctx);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText("Time's ticking.", WIDTH/2 - 70, 160);
  ctx.fillStyle = '#6366f1';
  ctx.fillText('Ship something.', WIDTH/2 + 120, 160);
  
  drawPopup(ctx, WIDTH/2, 420, {
    days: 12,
    color: '#ef4444',
    totalShips: 8,
    bestStreak: 3,
    quote: 'Stop tweaking. Start shipping.'
  });
  
  drawCaption(ctx, 720, 'The redder it gets, the guiltier you feel');
  
  return canvas;
}

// Screenshot 3: Streak Tracking
function screenshot3() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  
  createGradientBg(ctx);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Track your', WIDTH/2 - 70, 140);
  ctx.fillStyle = '#6366f1';
  ctx.fillText('shipping streak', WIDTH/2 + 100, 140);
  
  drawPopup(ctx, WIDTH/2, 430, {
    days: 1,
    color: '#eab308',
    totalShips: 24,
    bestStreak: 7,
    quote: 'Done is better than perfect.',
    compact: true,
    recentShips: [
      { name: 'Landing page v2', date: 'Yesterday' },
      { name: 'Email sequence', date: '2 days ago' },
      { name: 'Pricing update', date: '3 days ago' }
    ]
  });
  
  drawCaption(ctx, 740, 'See your shipping history at a glance');
  
  return canvas;
}

// Screenshot 4: Badge Always Visible
function screenshot4() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  
  createGradientBg(ctx);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Always visible.', WIDTH/2 - 90, 140);
  ctx.fillStyle = '#6366f1';
  ctx.fillText('Always reminding you.', WIDTH/2 + 130, 140);
  
  drawToolbar(ctx, 220);
  
  drawPopup(ctx, WIDTH/2, 500, {
    days: 12,
    color: '#ef4444',
    totalShips: 8,
    bestStreak: 3,
    quote: 'Ship now, perfect later.',
    compact: true
  });
  
  drawCaption(ctx, 740, 'Badge counter sits in your toolbar');
  
  return canvas;
}

// Generate all screenshots
const screenshots = [screenshot1, screenshot2, screenshot3, screenshot4];

screenshots.forEach((fn, i) => {
  const canvas = fn();
  const buffer = canvas.toBuffer('image/png');
  const filename = path.join(__dirname, `screenshot-${i + 1}.png`);
  fs.writeFileSync(filename, buffer);
  console.log(`Created ${filename}`);
});

console.log('Done! All screenshots generated.');
