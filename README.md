# WhisperFlow

Speech-to-text dictation powered by Groq Whisper, triggered from your iPhone Action Button.

A personal, low-cost alternative to [WisprFlow](https://wisprflow.ai/) that runs as an iPhone Shortcut backed by a Netlify serverless function.

## Features

- **Fast transcription** via Groq Whisper Large v3
- **British English** spelling throughout
- **Custom dictionary** for your own terms, names, and acronyms
- **Meetings**: record or upload audio in the web app for a transcript, summary and action items
- **Action Button** — press and hold to dictate, text lands in your clipboard

## How It Works

```
iPhone Action Button → Shortcut records audio
  → POST to Netlify function
  → Groq Whisper (transcribe)
  → Clean text returned → copied to clipboard
```

## Setup

### 1. Deploy to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/xofvr/WhisperFlow)

Or deploy manually:
```bash
npm install
netlify deploy --prod
```

### 2. Set Environment Variables

In the Netlify dashboard (Site settings → Environment variables):

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | Your Groq API key from [console.groq.com](https://console.groq.com) |
| `WHISPERFLOW_KEYS` | Per-person access keys as `name:sha256` pairs, comma-separated. Run `npm run new-key -- <name>`: it prints the key to give that person and the entry to add here. Netlify only stores the fingerprint; delete an entry to revoke that person. |
| `WHISPERFLOW_SECRET` | *(Legacy, optional)* a single shared secret. Still accepted alongside `WHISPERFLOW_KEYS`. |

### 3. Create iPhone Shortcut

See [docs/shortcut-setup.md](docs/shortcut-setup.md) for the step-by-step guide.

### 4. Assign to Action Button

1. Open **Settings** on your iPhone
2. Tap **Action Button**
3. Swipe to **Shortcuts**
4. Select the **WhisperFlow** shortcut
5. Press and hold the Action Button — you'll feel a haptic tap when dictation starts

## API Reference

### `POST /api/transcribe`

**Headers:**
- `x-api-key`: Your personal key (or the legacy `WHISPERFLOW_SECRET`)

**Body** (JSON — recommended for Apple Shortcuts):

```json
{
  "audio": "<base64-encoded audio>"
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `audio` | Yes | Base64-encoded audio (m4a, mp3, wav, etc.) |

Also supports multipart/form-data and raw binary body (with params via query string).

**Response:** Plain text (the transcribed text).

### `POST /api/meeting`

Takes the same `x-api-key` header and audio formats, and returns JSON. What it does depends on `?action=`:

| Action | Body | Returns |
|--------|------|---------|
| `transcribe` | One audio chunk. Optional `&context=` takes the end of the previous chunk's transcript | `{ transcript }` |
| `summarize` | `{ "transcript": "..." }` | `{ transcript, summary, actionItems }` |
| *(none)* | One small audio file | `{ transcript, summary, actionItems }` |

The web app uses the first two to get long recordings past Netlify's request size limit.

## Custom Dictionary

Edit `config/dictionary.json` to add your own terms:

```json
{
  "terms": {
    "groq": "Groq",
    "mycompany": "MyCompany"
  },
  "promptHints": "UK English: we organised the programme. Groq, MyCompany"
}
```

- `terms`: Maps misspellings/variants to the correct form (applied after transcription)
- `promptHints`: Fed to Whisper's prompt parameter to bias vocabulary and spelling. Keep it short, as Whisper's prompt is capped at 224 tokens

Both endpoints read this file. Redeploy after editing it.

## Cost

- **Groq Whisper**: ~$0.11/hour of audio (~$0.001 per 30s dictation), plus a small amount for the LLM when you use edit commands or meeting summaries
- **Netlify**: Free tier (125k requests/month)
- **Effective cost**: Essentially free for personal use

## Security

- Groq API key is stored server-side only (never exposed to the client/Shortcut)
- Endpoint protected by `x-api-key` header
- Audio is sent to Groq for processing — do not use for sensitive/confidential content unless you trust Groq's data policies
