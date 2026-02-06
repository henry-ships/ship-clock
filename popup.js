// Ship Clock - Popup Script

const MOTIVATIONAL_QUOTES = [
  "Ship it before it's perfect.",
  "Done is better than perfect.",
  "Real artists ship. — Steve Jobs",
  "If you're not embarrassed, you launched too late.",
  "Ship early, ship often.",
  "The best time to ship was yesterday.",
  "Your users don't care about your code.",
  "Perfection is the enemy of progress.",
  "Stop tweaking. Start shipping.",
  "Nobody cares. Ship it anyway."
];

document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  setupEventListeners();
  showMotivationalQuote();
});

async function loadData() {
  const data = await chrome.storage.local.get(['lastShipDate', 'ships', 'longestStreak']);
  
  const ships = data.ships || [];
  const longestStreak = data.longestStreak || 0;
  
  // Update total ships
  document.getElementById('totalShips').textContent = ships.length;
  document.getElementById('longestStreak').textContent = longestStreak;
  
  // Update day counter
  if (data.lastShipDate) {
    const lastShip = new Date(data.lastShipDate);
    const now = new Date();
    const diffTime = Math.abs(now - lastShip);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const dayCountEl = document.getElementById('dayCount');
    const dayLabelEl = document.getElementById('dayLabel');
    
    dayCountEl.textContent = diffDays;
    dayCountEl.className = 'days ' + getDayColor(diffDays);
    
    if (diffDays === 0) {
      dayLabelEl.textContent = "You shipped today! 🎉";
    } else if (diffDays === 1) {
      dayLabelEl.textContent = "day since your last ship";
    } else {
      dayLabelEl.textContent = "days since your last ship";
    }
  }
  
  // Update ship list
  renderShipList(ships);
}

function getDayColor(days) {
  if (days === 0) return 'green';
  if (days <= 3) return 'yellow';
  if (days <= 7) return 'orange';
  return 'red';
}

function renderShipList(ships) {
  const listEl = document.getElementById('shipList');
  
  if (ships.length === 0) {
    listEl.innerHTML = '<div class="empty-state">No ships yet. What are you waiting for?</div>';
    return;
  }
  
  // Show last 5 ships, most recent first
  const recentShips = ships.slice(-5).reverse();
  
  listEl.innerHTML = recentShips.map(ship => {
    const date = new Date(ship.date);
    const dateStr = formatDate(date);
    return `
      <div class="ship-item">
        <span class="name">${escapeHtml(ship.name)}</span>
        <span class="date">${dateStr}</span>
      </div>
    `;
  }).join('');
}

function formatDate(date) {
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function setupEventListeners() {
  const shipBtn = document.getElementById('shipBtn');
  const shipInput = document.getElementById('shipInput');
  
  shipBtn.addEventListener('click', handleShip);
  
  shipInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleShip();
    }
  });
}

async function handleShip() {
  const shipInput = document.getElementById('shipInput');
  const shipName = shipInput.value.trim();
  
  if (!shipName) {
    shipInput.focus();
    shipInput.style.borderColor = '#EF4444';
    setTimeout(() => {
      shipInput.style.borderColor = '#334155';
    }, 1000);
    return;
  }
  
  const data = await chrome.storage.local.get(['ships', 'longestStreak', 'currentStreak', 'lastShipDate']);
  
  const ships = data.ships || [];
  let longestStreak = data.longestStreak || 0;
  let currentStreak = data.currentStreak || 0;
  
  // Calculate streak
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (data.lastShipDate) {
    const lastShip = new Date(data.lastShipDate);
    const lastShipDay = new Date(lastShip.getFullYear(), lastShip.getMonth(), lastShip.getDate());
    const diffDays = Math.floor((today - lastShipDay) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Already shipped today, just add to log
    } else if (diffDays === 1) {
      // Shipped yesterday, streak continues
      currentStreak++;
    } else {
      // Streak broken
      currentStreak = 1;
    }
  } else {
    // First ship ever
    currentStreak = 1;
  }
  
  // Update longest streak
  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }
  
  // Add ship to list
  ships.push({
    name: shipName,
    date: now.toISOString()
  });
  
  // Save data
  await chrome.storage.local.set({
    ships: ships,
    lastShipDate: now.toISOString(),
    currentStreak: currentStreak,
    longestStreak: longestStreak
  });
  
  // Tell background to update badge
  chrome.runtime.sendMessage({ action: 'updateBadge' });
  
  // Clear input
  shipInput.value = '';
  
  // Reload data
  await loadData();
  
  // Celebrate!
  celebrate();
}

function celebrate() {
  const btn = document.getElementById('shipBtn');
  btn.textContent = '🎉 Shipped!';
  btn.style.background = 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)';
  
  setTimeout(() => {
    btn.textContent = '🚢 I Shipped!';
    btn.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
  }, 1500);
}

function showMotivationalQuote() {
  const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  document.getElementById('motivational').textContent = `"${quote}"`;
}
