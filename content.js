// Slang Clarifier - Content Script

(function() {
  'use strict';

  const OVERLAY_ID = 'slang-clarifier-overlay';
  const SUBTITLE_ID = 'slang-clarifier-subtitle';

  let overlay = null;
  let subtitleElement = null;
  let hideTimeout = null;

  function injectScript() {
    if (document.getElementById('slang-clarifier-script')) return;

    const script = document.createElement('script');
    script.id = 'slang-clarifier-script';
    script.src = chrome.runtime.getURL('injected.js');
    (document.head || document.documentElement).appendChild(script);
  }

  function createOverlay() {
    if (document.getElementById(OVERLAY_ID)) {
      overlay = document.getElementById(OVERLAY_ID);
      subtitleElement = document.getElementById(SUBTITLE_ID);
      return;
    }

    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;

    subtitleElement = document.createElement('div');
    subtitleElement.id = SUBTITLE_ID;

    overlay.appendChild(subtitleElement);
    document.body.appendChild(overlay);
  }

  function updateSubtitle(text, type) {
    if (!overlay || !subtitleElement) createOverlay();

    if (hideTimeout) {
      clearTimeout(hideTimeout);
      hideTimeout = null;
    }

    const cleanText = text.trim();
    if (!cleanText) {
      overlay.classList.remove('visible');
      return;
    }

    subtitleElement.classList.remove('interim', 'final', 'correction');

    switch (type) {
      case 'interim':
        subtitleElement.classList.add('interim');
        subtitleElement.textContent = cleanText;
        break;
      case 'final':
        subtitleElement.classList.add('final');
        subtitleElement.textContent = cleanText;
        break;
      case 'correction':
        subtitleElement.classList.add('correction');
        subtitleElement.textContent = '';
        const indicator = document.createElement('span');
        indicator.className = 'correction-indicator';
        indicator.textContent = '💡';
        subtitleElement.appendChild(indicator);
        subtitleElement.appendChild(document.createTextNode(' ' + cleanText));
        break;
      default:
        subtitleElement.textContent = cleanText;
    }

    overlay.classList.add('visible');

    if (type === 'final' || type === 'correction') {
      hideTimeout = setTimeout(() => {
        overlay.classList.remove('visible');
      }, 8000);
    }
  }

  function sendToInjected(type, data = {}) {
    window.postMessage({
      source: 'slang-clarifier-content',
      type: type,
      ...data
    }, '*');
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== 'slang-clarifier-injected') return;

    const { type, text, displayType, error } = event.data;

    if (type === 'TRANSCRIPT') {
      updateSubtitle(text, displayType);
    } else if (type === 'ERROR') {
      updateSubtitle(`[${error}]`, 'interim');
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
      case 'START_RECOGNITION':
        sendToInjected('START', { apiKey: message.apiKey });
        sendResponse({ success: true });
        break;

      case 'STOP_RECOGNITION':
        sendToInjected('STOP');
        overlay?.classList.remove('visible');
        sendResponse({ success: true });
        break;

      default:
        sendResponse({ success: false });
    }
    return true;
  });

  createOverlay();
  injectScript();
})();
