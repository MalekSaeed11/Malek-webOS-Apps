# Sprunki Pyramixed TV

A webOS web app wrapper for the TurboWarp-packaged Sprunki Pyramixed HTML project.

## Files

- `appinfo.json` — webOS app metadata.
- `index.html` — the self-contained TurboWarp HTML export.
- `icon.png` — 80 × 80 app icon.

## Build on Windows

1. Install the webOS TV CLI and make sure `ares-package` is available.
2. Open Command Prompt in this project folder.
3. Run:

   ```bat
   ares-package .
   ```

4. The CLI should create an `.ipk` package in the output location it reports.
5. Install it on your LG webOS TV using WebOS Dev Manager or `ares-install`.

## Notes

- The game HTML is kept intact; its project data is embedded in the file.
- This app has not yet been tested on an LG TV.
- First launch may take time because the packaged project needs to initialize.
- JavaScript, WebGL, audio, memory use, and remote-control interaction must be tested on the target TV.
- The app icon is a simple placeholder design and can be replaced later.
