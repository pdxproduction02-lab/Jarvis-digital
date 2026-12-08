# JARVIS Digital V1.0

A mobile-first, local-first personal assistant prototype.

## Features in this first build
- Futuristic mobile dashboard
- Offline local commands for time/date, tasks, notes and study mode
- Tasks and notes stored in the browser's localStorage
- Voice input when supported by the browser
- Optional online Gemini response through a Vercel serverless function
- PWA shell caching for the app interface

## File structure

```text
jarvis-digital-v1/
├── api/
│   └── chat.js
├── index.html
├── styles.css
├── app.js
├── manifest.json
├── sw.js
└── README.md
```

## Deploy with GitHub + Vercel
1. Create a new GitHub repository named `jarvis-digital-v1`.
2. Upload the files and folders in this project to the repository root.
3. Import that repository into Vercel and deploy. No build command is required for this static frontend plus Vercel Function.
4. For online AI, create a Gemini API key separately and add these Vercel Environment Variables:
   - `GEMINI_API_KEY` = your private API key
   - `GEMINI_MODEL` = a currently supported Gemini model ID from Google's current API documentation
5. Redeploy after adding environment variables.

Never put the API key in `app.js`, `index.html`, GitHub, or any public frontend file.

## Offline behavior
The dashboard shell and local commands work after the first successful visit when the browser supports service workers. Local tasks and notes stay in that browser's local storage; they are not synced across devices.

## Voice behavior
The Web Speech API is browser-dependent. Some Android browsers use network speech recognition even when the assistant's local commands work offline. Voice input is not guaranteed offline in this version.

## Current limitations
- This is a prototype, not a full Android device manager.
- It does not read notifications, contacts, messages, or other app data.
- It does not execute system settings changes or send messages.
- The online chat endpoint currently sends each message independently; conversation history and authenticated user accounts are not implemented.
- Add authentication, rate limiting, stronger input controls and privacy review before public release.
