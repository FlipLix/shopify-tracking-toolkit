# Install

Step-by-step install for the shopify-tracking-toolkit.

## 1. Copy the files into your theme

```
your-theme/
├── snippets/
│   ├── meta-pixel.liquid       ← add
│   ├── ga4-events.liquid       ← add
│   └── tiktok-pixel.liquid     ← add
└── assets/
    └── tracking-bridge.js      ← add
```

Easiest path: download the repo as a ZIP, drag the four files into the matching folders in your theme via Shopify Admin → Online Store → Themes → Edit Code.

## 2. Set your pixel IDs

Open each `.liquid` file and set the ID at the top:

- `meta-pixel.liquid` → set `meta_pixel_id`
- `ga4-events.liquid` → set `ga4_measurement_id` (looks like `G-XXXXXXXXXX`)
- `tiktok-pixel.liquid` → set `tiktok_pixel_id`

If a snippet is left blank, it no-ops — safe to install partially and fill IDs in later.

## 3. Hook them into `theme.liquid`

In your theme's `layout/theme.liquid`, inside `<head>`, add:

```liquid
{% render 'meta-pixel' %}
{% render 'ga4-events' %}
{% render 'tiktok-pixel' %}
<script src="{{ 'tracking-bridge.js' | asset_url }}" defer></script>
```

Order matters slightly — pixels should load before the bridge, since the bridge fans events out to them.

## 4. Verify

- **Meta Pixel** → install [Meta Pixel Helper](https://chromewebstore.google.com/detail/meta-pixel-helper/fdgfkebogiimcoedlicjlajpkdmockpc), reload your store, you should see PageView firing.
- **GA4** → open GA4 → Admin → DebugView, then load your store with the [Google Analytics Debugger extension](https://chromewebstore.google.com/detail/google-analytics-debugger/jnkmfdileelhofjcijamephohjechhna) enabled.
- **TikTok** → install [TikTok Pixel Helper](https://chromewebstore.google.com/detail/tiktok-pixel-helper/aelbplaebpcbikhgpojanmcfmmhbljgf), reload, look for the green checkmark.

Add to cart on a product, complete a test checkout, and you should see `AddToCart` and `Purchase` events firing across all three.

## 5. (Optional) Server-side dedup

The bridge tags every event with a unique `eventID`. If you set up Meta CAPI (Conversions API) server-side, send the same `event_id` for the same event and Meta will dedupe — fixes iOS 14+ tracking loss.

For Shopify, the easiest CAPI path is Shopify's official Meta channel or a service like Stape. This toolkit handles the client-side half; the server-side half is a separate setup.

## Troubleshooting

**Pixel Helper says "No pixels found"** → check that `meta-pixel.liquid` actually has your pixel ID set and that `{% render 'meta-pixel' %}` is inside `<head>` in `theme.liquid`.

**Events firing twice** → Shopify's built-in pixel manager is probably also firing. Either disable Shopify's pixel for the channel you're tracking, or remove the snippet for that pixel.

**GA4 shows traffic but no ecom events** → verify your theme is on Shopify's new "Customer events" pixel system (most themes from 2023+ are). If not, `Shopify.analytics.subscribe` won't fire and you'll need to use the legacy `analytics.js` hook instead.
