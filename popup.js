// Slang Clarifier - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('apiKey');
  const toggleVisibilityBtn = document.getElementById('toggleVisibility');
  const eyeIcon = document.getElementById('eyeIcon');
  const saveKeyBtn = document.getElementById('saveKey');
  const keyStatus = document.getElementById('keyStatus');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');

  let isCapturing = false;

  async function loadApiKey() {
    const { groqApiKey } = await chrome.storage.local.get('groqApiKey');
    if (groqApiKey) {
      apiKeyInput.value = groqApiKey;
      showKeyStatus('API key loaded', 'success');
    }
  }

  async function saveApiKey() {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) {
      showKeyStatus('Please enter an API key', 'error');
      return;
    }

    if (!apiKey.startsWith('gsk_')) {
      showKeyStatus('Invalid key (should start with gsk_)', 'error');
      return;
    }

    await chrome.storage.local.set({ groqApiKey: apiKey });
    showKeyStatus('API key saved!', 'success');
  }

  function showKeyStatus(message, type) {
    keyStatus.textContent = message;
    keyStatus.className = `status-text ${type}`;
    setTimeout(() => {
      keyStatus.textContent = '';
      keyStatus.className = 'status-text';
    }, 3000);
  }

  function toggleKeyVisibility() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      eyeIcon.textContent = '🙈';
    } else {
      apiKeyInput.type = 'password';
      eyeIcon.textContent = '👁️';
    }
  }

  function updateUI(capturing) {
    isCapturing = capturing;
    if (capturing) {
      statusDot.classList.add('active');
      statusText.textContent = 'Listening...';
      startBtn.disabled = true;
      stopBtn.disabled = false;
    } else {
      statusDot.classList.remove('active');
      statusText.textContent = 'Ready';
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }
  }

  async function startCapture() {
    const { groqApiKey } = await chrome.storage.local.get('groqApiKey');
    if (!groqApiKey) {
      showKeyStatus('Please save your API key first', 'error');
      return;
    }

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) {
      showKeyStatus('No active tab found', 'error');
      return;
    }

    const url = tab.url || '';
    const supportedSites = [
      'meet.google.com',
      'zoom.us',
      'youtube.com',
      'teams.microsoft.com',
      'discord.com',
      'twitch.tv'
    ];
    if (!supportedSites.some(site => url.includes(site))) {
      showKeyStatus('Open a supported site first', 'error');
      return;
    }

    statusText.textContent = 'Starting...';
    startBtn.disabled = true;

    const response = await chrome.runtime.sendMessage({
      type: 'START_CAPTURE',
      tabId: tab.id
    });

    if (response.success) {
      updateUI(true);
    } else {
      showKeyStatus(response.error || 'Failed to start', 'error');
      updateUI(false);
    }
  }

  async function stopCapture() {
    statusText.textContent = 'Stopping...';
    stopBtn.disabled = true;

    const response = await chrome.runtime.sendMessage({
      type: 'STOP_CAPTURE'
    });

    if (response.success) {
      updateUI(false);
    } else {
      showKeyStatus(response.error || 'Failed to stop', 'error');
    }
  }

  async function checkStatus() {
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATUS' });
    updateUI(response.isCapturing);
  }

  saveKeyBtn.addEventListener('click', saveApiKey);
  toggleVisibilityBtn.addEventListener('click', toggleKeyVisibility);
  startBtn.addEventListener('click', startCapture);
  stopBtn.addEventListener('click', stopCapture);
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveApiKey();
  });

  await loadApiKey();
  await checkStatus();
});
