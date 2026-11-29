# KisanMitra + Gnani AI TTS Integration

This project integrates **Gnani AI Text-to-Speech** with the KisanMitra Progressive Web App to provide high-quality voice output in **Hindi, English, and Marathi** for farmer advisories.

## Overview

The KisanMitra app already had Web Speech API-based voice readout. This integration adds **Gnani AI TTS** which provides:

- **Natural-sounding Indian language voices** (Hindi, Marathi, English)
- **Timbre-v3.0 model** that supports all 10 Indian languages including the three requested
- **Professional voices** optimized for agricultural/farmer advisory context
- **Backend-secure API key usage** - the Gnani API key stays on the server

## Files Added/Modified

### New Files:
- `gnani_tts.py` - Python TTS utility module
- `backend.py` - Flask backend server (secure API key storage)
- `README.md` - This documentation

### Modified Files:
- `app.js` - Frontend integration with Gnani TTS fallback to Web Speech API
- `index.html` - Already had multilingual support (mr, hi, en)

## Prerequisites

### 1. Install Python Dependencies
```bash
pip install flask requests
# The gnani_tts.py uses requests for API calls
```

### 2. Run the Backend Server
```bash
python backend.py
```

The server will start at `http://localhost:5000` (or your configured host/port).

### 3. Verify the Server is Running
Visit:
- `http://localhost:5000/api/gnani/languages` - List supported languages
- `http://localhost:5000/api/gnani/voices` - Get recommended voices
- `http://localhost:5000/api/gnani/tts` - Test TTS synthesis

## API Key Security

**Important:** The Gnani AI API key is embedded in the backend Python file, NOT in the frontend JavaScript. This ensures:

- The API key is never exposed to app users
- The key is only used on your server
- Users can't extract the key from the frontend

The API key in this project: `vach_1ytE2CY5X2DIC1TbQZs33vZpWrNLM4X8b7On5mhP7mIXJornBlxZzqcppSqRKa8z6wgwgVliqzLxW1PO6xTQprafaB6sqmFK_ec2c9447ada99f6e777d8ee90259c291`

**For production:** Replace the API key in `backend.py` with your own key from [https://app.gnani.ai/voice/api-keys](https://app.gnani.ai/voice/api-keys)

## Language Support

The Gnani AI TTS supports these languages with their BCP-47 codes:

| Language | Code | Description |
|----------|------|-------------|
| English | `en-IN` | English language TTS |
| Marathi | `mr-IN` | मराठी भाषा |
| Hindi | `hi-IN` | हिन्दी भाषा |

### Recommended Voices (timbre-v3.0 model)

Each timbre-v3.0 voice can speak **all 10 languages**. Here are recommended voices for each:

- **English (`en-IN`)**: Pranav, Kaveri, Devika, Trupti
- **Hindi (`hi-IN`)**: Nalini, Bhavna, Yashvi, Urmila, Jwala
- **Marathi (`mr-IN`)**: Ishaan, Zahira, Anitasingh, Arko, Avinash

**Note:** In timbre-v3.0, you can use **any voice** with **any language** - the `language` parameter controls the accent/decode model, not the voice itself.

## Frontend Integration

The frontend (`app.js`) now includes:

1. **`window.gnaniTTS`** object with methods:
   - `synthesize(text, language, voice)` - Calls backend TTS
   - `getRecommendedVoices(languageCode)` - Get voice recommendations
   - `getMultilingualVoice()` - Get a voice that works across all languages

2. **Listen buttons** now try Gnani TTS first, then fall back to Web Speech API

3. **Automatic fallback** - If the backend is unavailable, the app uses the existing Web Speech API

## Running the Complete System

### Start the Backend:
```bash
cd /Users/nirajbhosle/Documents/kisanmitra
python backend.py
```

### Open the App:
Open `index.html` in a browser, or run a local server:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`

### Use the App:
1. Enter a pin-code or village name (e.g., "412108")
2. Click "Get Advisory"
3. Click the 🔊 (Listen) button on any action card to hear voice readout
4. Use the language toggle (English / हिन्दी / मराठी) to change languages

The listen button will:
1. Try Gnani AI TTS (if backend is running)
2. Fall back to Web Speech API if Gnani is unavailable

## API Endpoints

### POST /api/gnani/tts
Synthesize speech using Gnani AI.

**Request body:**
```json
{
  "text": "Your advisory text here",
  "language": "en-IN",  // or "hi-IN", "mr-IN"
  "voice": "Pranav"     // optional, timbre-v3.0 any voice works
}
```

**Response:** Audio WAV file

### GET /api/gnani/voices
Get recommended voices for each language.

### GET /api/gnani/languages
Get supported languages configuration.

## Customizing Voices

To use specific voices, modify the `synthesize` call in the frontend or the backend:

```javascript
// Example: Synthesize Hindi text with specific voice
window.gnaniTTS.synthesize(
  "धान की फसल के लिए मौसम अनुकूल है।",
  "hi-IN",
  "Nalini"  // Hindi voice from timbre-v2.5, or any voice for timbre-v3.0
);
```

For timbre-v3.0, you can use any voice with any language. Recommended starting voices:
- **Shivani** - Female, works well across all languages
- **Arko** - Male, deep authoritative baritone

## Troubleshooting

### Common Issues:

1. **"API key invalid" error**
   - Check the API key in `backend.py`
   - Ensure the key is active at [https://app.gnani.ai/voice/api-keys](https://app.gnani.ai/voice/api-keys)

2. **Audio not playing**
   - Check browser console for errors
   - Ensure the backend server is running
   - Fall back to Web Speech API works automatically

3. **Language not matching**
   - Verify the `language` parameter matches: `en-IN`, `hi-IN`, `mr-IN`
   - For timbre-v3.0, any voice works with any language

4. **Backend not starting**
   - Install Flask: `pip install flask`
   - Check Python version (3.6+ required)
   - Verify no port conflicts (change port in backend.py if needed)

## License

This integration is part of the KisanMitra project - open source climate and crop decision support for smallholder farmers.