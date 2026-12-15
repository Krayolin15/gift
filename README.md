# Gift For Her

A locally hosted romantic heart-tree experience recreated from the supplied reference video. Built with **HTML5, CSS3, SVG, local PNG artwork and vanilla JavaScript only**. No framework, database, API key, build step or third-party plugin is required.

## Run the website

1. Extract the `gift-for-her.zip` archive.
2. Open the `gift-for-her` folder.
3. Double-click `index.html` in a modern browser.

For consistent local-file behaviour, you can also run a small local server from inside the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Relationship counter setting

The current relationship start date is configured near the top of `js/main.js`:

```js
const relationshipStartDate = new Date(2026, 9, 31, 0, 0, 0);
```

This is **31 October 2026**, which displays **1 month and 15 days on 15 December 2026**. The live counter is calendar-aware and displays months, days, hours, minutes and seconds. The month calculation clamps dates at the end of shorter months (for example, 31 October + one month becomes 30 November). JavaScript month indexes are zero-based, so `9` means October. Change the date to the actual relationship start date when required.

## Teddy-bear artwork

The letter carousel now uses four original locally stored illustrations of a white bear and a warm brown bear: hugging, cheek-kissing, holding a heart, and cuddling under a pink blanket. They were created for this project in a soft, rounded, romantic sticker style inspired by the user's visual reference. They are not hotlinked from Tenor or any other website.

## Add optional background music

No music is bundled because the reference video does not provide a separate music file or a licence for one. To add a track you have permission to use:

1. Put your MP3 file in `assets/audio/` and name it `background-music.mp3`.
2. Open `js/main.js` and change `const MUSIC_FILE = "";` to `const MUSIC_FILE = "assets/audio/background-music.mp3";`.
3. Refresh the page and use the round sound control.

## Project structure

```text
gift-for-her/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    ├── audio/
    │   └── README.txt
    └── images/
        ├── heart.svg
        ├── tree-trunk.svg
        ├── tree-branches.svg
        ├── floating-heart.svg
        ├── bear-hug.png
        ├── bear-kiss.png
        ├── bear-heart.png
        └── bear-cuddle.png
```

## Experience controls

- Click the intro heart to start the growing heart tree.
- The tree grows from the baseline and 300 individual vector hearts form its canopy.
- The finished scene presents the Letter button and live relationship counter.
- Click **Letter** to open the typewriter letter and animated teddy-bear carousel.
- Close the letter with its close button or the **Escape** key.
- The upper-right circular control pauses and resumes scene animations.
- The upper-left sound control shows setup guidance until a local music track is configured.

## Notes

- HTML, CSS and JavaScript remain separate and framework-free.
- All artwork is stored locally; the site does not require external image links.
- The footer credit reads **Designed by Krayolin Kisten**.
- The layout supports desktop, tablet and mobile and honours `prefers-reduced-motion`.
