# SYNTH OS — Cyberpunk Desktop Preview 1.4

A static browser-based desktop concept built with HTML, embedded CSS, and JavaScript.

## Files
- `index.html` — interface and all CSS styles are embedded here.
- `app.js` — desktop interactions, startup flow, profile setup, and demo applications.
- `city-scene.webp` — the exact city image supplied for this project.

## New in Preview 1.4
- Loading/boot screen
- Welcome screen
- Create Profile screen with avatar choices
- Profile name/avatar stored in this browser
- Settings includes a Switch Profile option
- User-supplied cyberpunk city image as the desktop background
- Animated rain and subtle rooftop scene movement

## Run locally
Open `index.html` in a modern browser.

## Publish on GitHub Pages
Upload `index.html`, `app.js`, and `city-scene.webp` to the repository root. Then enable GitHub Pages in Settings → Pages.

## Notes
- No backend, database, paid service, login, or API key is used.
- Profiles and Notes are saved only in the current browser on this device.
- Local files are accessed only after the user selects them.
- This is a browser-based desktop simulation, not a replacement for a computer operating system.
- The provided background image is used as a single scene layer. The subtle movement animates the scene gently; it does not independently rig or animate the character.
\n## Startup fix in Preview 1.4\n- Fixed JavaScript initialization order so the loading, welcome, and profile screens can initialize.\n- Skip animation now immediately advances to the welcome screen and cancels the automatic boot timer.\n
## SYNTH YouTube in Preview 1.4
- Added a YouTube shortcut to the desktop and Start Menu.
- Search opens YouTube search results in a new browser tab (no API key required).
- Paste a YouTube URL or 11-character video ID to play it in the app using YouTube's privacy-enhanced embed player.
- Some videos block embedding, and school network/browser restrictions may prevent playback. Use the direct YouTube page when embedding is unavailable.

## YouTube Error 153 notes in Preview 1.4
- The embedded player now sends the HTTPS website origin when SYNTH OS is hosted on HTTP/HTTPS and uses an explicit origin referrer policy.
- Opening `index.html` directly from a ZIP/local `file://` address may still produce YouTube Error 153 because the browser does not provide a normal website referrer.
- For best results, publish the project on GitHub Pages and open its HTTPS URL.
- A direct YouTube fallback button is available after loading a video. Videos that disable embedding, or school networks that block YouTube, may still need to be opened directly or may not play.

## Preview 1.5 updates
- Embedded `city-scene.webp` directly into the CSS inside `index.html` as a data URL. The separate wallpaper file is no longer required.
- Hardened startup transitions so Skip Animation always advances to Welcome, and the automatic transition uses the same one-time handler.
- Startup buttons explicitly use `type="button"`.
