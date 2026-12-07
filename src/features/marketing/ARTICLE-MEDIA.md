# Article image manifest

The seven public articles each contain two section-specific images. The first image appears below the article title, summary, and byline and supplies the preview on the articles index. The second appears after its relevant section, giving readers a visual pause between topics. The placements, alt text, and captions are defined in `article-media.json`; both the React article view and `scripts/prerender-resources.mjs` read that mapping.

All 14 images were generated for this project with the built-in image generation tool on 2026-12-07. The selected PNG originals were encoded as WebP at quality 80 without resizing. They remain 1536 × 1024 px. The published WebP files total 1,175,882 bytes; each article requests only its two lazy-loaded images. The earlier flat SVG set and the later, crowded report mockups were retired after editorial review.

| Article | First image | Second image |
| --- | --- | --- |
| Organize medical records | Placing a report in a category folder | Filing a report under a date-and-type tab |
| Scan medical documents | Framing a report with a phone | Comparing the captured page to the original |
| Prepare for a doctor appointment | Packing a slim records folder | Writing questions before the visit |
| Read blood test results | Finding one result row | Locating the laboratory's reference-range column |
| Track blood test results | Sorting originals by collection date | Adding one report to a chronological folder |
| Keep a medication list | Checking a label against a handwritten list | Updating a notebook entry |
| Get medical records | Viewing a provider's record list | Checking a received packet page by page |

The images depict synthetic examples rather than app screenshots, patient data, or medical advice. The shared generation brief was: *natural editorial photography, one recognizable action or object, believable printed content in the background, generous space, muted cream and navy, soft window light, and restrained material texture; no infographic, callout, badge, dense report mockup, blank sole subject, glossy stock treatment, diagnosis, or treatment claim.* The article-specific subjects are listed above. Teaching instructions live in the HTML captions.

The earlier scan-review generation that displayed an unrelated sales-report heading was rejected. The corrected replacement is `scan-review-lab.webp`; its distinct URL also prevents reuse of the old image from browser cache.
