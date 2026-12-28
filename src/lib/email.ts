import { getEnvVar } from "./cloudflare";
import { formatFulfillmentLabel, formatNgn, FulfillmentType } from "./format";
import { sanitizeSafeUrl } from "./sanitize";

interface OrderEmailItem {
  itemName: string;
  quantity: number;
  lineTotalNgn: number;
}

interface NewOrderAlertPayload {
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string | null;
  kitchenNote?: string | null;
  items: OrderEmailItem[];
  subtotalNgn: number;
  discountNgn: number;
  promoCode?: string | null;
  deliveryFeeNgn: number;
  totalNgn: number;
  fallbackAlertEmail: string;
}

interface ReceiptAlertPayload {
  trackingCode: string;
  customerName: string;
  totalNgn: number;
  fulfillmentType: FulfillmentType;
  fallbackAlertEmail: string;
}

interface CustomerOrderPlacedPayload {
  to: string;
  trackingCode: string;
  customerName: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string | null;
  items: OrderEmailItem[];
  subtotalNgn: number;
  discountNgn: number;
  promoCode?: string | null;
  deliveryFeeNgn: number;
  totalNgn: number;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  pickupAddress: string;
  mapsUrl: string;
  replyTo?: string;
}

export type CustomerStatusEmailType =
  | "confirmed"
  | "out_for_delivery"
  | "ready"
  | "payment_declined";

interface CustomerOrderStatusPayload {
  to: string;
  trackingCode: string;
  customerName: string;
  fulfillmentType: FulfillmentType;
  status: CustomerStatusEmailType;
  totalNgn: number;
  reviewNote?: string | null;
  pickupAddress: string;
  mapsUrl: string;
  replyTo?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeFromAddress(raw?: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return "COAST <orders@coastlicious.com>";
  }
  return trimmed.includes("<") ? trimmed : `COAST <${trimmed}>`;
}

async function sendResendEmail(
  to: string,
  subject: string,
  html: string,
  replyTo?: string
): Promise<void> {
  const apiKey = await getEnvVar("RESEND_API_KEY");
  if (!apiKey || !to) return;

  const from = normalizeFromAddress(await getEnvVar("RESEND_FROM_EMAIL"));
  const body: Record<string, unknown> = {
    from,
    to: [to],
    subject,
    html,
  };
  if (replyTo && replyTo.trim().length > 0) {
    body.reply_to = replyTo.trim();
  }

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    // Email failure must never block guest checkout or status updates
  }
}

