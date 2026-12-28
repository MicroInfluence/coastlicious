import { getEnvVar } from "./cloudflare";
import { formatFulfillmentLabel, formatNgn, FulfillmentType } from "./format";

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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendResendEmail(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  const apiKey = await getEnvVar("RESEND_API_KEY");
  if (!apiKey || !to) return;

  const from =
    (await getEnvVar("RESEND_FROM_EMAIL")) || "COAST Orders <orders@coastlicious.com>";

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    // Email failure must never block guest checkout or receipt upload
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
