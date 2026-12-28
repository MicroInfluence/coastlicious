import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanText,
  generateTrackingCode,
  normalizePhone,
  sanitizeEmail,
  sanitizeSafeUrl,
  TRACKING_CODE_RE,
} from "../src/lib/sanitize.ts";
import {
  getServeMimeFromKey,
  isValidServingKey,
  validateUploadedFileBytes,
} from "../src/lib/media-validation.ts";
import { formatNgn, maskPhone } from "../src/lib/format.ts";
import { verifySameOrigin } from "../src/lib/csrf.ts";
import { calculatePromoDiscount, normalizePromoCode } from "../src/lib/promo.ts";
import { SEED_MENU_ITEMS, SEED_STORE_SETTINGS } from "../src/lib/seed-data.ts";
import {
  buildBreadcrumbJsonLd,
  buildMenuJsonLd,
  buildRestaurantJsonLd,
  serializeJsonLd,
} from "../src/lib/seo.ts";

test("sanitize helpers normalize Nigerian phones and block unsafe URLs", () => {
  assert.equal(normalizePhone("08142589822"), "+2348142589822");
  assert.equal(normalizePhone("+234 814 258 9822"), "+2348142589822");
  assert.equal(normalizePhone("123"), null);

  assert.equal(sanitizeEmail("Guest@COAST.ng "), "guest@coast.ng");
  assert.equal(sanitizeEmail("bad-email"), null);

  assert.equal(cleanText("Hello\u0000\u0007World", 20), "HelloWorld");

  assert.equal(sanitizeSafeUrl("/images/menu/fresh-fruit-salad.jpg"), "/images/menu/fresh-fruit-salad.jpg");
  assert.equal(sanitizeSafeUrl("/api/media/menu/abc.png"), "/api/media/menu/abc.png");
  assert.equal(sanitizeSafeUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeSafeUrl("data:text/html,<script>"), null);
  assert.equal(sanitizeSafeUrl("/images/../secret"), null);

  const code = generateTrackingCode();
  assert.match(code, TRACKING_CODE_RE);
});

test("media validation verifies magic bytes and blocks polyglots and active PDFs", () => {
  const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  assert.equal(validateUploadedFileBytes(validJpeg, false).mime, "image/jpeg");

  const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
  assert.equal(validateUploadedFileBytes(validPng, false).mime, "image/png");

  const polyglotJpeg = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ...Buffer.from("<script>alert(1)</script>"),
  ]);
  assert.equal(validateUploadedFileBytes(polyglotJpeg, true).ok, false);

  const cleanPdf = new Uint8Array(Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n"));
  assert.equal(validateUploadedFileBytes(cleanPdf, true).mime, "application/pdf");
  assert.equal(validateUploadedFileBytes(cleanPdf, false).ok, false);

  const activePdf = new Uint8Array(Buffer.from("%PDF-1.4\n/OpenAction << /JS (app.alert(1)) >>\n"));
  assert.equal(validateUploadedFileBytes(activePdf, true).ok, false);

  const validKey = "receipts/0123456789abcdef0123456789abcdef.jpg";
  assert.equal(isValidServingKey(validKey), true);
  assert.equal(getServeMimeFromKey(validKey), "image/jpeg");
  assert.equal(isValidServingKey("receipts/../etc/passwd"), false);
});

test("format helpers and fruit salad price match COAST requirements", () => {
  assert.equal(formatNgn(2700), "₦2,700");
  assert.equal(maskPhone("+2348142589822"), "+2348***822");

  const fruitSalad = SEED_MENU_ITEMS.find((i) => i.slug === "fresh-fruit-salad");
  assert.ok(fruitSalad);
  assert.equal(fruitSalad.price_ngn, 2700);
});

test("promo discount helpers validate rules and calculate discounts accurately", () => {
  assert.equal(normalizePromoCode(" coast-10! "), "COAST-10");

  const pctPromo = {
    discount_type: "percent",
    discount_value: 10,
    min_order_ngn: 3000,
    max_uses: 5,
    used_count: 2,
    is_active: 1,
  };
  assert.deepEqual(calculatePromoDiscount(pctPromo, 5000), {
    ok: true,
    discountNgn: 500,
    label: "10% off",
  });
  assert.equal(calculatePromoDiscount(pctPromo, 2000).ok, false);
  assert.equal(calculatePromoDiscount({ ...pctPromo, used_count: 5 }, 5000).ok, false);
  assert.equal(calculatePromoDiscount({ ...pctPromo, is_active: 0 }, 5000).ok, false);

  const fixedPromo = {
    discount_type: "fixed",
    discount_value: 1000,
    min_order_ngn: 0,
    max_uses: null,
    used_count: 0,
    is_active: 1,
  };
  assert.deepEqual(calculatePromoDiscount(fixedPromo, 700), {
    ok: true,
    discountNgn: 700,
    label: "₦1,000 off",
  });
});

test("verifySameOrigin accepts same-origin requests and blocks cross-origin CSRF", () => {
  const sameOriginReq = new Request("https://coastlicious.com/api/admin/settings", {
    method: "PATCH",
    headers: {
      host: "coastlicious.com",
      origin: "https://coastlicious.com",
      "sec-fetch-site": "same-origin",
    },
  });
  assert.equal(verifySameOrigin(sameOriginReq), true);

  const crossOriginReq = new Request("https://coastlicious.com/api/admin/settings", {
    method: "PATCH",
    headers: {
      host: "coastlicious.com",
      origin: "https://evil.example",
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(verifySameOrigin(crossOriginReq), false);

  const spoofedRefererReq = new Request("https://coastlicious.com/api/admin/promos", {
    method: "POST",
    headers: {
      host: "coastlicious.com",
      referer: "https://attacker.test/form.html",
    },
  });
  assert.equal(verifySameOrigin(spoofedRefererReq), false);
});

test("seo helpers serialize XSS-safe JSON-LD and valid restaurant/menu schema", () => {
  const escaped = serializeJsonLd({ name: "<script>alert(1)</script>" });
  assert.equal(escaped.includes("<"), false);
  assert.equal(escaped.includes("\\u003cscript>"), true);

  const restaurantLd = buildRestaurantJsonLd(SEED_STORE_SETTINGS);
  assert.equal(restaurantLd["@context"], "https://schema.org");
  const graph = restaurantLd["@graph"];
  assert.equal(Array.isArray(graph), true);
  assert.equal(graph.length, 2);

  const menuLd = buildMenuJsonLd(SEED_MENU_ITEMS);
  assert.equal(menuLd["@type"], "Menu");
  assert.equal(menuLd.hasMenuSection.length, 4);
  assert.equal(menuLd.hasMenuSection[0].hasMenuItem[0].offers.priceCurrency, "NGN");

  const crumbs = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
  ]);
  assert.equal(crumbs["@type"], "BreadcrumbList");
  assert.equal(crumbs.itemListElement.length, 2);
});
