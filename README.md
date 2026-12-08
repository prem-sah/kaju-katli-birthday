# Kaju katli — Birthday Surprise ♡

A romantic, rose-pink, responsive birthday microsite for Kaju katli, made with React, Vite and CSS. It includes an envelope intro, English + Nepali letter, memory carousel, personal photo gallery, audio file playback, interactive flower wishes, and a final birthday note.

## 1. Run locally on your Mac

Install Node.js LTS from https://nodejs.org/ if you don't have it installed.

Open Terminal in this folder and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 2. Personalize the writing

Open `src/App.jsx` and edit the `CONFIG` object near the top. Current details:
- Her name: `Kaju katli`
- Nickname: `My favourite person`
- Your name/sign-off: `Sir`
- Birthday message and letter: English + Nepali

You can change the memories and wishes in the same object.

## 3. Add photos and music

- On the memory page, press **Add our photos** and choose image files from your device. You can add up to 12 photos. Use **Your gallery** to view or remove photos.
- Press **Add music** in the top-right corner and choose an audio file you have permission to use. The play/pause button then controls that track.
- Browser-selected photos and music are local object URLs. They are not uploaded to a server and do not automatically persist after the page is closed or refreshed. This is intentional for privacy.

## 4. Build and publish

Test the production build:

```bash
npm run build
npm run preview
```

Publish the project to a static hosting service such as Vercel or Netlify. Deploy the whole project (not only the `src` folder), then share the public URL with her.

## Notes

- The page is designed for desktop and mobile widths.
- Background fonts load from Google Fonts when internet is available; fallback fonts are provided.
- For her to hear music and see personal photos from a shared public URL, you should either ask her to select files herself or place media assets into the project and reference them directly. Files selected locally on your laptop are not automatically included in a deployed site.
