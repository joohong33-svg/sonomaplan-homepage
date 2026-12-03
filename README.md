# sonomaplan-homepage

A static clone of the Sonoma Plan homepage (https://sonomaplan.com/).

## Structure

| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About |
| `hotelwedding.html` / `smallwedding.html` / `privatewedding.html` | Portfolio |
| `venue_list01.html` / `thebay101.html` | Venue |
| `contact.html` | Contact |

- `assets/images/` — images and videos downloaded from the original site
- `assets/css/` — the original stylesheets
- `assets/js/site.js` — interactions (mobile menu, FAQ accordion, marquee, sliders, video playback)

## Run locally

Open `index.html` in a browser, or start any static server:

```bash
npx serve .
```

## Notes

- Responsive styles: the original platform switched inline styles with JavaScript depending on screen width. Here, the mobile values are applied with `@media (max-width: 767px)` rules in the `<style data-responsive>` block of each page.
- The contact form is not connected to a backend (it does not actually submit).
