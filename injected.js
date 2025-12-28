// Slang Clarifier - Injected Script (runs in page's MAIN world)

(function() {
  'use strict';

  if (window.__slangClarifierInjected) return;
  window.__slangClarifierInjected = true;

  let recognition = null;
  let isRecognizing = false;
  let groqApiKey = null;

  const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
  const GROQ_MODEL = 'llama-3.3-70b-versatile';

  const SYSTEM_PROMPT = `You are a slang translator. Analyze the input text and return ONLY a valid JSON object:
{"needs_correction": boolean, "corrected_text": string}

Rules:
- If standard English with no slang/idioms, set needs_correction to false.
- If it has slang (e.g., 'servo', 'arvo', 'brekkie'), set needs_correction to true and provide standard English.
- Return ONLY the JSON object.`;

  function sendToContentScript(type, data) {
    window.postMessage({
      source: 'slang-clarifier-injected',
      type: type,
      ...data
    }, '*');
  }

  function initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      sendToContentScript('ERROR', { error: 'Speech recognition not supported' });
      return null;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onstart = () => {
      isRecognizing = true;
      sendToContentScript('TRANSCRIPT', { text: '🎤 Listening...', displayType: 'interim' });
    };

    rec.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        sendToContentScript('TRANSCRIPT', { text: interim, displayType: 'interim' });
      }

      if (final) {
        sendToContentScript('TRANSCRIPT', { text: final, displayType: 'final' });
        clarifyWithGroq(final);
      }
    };

    rec.onerror = (event) => {
      if (event.error === 'not-allowed') {
        sendToContentScript('ERROR', { error: 'Microphone denied' });
        isRecognizing = false;
        return;
      }
      if (event.error === 'no-speech') return;

      if (isRecognizing && (event.error === 'network' || event.error === 'aborted')) {
        setTimeout(() => {
          if (isRecognizing && recognition) {
            try { recognition.start(); } catch(e) {}
          }
        }, 1000);
      }
    };

    rec.onend = () => {
      if (isRecognizing) {
        setTimeout(() => {
          if (isRecognizing && recognition) {
            try { recognition.start(); } catch(e) { isRecognizing = false; }
          }
        }, 100);
      }
    };

    return rec;
  }

  async function startRecognition(apiKey) {
    if (isRecognizing) return;

    groqApiKey = apiKey;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      window.__slangClarifierStream = stream;
    } catch (e) {
      sendToContentScript('ERROR', { error: 'Mic access denied' });
      return;
    }

    recognition = initRecognition();
    if (!recognition) return;

    try {
      recognition.start();
    } catch (e) {
      sendToContentScript('ERROR', { error: 'Failed to start recognition' });
    }
  }

  function stopRecognition() {
    isRecognizing = false;
    if (recognition) {
      try { recognition.stop(); } catch(e) {}
      recognition = null;
    }
    if (window.__slangClarifierStream) {
      window.__slangClarifierStream.getTracks().forEach(t => t.stop());
      window.__slangClarifierStream = null;
    }
  }

  async function clarifyWithGroq(text) {
    if (!groqApiKey || !text.trim()) return;

    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: text }
          ],
          temperature: 0.1,
          max_tokens: 200
        })
      });

      if (!response.ok) return;

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      if (!content) return;

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return;

      const result = JSON.parse(jsonMatch[0]);

      if (result.needs_correction && result.corrected_text) {
        sendToContentScript('TRANSCRIPT', {
          text: result.corrected_text,
          displayType: 'correction'
        });
      }
    } catch (e) {}
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (!event.data || event.data.source !== 'slang-clarifier-content') return;

    const { type, apiKey } = event.data;

    if (type === 'START') {
      startRecognition(apiKey);
    } else if (type === 'STOP') {
      stopRecognition();
    }
  });
})();
