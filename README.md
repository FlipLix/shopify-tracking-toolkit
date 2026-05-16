# shopify-tracking-toolkit

A drop-in tracking pack for Shopify themes. Adds Meta Pixel, GA4, and TikTok Pixel with deduplicated events and consent mode gating — without the usual mess of theme-edit hacks.

```
┌──────────────────────┐    ┌──────────────────┐
│  Shopify analytics   │───▶│ tracking-bridge  │
│  (page, cart, sale)  │    │       .js        │
└──────────────────────┘    └────────┬─────────┘
                                     │
            ┌────────────────────────┼────────────────────────┐
            ▼                        ▼                        ▼
       ┌──────────┐            ┌──────────┐            ┌──────────┐
       │   Meta   │            │   GA4    │            │  TikTok  │
       │  Pixel   │            │          │            │  Pixel   │
       └──────────┘            └──────────┘            └──────────┘
```

## Why

Most theme installs of pixel code go through a tag manager or get pasted into `theme.liquid` ad-hoc. Both work, neither dedupes events properly across pixels, and consent handling ends up half-broken. This is the cleaner version.

## What's in the box

| File | Purpose |
|---|---|
| `snippets/meta-pixel.liquid` | Meta Pixel base + standard events, event_id-tagged for dedup |
| `snippets/ga4-events.liquid` | GA4 with enhanced ecommerce (view_item, add_to_cart, purchase) |
| `snippets/tiktok-pixel.liquid` | TikTok Pixel base + ecom events |
| `assets/tracking-bridge.js` | Single source of truth — emits to all three pixels |
| `docs/INSTALL.md` | Step-by-step install with theme.liquid hook locations |

## Install

See [`docs/INSTALL.md`](./docs/INSTALL.md). TL;DR:

1. Drop the four files into your theme.
2. Add three `{% render %}` lines to `theme.liquid` between `<head>` tags.
3. Set your pixel IDs in `tracking-bridge.js`.
4. Test with the Pixel Helper / GA4 DebugView.

## Stack

Liquid + vanilla JS. No build step, no dependencies. Drop it in.

## License

MIT
