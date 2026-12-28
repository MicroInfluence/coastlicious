export type OrderStatus =
  | "pending_payment"
  | "awaiting_verification"
  | "payment_declined"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export function formatNgn(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₦${safe.toLocaleString("en-NG")}`;
}

export function maskPhone(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.length <= 6) return "****";
  return `${trimmed.slice(0, 5)}***${trimmed.slice(-3)}`;
}

export function maskFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] || "Guest";
  return first.slice(0, 30);
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  let international = digits;
  if (digits.startsWith("0") && digits.length === 11) {
    international = `234${digits.slice(1)}`;
  }
  const base = `https://wa.me/${international}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function normalizeSocialUrl(handle: string, platform: "instagram" | "tiktok"): string {
  const clean = handle.trim().replace(/^@/, "");
  if (clean.startsWith("https://")) return clean;
  if (platform === "instagram") return `https://instagram.com/${clean}`;
  return `https://tiktok.com/@${clean}`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string; step: number }
> = {
  pending_payment: {
    label: "Awaiting Transfer",
    description: "Transfer the total below and upload your payment receipt so we can start cooking.",
    badgeClass: "bg-[#EDE5D8] text-[#4D3423] border-[#D8CBB8]",
    step: 1,
  },
  awaiting_verification: {
    label: "Verifying Payment",
    description: "Receipt received! Our team is confirming your bank transfer.",
    badgeClass: "bg-[#FBF3E0] text-[#7A5114] border-[#EAD4A4]",
    step: 2,
  },
  payment_declined: {
    label: "Receipt Issue",
    description: "We could not confirm your transfer. Please upload a clearer receipt or reach out on WhatsApp.",
    badgeClass: "bg-[#FCE8EA] text-[#8E2430] border-[#E7B5BC]",
    step: 1,
  },
  confirmed: {
    label: "Payment Confirmed",
    description: "Your payment is confirmed and your order is queued in the kitchen.",
    badgeClass: "bg-[#E9F3EC] text-[#235C36] border-[#BBDAC5]",
    step: 3,
  },
  preparing: {
    label: "Preparing Fresh",
    description: "We are wrapping, blending, and packing your COAST order fresh right now.",
    badgeClass: "bg-[#F5E9EC] text-[#5C1E2B] border-[#DEC0C7]",
    step: 4,
  },
  ready: {
    label: "Ready for Pickup",
    description: "Your order is packed and waiting for you at COAST.",
    badgeClass: "bg-[#E9F3EC] text-[#235C36] border-[#BBDAC5]",
    step: 5,
  },
  out_for_delivery: {
    label: "Out for Delivery",
    description: "Your order is on its way to your delivery address.",
    badgeClass: "bg-[#E9F3EC] text-[#235C36] border-[#BBDAC5]",
    step: 5,
  },
  completed: {
    label: "Completed",
    description: "Order delivered & enjoyed. Thank you for choosing COAST.",
    badgeClass: "bg-[#4D3423] text-[#FAF7F2] border-[#4D3423]",
    step: 6,
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled. Reach out on WhatsApp if you need help.",
    badgeClass: "bg-[#F2ECE6] text-[#6B5A4E] border-[#D8CEC4]",
    step: 0,
  },
};
