# Trademarks and brand assets

The code in this repository is open source under the Apache License 2.0 (see [LICENSE](LICENSE)). The Ever brand
is not. This file says what belongs to the brand and how it may be used.

## Trademarks

**Ever**® is a registered trademark of [Ever Co. LTD](https://ever.co).
**Ever® Demand™**, **Ever® Gauzy™**, **Ever® Teams™**, **Ever® Rec™**, **Ever® Recu™**, **Ever® Works™** and **Ever® OpenSaaS™**, and the names of the other Ever products listed in this repository's catalog, are all trademarks of [Ever Co. LTD](https://ever.co).

The trademarks may only be used with the written permission of Ever Co. LTD. and may not be used to promote or otherwise market competitive products or services.

All other brand and product names are trademarks, registered trademarks, or service marks of their respective holders.

The Apache License 2.0 grants no trademark rights either. Its section 6 says so.

## Brand assets

These parts of the repository are Ever's brand, not code:

| What                                                                     | Where                                                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| The Ever figure (the mark): its outline, and every picture drawn from it | `MARK_PATH` in `src/mark/index.ts`; `dist/mark/svg/`                                                                      |
| The colours each product's figure has                                    | `tokens/palette.json`; the `slot` of each entry in `catalog/apps.json`; `src/tokens/palette.generated.ts`; `dist/tokens/` |
| The icons and favicons made from the figure                              | `dist/icons/`                                                                                                             |
| The product names, short names and one-line descriptions                 | `catalog/apps.json`; `src/catalog/apps.generated.ts` and `about.generated.ts`; `dist/catalog/`                            |
| The "ever" wordmark, wherever it appears                                 | today the sample header in `playground/`                                                                                  |

`dist/` is built for each release. It is in the release tags and in the installed package, not on the
`develop` branch. Every folder that holds only brand assets has a `BRAND-ASSETS.txt` file. Every generated SVG
starts with the same notice.

## Terms for the brand assets

- Copyright © Ever Co. LTD. All rights reserved.
- The Apache License 2.0 does not cover them.
- They are published here so that Ever's own products and sites can use them.
- Anyone else may use them only unmodified, and only to refer to the Ever product they identify: a link to it, or
  a factual mention of it.
- Do not use them in the name, logo, icon or marketing of another product or service.
- Do not modify or recolour them.
- Do not use them in a way that suggests Ever endorses you, your product or your service.
- Do not use them for a modified version of this software. A fork must replace them with its own.
- Any other use needs written permission from Ever Co. LTD. Write to <legal@ever.co>, or use the
  [contact page](https://ever.co/contacts).
