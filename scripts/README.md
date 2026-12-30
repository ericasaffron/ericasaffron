# scripts

These build the images in `assets/`. You only need them to change the artwork; the profile itself is just the README and the SVGs.

| script | makes |
|---|---|
| `make_banner.js` | the four seasonal banners in `assets/seasons/` |
| `make_stickers.js` | the game credit stickers |
| `make_note.js` | the "currently..." sticky note (edit `ITEMS` to update it) |
| `embed_fonts.js` | embeds a small font subset into every SVG and copies this season's banner to `assets/banner.svg` |

Run the `make_*` script you changed, then `embed_fonts.js`:

```sh
node scripts/make_note.js && node scripts/embed_fonts.js
```

Not committed, so add them locally first:

- `scripts/fonts/`: `Inter-Regular.ttf`, `Inter-Medium.ttf`, `Inter-SemiBold.ttf`, `Inter-Bold.ttf`, `KleeOne-Regular.ttf`, `KleeOne-SemiBold.ttf` (all free from Google Fonts, SIL Open Font License)
- `scripts/icons/`: the recoloured game logos (`pusheen-240tint.png` and so on)
- Python with `fonttools` and `brotli` (`pip install fonttools brotli`), or set `PYTHON` to its path
