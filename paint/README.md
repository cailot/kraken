# paint/

Paint-trade demo and client websites for the Kraken project.

## Structure

One folder per website, named with the business slug:

```
paint/
  fresh-coat-painting/     <- first demo (sample business)
    index.html        <- single self-contained file (images inlined)
  <business-slug>/
    index.html
    assets/           <- when a site needs separate asset files
```

## Rules

- Each site is self-contained: its own `index.html` and `assets/` (images, css, js).
  No shared files between sites, so a site can be copied out to a client's
  hosting as-is.
- Sample/demo details (phone, prices, reviews) must be clearly sample data
  until replaced with a real client's details.
- Keep the Kraken package banner out of the customer-facing view; it is only
  for showing prospects the offer.
- `.gitkeep` can be deleted once the first real site lands.