export async function sendNewOrderAlert(payload: NewOrderAlertPayload): Promise<void> {
  const to = (await getEnvVar("ADMIN_ALERT_EMAIL")) || payload.fallbackAlertEmail;
  const appUrl = ((await getEnvVar("APP_URL")) || "https://coastlicious.com").replace(/\/+$/, "");

  const rowsHtml = payload.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;border-bottom:1px solid #EDE5D8;">${i.quantity}x ${escapeHtml(i.itemName)}</td><td style="padding:6px 0;border-bottom:1px solid #EDE5D8;text-align:right;font-weight:600;">${escapeHtml(formatNgn(i.lineTotalNgn))}</td></tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;background:#FAF7F2;padding:24px;color:#3B2A20;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD3C0;border-radius:16px;padding:24px;">
      <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.14em;color:#5C1E2B;text-transform:uppercase;">New COAST Order</p>
      <h1 style="margin:8px 0 4px;font-size:24px;color:#4D3423;">${escapeHtml(payload.trackingCode)} · ${escapeHtml(formatNgn(payload.totalNgn))}</h1>
      <p style="margin:0 0 16px;font-size:14px;color:#786557;">
        ${escapeHtml(formatFulfillmentLabel(payload.fulfillmentType))} · ${escapeHtml(payload.customerName)} (${escapeHtml(payload.customerPhone)})
      </p>
      ${payload.deliveryAddress ? `<p style="margin:0 0 12px;font-size:13px;"><strong>Address:</strong> ${escapeHtml(payload.deliveryAddress)}</p>` : ""}
      ${payload.kitchenNote ? `<p style="margin:0 0 12px;font-size:13px;"><strong>Note:</strong> ${escapeHtml(payload.kitchenNote)}</p>` : ""}
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0;">
        ${rowsHtml}
      </table>
      ${payload.discountNgn > 0 && payload.promoCode ? `<p style="margin:6px 0;font-size:13px;color:#235C36;">Promo (${escapeHtml(payload.promoCode)}): -${escapeHtml(formatNgn(payload.discountNgn))}</p>` : ""}
      <p style="margin:6px 0 18px;font-size:15px;font-weight:700;color:#5C1E2B;">Total: ${escapeHtml(formatNgn(payload.totalNgn))}</p>
      <a href="${escapeHtml(appUrl)}/admin" style="display:inline-block;background:#5C1E2B;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600;">Open Admin Portal</a>
    </div>
  </div>`;

  await sendResendEmail(
    to,
    `New Order ${payload.trackingCode} (${formatNgn(payload.totalNgn)} · ${formatFulfillmentLabel(payload.fulfillmentType)})`,
    html
  );
}

export async function sendReceiptUploadedAlert(payload: ReceiptAlertPayload): Promise<void> {
  const to = (await getEnvVar("ADMIN_ALERT_EMAIL")) || payload.fallbackAlertEmail;
  const appUrl = ((await getEnvVar("APP_URL")) || "https://coastlicious.com").replace(/\/+$/, "");

  const html = `
  <div style="font-family:Arial,sans-serif;background:#FAF7F2;padding:24px;color:#3B2A20;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD3C0;border-radius:16px;padding:24px;">
      <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.14em;color:#5C1E2B;text-transform:uppercase;">Payment Receipt Uploaded</p>
      <h1 style="margin:8px 0 6px;font-size:24px;color:#4D3423;">${escapeHtml(payload.trackingCode)} · ${escapeHtml(formatNgn(payload.totalNgn))}</h1>
      <p style="margin:0 0 18px;font-size:14px;color:#786557;">
        ${escapeHtml(payload.customerName)} uploaded a transfer receipt (${escapeHtml(formatFulfillmentLabel(payload.fulfillmentType))}). Review and confirm payment in Admin.
      </p>
      <a href="${escapeHtml(appUrl)}/admin" style="display:inline-block;background:#5C1E2B;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600;">Verify Receipt Now</a>
    </div>
  </div>`;

  await sendResendEmail(
    to,
    `Receipt Uploaded: ${payload.trackingCode} (${formatNgn(payload.totalNgn)})`,
    html
  );
}

export async function sendCustomerOrderPlacedEmail(
  payload: CustomerOrderPlacedPayload
): Promise<void> {
  const appUrl = ((await getEnvVar("APP_URL")) || "https://coastlicious.com").replace(/\/+$/, "");
  const trackUrl = `${appUrl}/track/${encodeURIComponent(payload.trackingCode)}`;
  const safeMapsUrl = sanitizeSafeUrl(payload.mapsUrl);
  const isCounterOrder =
    payload.fulfillmentType === "pickup" || payload.fulfillmentType === "in_shop";

  const rowsHtml = payload.items
    .map(
      (i) =>
        `<tr><td style="padding:7px 0;border-bottom:1px solid #EDE5D8;">${i.quantity}x ${escapeHtml(i.itemName)}</td><td style="padding:7px 0;border-bottom:1px solid #EDE5D8;text-align:right;font-weight:600;">${escapeHtml(formatNgn(i.lineTotalNgn))}</td></tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;background:#FAF7F2;padding:24px;color:#3B2A20;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD3C0;border-radius:16px;padding:24px;">
      <img src="${escapeHtml(appUrl)}/images/coast-logo.png" alt="COAST" height="52" style="display:block;height:52px;width:auto;margin-bottom:14px;" />
      <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.14em;color:#5C1E2B;text-transform:uppercase;">COAST Order Confirmation</p>
      <h1 style="margin:8px 0 6px;font-size:24px;color:#4D3423;">Thanks, ${escapeHtml(payload.customerName)}!</h1>
      <p style="margin:0 0 14px;font-size:14px;color:#786557;">
        Your order <strong style="color:#4D3423;">${escapeHtml(payload.trackingCode)}</strong> (${escapeHtml(formatFulfillmentLabel(payload.fulfillmentType))}) is logged.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:12px 0;">
        ${rowsHtml}
      </table>
      <p style="margin:6px 0 2px;font-size:13px;color:#786557;">Subtotal: ${escapeHtml(formatNgn(payload.subtotalNgn))}</p>
      ${payload.discountNgn > 0 && payload.promoCode ? `<p style="margin:2px 0;font-size:13px;color:#235C36;">Promo (${escapeHtml(payload.promoCode)}): -${escapeHtml(formatNgn(payload.discountNgn))}</p>` : ""}
      ${payload.deliveryFeeNgn > 0 ? `<p style="margin:2px 0;font-size:13px;color:#786557;">Delivery Fee: ${escapeHtml(formatNgn(payload.deliveryFeeNgn))}</p>` : ""}
      <p style="margin:8px 0 16px;font-size:16px;font-weight:700;color:#5C1E2B;">Total: ${escapeHtml(formatNgn(payload.totalNgn))}</p>

      <div style="background:#FAF7F2;border:1px solid #EDE5D8;border-radius:12px;padding:14px;margin-bottom:16px;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.12em;color:#5C1E2B;text-transform:uppercase;">Bank Transfer Details</p>
        <p style="margin:2px 0;font-size:13px;color:#4D3423;"><strong>Bank:</strong> ${escapeHtml(payload.bankName)}</p>
        <p style="margin:2px 0;font-size:13px;color:#4D3423;"><strong>Account Number:</strong> ${escapeHtml(payload.bankAccountNumber)}</p>
        <p style="margin:2px 0;font-size:13px;color:#4D3423;"><strong>Account Name:</strong> ${escapeHtml(payload.bankAccountName)}</p>
        <p style="margin:6px 0 0;font-size:12px;color:#786557;">Transfer ${escapeHtml(formatNgn(payload.totalNgn))} and upload your receipt on your live tracking page below.</p>
      </div>

      ${payload.deliveryAddress ? `<p style="margin:0 0 14px;font-size:13px;color:#4D3423;"><strong>Delivery Address:</strong> ${escapeHtml(payload.deliveryAddress)}</p>` : ""}
      ${isCounterOrder ? `<p style="margin:0 0 14px;font-size:13px;color:#4D3423;"><strong>Counter Location:</strong> ${escapeHtml(payload.pickupAddress)}${safeMapsUrl ? ` · <a href="${escapeHtml(safeMapsUrl)}" style="color:#5C1E2B;">Open Google Maps</a>` : ""}</p>` : ""}

      <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#5C1E2B;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600;">Track Order &amp; Upload Receipt</a>
    </div>
  </div>`;

  await sendResendEmail(
    payload.to,
    `COAST Order ${payload.trackingCode} Received (${formatNgn(payload.totalNgn)})`,
    html,
    payload.replyTo
  );
}

export async function sendCustomerOrderStatusEmail(
  payload: CustomerOrderStatusPayload
): Promise<void> {
  const appUrl = ((await getEnvVar("APP_URL")) || "https://coastlicious.com").replace(/\/+$/, "");
  const trackUrl = `${appUrl}/track/${encodeURIComponent(payload.trackingCode)}`;
  const safeMapsUrl = sanitizeSafeUrl(payload.mapsUrl);
  const isCounterOrder =
    payload.fulfillmentType === "pickup" || payload.fulfillmentType === "in_shop";

  let subject = `COAST Order ${payload.trackingCode} Update`;
  let eyebrow = "Order Update";
  let heading = `Order ${payload.trackingCode}`;
  let message = "Your order status has been updated.";
  let ctaLabel = "View Live Order Status";

  if (payload.status === "confirmed") {
    subject = `Payment Confirmed: COAST Order ${payload.trackingCode}`;
    eyebrow = "Payment Confirmed";
    heading = "Your payment has been confirmed";
    message =
      payload.fulfillmentType === "delivery"
        ? `We have confirmed your ${formatNgn(payload.totalNgn)} payment and started preparing your order for delivery.`
        : `We have confirmed your ${formatNgn(payload.totalNgn)} payment and started preparing your order for ${payload.fulfillmentType === "in_shop" ? "counter service" : "pickup"}.`;
  } else if (payload.status === "out_for_delivery") {
    subject = `Out for Delivery: COAST Order ${payload.trackingCode}`;
    eyebrow = "Out for Delivery";
    heading = "Your COAST order is on the way";
    message = "Our dispatch rider is heading to your submitted delivery address now.";
  } else if (payload.status === "ready") {
    subject = `Order Ready: COAST ${payload.trackingCode}`;
    eyebrow = "Order Ready";
    heading = "Your order is ready at the COAST counter";
    message = "Please head to the counter with your tracking code to collect your fresh order.";
  } else if (payload.status === "payment_declined") {
    subject = `Action Needed: COAST Order ${payload.trackingCode}`;
    eyebrow = "Receipt Needs Attention";
    heading = "Please check your transfer receipt";
    message = payload.reviewNote
      ? `Note from COAST: ${payload.reviewNote}`
      : "We could not verify that receipt yet. Please upload a clearer transfer screenshot on your tracking page.";
    ctaLabel = "Re-upload Transfer Receipt";
  }

  const html = `
  <div style="font-family:Arial,sans-serif;background:#FAF7F2;padding:24px;color:#3B2A20;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD3C0;border-radius:16px;padding:24px;">
      <img src="${escapeHtml(appUrl)}/images/coast-logo.png" alt="COAST" height="52" style="display:block;height:52px;width:auto;margin-bottom:14px;" />
      <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.14em;color:#5C1E2B;text-transform:uppercase;">${escapeHtml(eyebrow)}</p>
      <h1 style="margin:8px 0 6px;font-size:24px;color:#4D3423;">${escapeHtml(heading)}</h1>
      <p style="margin:0 0 12px;font-size:14px;color:#786557;">
        Hi ${escapeHtml(payload.customerName)}, tracking code <strong style="color:#4D3423;">${escapeHtml(payload.trackingCode)}</strong>:
      </p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#3B2A20;">
        ${escapeHtml(message)}
      </p>
      ${isCounterOrder && payload.status !== "payment_declined" ? `<p style="margin:0 0 16px;font-size:13px;color:#4D3423;"><strong>Pickup Counter:</strong> ${escapeHtml(payload.pickupAddress)}${safeMapsUrl ? ` · <a href="${escapeHtml(safeMapsUrl)}" style="color:#5C1E2B;">Open Google Maps</a>` : ""}</p>` : ""}
      <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#5C1E2B;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:600;">${escapeHtml(ctaLabel)}</a>
    </div>
  </div>`;

  await sendResendEmail(payload.to, subject, html, payload.replyTo);
}
