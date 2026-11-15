# Font design

Four families, loaded in `brighterbiz-ai/src/app/layout.tsx`. Body text is antialiased. The landing page uses Outfit, with Instrument Serif italic on one hero word. DM Sans stays on the chat. Sora stays loaded and is unused.

<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700;800&family=Instrument+Serif:ital@1&family=Outfit:wght@400;500;600&family=Sora:wght@600;700;800&display=swap">

<div style="display:grid;gap:28px;margin:8px 0 28px;">
  <div>
    <div style="font-family:Outfit,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#71717a;">Outfit · body and UI</div>
    <div style="font-family:Outfit,sans-serif;font-size:18px;line-height:1.5;margin-top:8px;">Describe what you do. If we need a name, a city, or a website, we'll ask once.</div>
  </div>
  <div>
    <div style="font-family:Outfit,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#71717a;">Outfit · landing headlines</div>
    <div style="font-family:Outfit,sans-serif;font-size:36px;font-weight:600;letter-spacing:-0.02em;line-height:1.1;margin-top:8px;">From one sentence to a clear plan</div>
  </div>
  <div>
    <div style="font-family:Outfit,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#71717a;">Instrument Serif · one hero word</div>
    <div style="font-family:Outfit,sans-serif;font-size:52px;font-weight:600;letter-spacing:-0.035em;line-height:1.08;margin-top:8px;">See what your business is <span style="font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;letter-spacing:0;">missing</span></div>
  </div>
  <div>
    <div style="font-family:Outfit,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#71717a;">DM Sans · chat only</div>
    <div style="font-family:'DM Sans',sans-serif;font-size:24px;font-weight:600;letter-spacing:-0.025em;line-height:1.2;margin-top:8px;">Here are practical ways this business can get time back.</div>
  </div>
</div>

| Family | CSS | Weights | Role |
| --- | --- | --- | --- |
| Outfit | `--font-sans` | default | Landing page, body, UI, buttons, forms |
| DM Sans | `--font-display` | 500, 600, 700, 800 | Chat headings and card titles |
| Sora | `--font-hero` | 600, 700, 800 | Loaded, unused |
| Instrument Serif | `--font-accent` | 400 italic | The word “missing” in the homepage headline |

Sizes below are the ones in the product. Where a size changes by breakpoint, the steps are listed small to large.

## Outfit

Default for the landing page, including its headlines, and for UI that is not a chat heading.

| Size | Weight | Used for | Sample |
| --- | --- | --- | --- |
| 18px | 400 | Hero supporting line, from `md` up | Describe what you do, and we'll ask once if we need a name, a city, or a website. |
| 16px | 400 | Page body and chat prose | A neighborhood Italian restaurant with a public menu and weekend hours. |
| 16px | 600 | Wordmark in the header | BrighterBiz.ai |
| 15px | 400 | Hero composer and chat composer | I own a neighborhood coffee shop |
| 15px | 500 | FAQ questions | Is this really free? |
| 15px | 600 | Consult button (`.ink-pill`), tracking −0.01em | Request a free consult |
| 14px | 400 | Supporting copy, sheet descriptions | Tell us how to reach you. We'll follow up about the gaps and what to set up first. |
| 14px | 500 | Nav links, form labels, buttons | First name |
| 52px | 600 | Homepage headline, from `lg` up. The word “missing” is Instrument Serif italic, 400 | See what your business is missing |
| 36px | 600 | Section titles, from `md` up | From one sentence to a clear plan |
| 12px | 400 | Hints under fields | Describe your business in one or two sentences. |
| 11px | 500 | Category chips and small meta | Customer Service |

## DM Sans

Class `font-display`. Chat headings only. The landing page does not use it. Headings use a little negative tracking.

| Size | Weight | Tracking | Used for | Sample |
| --- | --- | --- | --- | --- |
| 24px | 600 | −0.025em | Chat plan title, from `sm` up | Here are practical ways this business can get time back. |
| 21.6px | 600 | −0.025em | Chat plan title, below `sm` | Here are practical ways this business can get time back. |
| 17px | 600 | −0.015em | Recommendation card titles | Service-hour phone coverage |

## Sora

Class `font-hero`. Loaded in the layout and unused.

## Instrument Serif

Class `font-accent`. Italic, 400. One word in the homepage headline.

| Size | Weight | Used for | Sample |
| --- | --- | --- | --- |
| Same as the headline | 400 italic | The word “missing” | missing |
