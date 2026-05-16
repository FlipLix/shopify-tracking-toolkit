/**
 * tracking-bridge.js
 *
 * Single source of truth for ecommerce events. Hooks into Shopify's
 * analytics.subscribe API and fans events out to Meta, GA4, and TikTok
 * with a shared event_id so server-side dedup works cleanly.
 *
 * Drop into theme assets and reference from theme.liquid:
 *   <script src="{{ 'tracking-bridge.js' | asset_url }}" defer></script>
 */

(function () {
  'use strict';

  // Stable event ID — used to dedupe between client pixels and server-side CAPI
  window.__trackingEventId = function () {
    return 'evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  };

  // Lazy guards — pixels may not have loaded yet
  function fbq() {
    if (typeof window.fbq === 'function') {
      window.fbq.apply(null, arguments);
    }
  }
  function gtag() {
    if (typeof window.gtag === 'function') {
      window.gtag.apply(null, arguments);
    }
  }
  function ttq(method) {
    if (window.ttq && typeof window.ttq[method] === 'function') {
      var args = Array.prototype.slice.call(arguments, 1);
      window.ttq[method].apply(window.ttq, args);
    }
  }

  // Normalize a Shopify analytics product_variant payload into a flat object
  function normalizeItem(v) {
    return {
      id: String(v.product_id || v.id),
      name: v.product_title || v.title,
      brand: v.product_vendor,
      category: v.product_type,
      variant: v.title,
      price: parseFloat(v.price?.amount || v.price || 0),
      quantity: v.quantity || 1
    };
  }

  // Wait for Shopify analytics before subscribing
  function ready(cb) {
    if (window.Shopify && window.Shopify.analytics) {
      cb();
    } else {
      document.addEventListener('shopify:analytics:ready', cb, { once: true });
    }
  }

  ready(function () {
    var subscribe = window.Shopify?.analytics?.subscribe;
    if (typeof subscribe !== 'function') return;

    // product_viewed → ViewContent / view_item / ViewContent
    subscribe('product_viewed', function (event) {
      var v = event.data?.productVariant;
      if (!v) return;
      var item = normalizeItem(v);
      var eventId = window.__trackingEventId();

      fbq('track', 'ViewContent', {
        content_ids: [item.id],
        content_name: item.name,
        content_type: 'product',
        value: item.price,
        currency: v.price?.currencyCode || 'USD'
      }, { eventID: eventId });

      gtag('event', 'view_item', {
        currency: v.price?.currencyCode || 'USD',
        value: item.price,
        items: [{ item_id: item.id, item_name: item.name, item_brand: item.brand, price: item.price }]
      });

      ttq('track', 'ViewContent', {
        contents: [{ content_id: item.id, content_name: item.name, price: item.price }],
        value: item.price,
        currency: v.price?.currencyCode || 'USD'
      });
    });

    // product_added_to_cart → AddToCart / add_to_cart / AddToCart
    subscribe('product_added_to_cart', function (event) {
      var line = event.data?.cartLine;
      var v = line?.merchandise;
      if (!v) return;
      var item = normalizeItem(v);
      item.quantity = line.quantity || 1;
      var eventId = window.__trackingEventId();

      fbq('track', 'AddToCart', {
        content_ids: [item.id],
        content_name: item.name,
        content_type: 'product',
        value: item.price * item.quantity,
        currency: v.price?.currencyCode || 'USD'
      }, { eventID: eventId });

      gtag('event', 'add_to_cart', {
        currency: v.price?.currencyCode || 'USD',
        value: item.price * item.quantity,
        items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: item.quantity }]
      });

      ttq('track', 'AddToCart', {
        contents: [{ content_id: item.id, content_name: item.name, price: item.price, quantity: item.quantity }],
        value: item.price * item.quantity,
        currency: v.price?.currencyCode || 'USD'
      });
    });

    // checkout_completed → Purchase / purchase / CompletePayment
    subscribe('checkout_completed', function (event) {
      var checkout = event.data?.checkout;
      if (!checkout) return;
      var lineItems = (checkout.lineItems || []).map(function (li) {
        return normalizeItem(li.variant || {});
      });
      var eventId = window.__trackingEventId();
      var total = parseFloat(checkout.totalPrice?.amount || 0);
      var currency = checkout.totalPrice?.currencyCode || 'USD';

      fbq('track', 'Purchase', {
        content_ids: lineItems.map(function (i) { return i.id; }),
        content_type: 'product',
        value: total,
        currency: currency,
        num_items: lineItems.reduce(function (s, i) { return s + i.quantity; }, 0)
      }, { eventID: eventId });

      gtag('event', 'purchase', {
        transaction_id: checkout.order?.id || checkout.token,
        value: total,
        currency: currency,
        items: lineItems.map(function (i) {
          return { item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity };
        })
      });

      ttq('track', 'CompletePayment', {
        contents: lineItems.map(function (i) {
          return { content_id: i.id, content_name: i.name, price: i.price, quantity: i.quantity };
        }),
        value: total,
        currency: currency
      });
    });
  });
})();
