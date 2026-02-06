// Ship Clock - Background Service Worker

// Update badge on install
chrome.runtime.onInstalled.addListener(() => {
  updateBadge();
  // Set up daily alarm to update badge
  chrome.alarms.create('updateBadge', { periodInMinutes: 60 });
});

// Update badge on alarm
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updateBadge') {
    updateBadge();
  }
});

// Update badge on startup
chrome.runtime.onStartup.addListener(() => {
  updateBadge();
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateBadge') {
    updateBadge();
  }
});

async function updateBadge() {
  const data = await chrome.storage.local.get(['lastShipDate', 'ships']);
  
  if (!data.lastShipDate) {
    // No ships yet
    chrome.action.setBadgeText({ text: '?' });
    chrome.action.setBadgeBackgroundColor({ color: '#6B7280' });
    return;
  }
  
  const lastShip = new Date(data.lastShipDate);
  const now = new Date();
  const diffTime = Math.abs(now - lastShip);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  chrome.action.setBadgeText({ text: diffDays.toString() });
  
  // Color based on days
  if (diffDays === 0) {
    chrome.action.setBadgeBackgroundColor({ color: '#10B981' }); // Green - shipped today!
  } else if (diffDays <= 3) {
    chrome.action.setBadgeBackgroundColor({ color: '#F59E0B' }); // Yellow - getting stale
  } else if (diffDays <= 7) {
    chrome.action.setBadgeBackgroundColor({ color: '#F97316' }); // Orange - ship something!
  } else {
    chrome.action.setBadgeBackgroundColor({ color: '#EF4444' }); // Red - danger zone
  }
}
