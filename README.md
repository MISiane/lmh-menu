# The Lobby Menu · Le Monet Hotel

Online menu for The Lobby, hosted with GitHub Pages. Plain HTML, CSS and JavaScript, with no build step.

Live at: https://misiane.github.io/lmh-menu/

Created by Edriane Mina, MIS Staff - Le Monet Hotel.

## How it works

- Each menu page is an image in `img/` (`page-01.webp` to `page-14.webp`), so the page looks exactly like the printed menu.
- **Flip** mode turns pages with a page-turn animation. Swipe, use the arrow buttons, or use the left/right arrow keys.
- **Scroll** mode shows all pages in one long scroll.
- The dropdown at the bottom jumps to a section. The last choice (flip or scroll) is remembered on the device.
- Pinch to zoom for small print such as the drinks list.
- Link straight to a page with `#N`, for example `https://misiane.github.io/lmh-menu/#12` opens the drinks page.

## Updating the menu

1. Export each page of the new menu as an image, about 1600 px wide, in WebP format.
2. Replace the files in `img/`, keeping the names `page-01.webp`, `page-02.webp` and so on.
3. The credit line is part of `img/page-14.webp` (the contact page). Add it to the new contact page image, or leave it off.
4. If the page count or section names changed, edit the `<figure class="page">` entries in `index.html`. The `data-title` text is what shows in the dropdown. Update the `1 / 14` placeholder in the counter if the count changes.
5. Commit and push to `main`. GitHub Pages updates within a minute or two.

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000
