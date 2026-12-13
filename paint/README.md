# paint/

Paint-trade demo and client websites for the Kraken project.

## Structure

One folder per website, named with the business slug. Each site keeps its
images, video, css and js in its own `assets/` folder:

```
paint/
  fresh-coat-painting/     <- first demo (sample business)
    index.html
  <business-slug>/
    index.html
    assets/
      hero.jpg
      before-01.jpg
      after-01.jpg
      video.mp4
```

## Rules

- Each site is self-contained: its own `index.html` and `assets/`.
  No shared files between sites, so a site folder can be copied out to a
  client's hosting as-is.
- Keep media as separate files in `assets/`, not inlined into the HTML:
  monthly photo swaps then replace one file, video stays possible, and
  browsers can cache the media.
  - Exception: `fresh-coat-painting/` is a single self-contained
    `index.html` with images inlined, because it was uploaded through a
    text-only GitHub connector. New sites follow the `assets/` standard.
- Sample/demo details (phone, prices, reviews) must be clearly sample data
  until replaced with a real client's details.
- Keep the Kraken package banner out of the customer-facing view; it is only
  for showing prospects the offer.
- `.gitkeep` can be deleted once the first real site lands.
