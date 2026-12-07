# Sugam — everyday essentials landing page

A single responsive e-commerce landing page for an Indian everyday-goods store.
Built with plain HTML, CSS, and JavaScript — no build step or backend required.

## Run locally

```bash
python3 -m http.server 4173
```

Then open <http://127.0.0.1:4173>.

## What to edit

- **Store name / logo:** update the `sugam.` wordmark and SVG mark in `index.html`
  (header and footer).
- **Navigation:** header links point to `#categories`, `#featured-products`, and
  `#essentials`.
- **Featured products:** edit the name, size, and price inside the four
  `.product-card` blocks marked with the demo product comment.
- **Footer placeholders:** replace the `mailto:hello@example.com` contact address
  and the two `href="#"` links for Shipping & Returns and Privacy.
- **Photography:** replace the files in `assets/` while keeping the same filenames,
  or update the image `src` values.

## Structure

```text
index.html   Page markup and content
styles.css   Responsive layout and visual system
script.js    Mobile menu, sticky header, active section state, current year
assets/      Product and category photography, favicon
```

The page intentionally has no cart, checkout, sign-in, product-detail, or backend
functionality. All main calls to action scroll to sections on this page.

## Notes

Photography is sourced from Unsplash and used under the Unsplash License.
Colors follow the supplied palette: white, slate, blue `#3B82F6`, and indigo
`#4F46E5`. The typeface is Inter, loaded from Google Fonts.
