# Slang Clarifier

A Chrome extension that provides real-time subtitle overlay with AI-powered slang and idiom clarification.

## Features

- Real-time speech-to-text using Web Speech API
- AI-powered slang/idiom translation via Groq API (Llama 3.3)
- Works on Google Meet, Zoom, YouTube, Microsoft Teams, Discord, and Twitch
- Visual subtitle overlay with different states (interim, final, correction)

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select this folder
5. The extension icon will appear in your toolbar

## Setup

1. Get a free API key from [Groq Console](https://console.groq.com/keys)
2. Click the extension icon
3. Paste your API key and click "Save Key"

## Usage

1. Open a supported site (Meet, Zoom, YouTube, Teams, Discord, or Twitch)
2. Click the extension icon
3. Click "Start Capture"
4. Allow microphone access when prompted
5. Speak - your speech will appear as subtitles
6. Slang/idioms are automatically clarified with a lightbulb indicator

## Subtitle States

- **Grey (interim)**: Speech being recognized
- **White (final)**: Finalized transcription
- **Gold with lightbulb**: AI-clarified slang/idiom

## Supported Sites

- Google Meet
- Zoom
- YouTube
- Microsoft Teams
- Discord
- Twitch

## Requirements

- Chrome browser (v116+)
- Microphone access
- Groq API key (free tier available)

## Privacy

- Audio is processed locally via Web Speech API
- Only finalized text is sent to Groq for slang detection
- No data is stored or logged

## License

MIT
