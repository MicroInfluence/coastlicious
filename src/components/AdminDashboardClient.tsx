"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  Check,
  ExternalLink,
  ImagePlus,
  LogOut,
  Plus,
  Power,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Volume2,
} from "lucide-react";
import { AdminQrCard } from "./AdminQrCard";
import { OrderRecord } from "@/lib/data";
import { formatFulfillmentLabel, formatNgn, ORDER_STATUS_META, OrderStatus } from "@/lib/format";
import { MenuCategory, MenuItem, PromoCodeRecord, StoreSettings } from "@/lib/seed-data";

interface ContactMessageRow {
  id: number;
  name: string;
  phone_or_email: string;
  message: string;
  created_at: string;
}

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 crisp chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function AdminDashboardClient({
  adminName,
  adminEmail,
  initialOrders,
  initialMenu,
  initialSettings,
  initialMessages,
  initialPromos,
  appUrl,
}: {
  adminName: string;
  adminEmail: string;
  initialOrders: OrderRecord[];
  initialMenu: MenuItem[];
  initialSettings: StoreSettings;
  initialMessages: ContactMessageRow[];
  initialPromos: PromoCodeRecord[];
  appUrl: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "menu" | "promos" | "settings">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [declineNotes, setDeclineNotes] = useState<Record<string, string>>({});
  const [busyOrderCode, setBusyOrderCode] = useState<string | null>(null);

  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [liveAlertBanner, setLiveAlertBanner] = useState<string | null>(null);
  const seenOrdersRef = useRef<Map<string, string | null>>(
    new Map(initialOrders.map((o) => [o.tracking_code, o.receipt_uploaded_at]))
  );

  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenu);
  const [savingMenuId, setSavingMenuId] = useState<number | null>(null);
  const [uploadingImageId, setUploadingImageId] = useState<number | null>(null);
  const [newItem, setNewItem] = useState<{
    name: string;
    category: MenuCategory;
    portionSize: string;
    priceNgn: string;
    description: string;
  }>({
    name: "",
    category: "shawarma",
    portionSize: "",
    priceNgn: "3500",
    description: "",
  });

  const [promos, setPromos] = useState<PromoCodeRecord[]>(initialPromos);
  const [newPromo, setNewPromo] = useState<{
    code: string;
    discountType: "percent" | "fixed";
    discountValue: string;
    minOrderNgn: string;
    maxUses: string;
  }>({
    code: "",
    discountType: "percent",
    discountValue: "10",
    minOrderNgn: "0",
    maxUses: "",
  });
  const [promoMsg, setPromoMsg] = useState("");

  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [togglingStore, setTogglingStore] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");
  const [messages] = useState<ContactMessageRow[]>(initialMessages);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  const fireAlert = useCallback((title: string, body: string) => {
    setLiveAlertBanner(`${title}: ${body}`);
    playNotificationChime();
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification(title, { body, icon: "/images/apple-touch-icon.png" });
      } catch {
        // Ignore browser notification failure
      }
    }
  }, []);

  const refreshOrders = useCallback(
    async (notifyNew = false) => {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { orders?: OrderRecord[] };
      if (!data.orders) return;

      if (notifyNew && alertsEnabled) {
        for (const order of data.orders) {
          const prevSeen = seenOrdersRef.current.get(order.tracking_code);
          if (prevSeen === undefined) {
            fireAlert(
              `New COAST Order ${order.tracking_code}`,
              `${formatNgn(order.total_ngn)} · ${formatFulfillmentLabel(order.fulfillment_type)} · ${order.customer_name}`
            );
            break;
          } else if (prevSeen === null && order.receipt_uploaded_at !== null) {
            fireAlert(
              `Receipt Uploaded: ${order.tracking_code}`,
              `${order.customer_name} uploaded a transfer receipt (${formatNgn(order.total_ngn)}).`
            );
            break;
          }
        }
      }

      seenOrdersRef.current = new Map(
        data.orders.map((o) => [o.tracking_code, o.receipt_uploaded_at])
      );
      setOrders(data.orders);
    },
    [alertsEnabled, fireAlert]
  );

  useEffect(() => {
    if (!alertsEnabled) return;
    const id = window.setInterval(() => {
      void refreshOrders(true);
    }, 15000);
    return () => window.clearInterval(id);
  }, [alertsEnabled, refreshOrders]);

  async function toggleBrowserAlerts() {
    if (alertsEnabled) {
      setAlertsEnabled(false);
      return;
    }
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // Continue with in-page chime + banner
      }
    }
    playNotificationChime();
    setAlertsEnabled(true);
  }

  async function toggleAcceptingOrders() {
    setTogglingStore(true);
    try {
      const nextState = settings.accepting_orders !== 1;
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acceptingOrders: nextState }),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings?: StoreSettings };
        if (data.settings) setSettings(data.settings);
      }
    } finally {
      setTogglingStore(false);
    }
  }

  async function updateOrderStatus(
    trackingCode: string,
    status: OrderStatus,
    reviewNote?: string
  ) {
    setBusyOrderCode(trackingCode);
    try {
      const res = await fetch(`/api/admin/orders/${trackingCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reviewNote: reviewNote ?? null }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order?: OrderRecord };
        if (data.order) {
          setOrders((prev) =>
            prev.map((o) => (o.tracking_code === trackingCode ? data.order! : o))
          );
        }
      }
    } finally {
      setBusyOrderCode(null);
    }
  }

  async function saveMenuItem(item: MenuItem) {
    setSavingMenuId(item.id);
    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          category: item.category,
          portionSize: item.portion_size,
          description: item.description,
          priceNgn: Number(item.price_ngn),
          isAvailable: item.is_available === 1,
          isFeatured: item.is_featured === 1,
          sortOrder: Number(item.sort_order),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item?: MenuItem };
        if (data.item) {
          setMenuItems((prev) => prev.map((m) => (m.id === item.id ? data.item! : m)));
        }
      }
    } finally {
      setSavingMenuId(null);
    }
  }

  async function uploadMenuPhoto(itemId: number, file: File) {
    setUploadingImageId(itemId);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch(`/api/admin/menu/${itemId}/image`, {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (res.ok && data.imageUrl) {
        setMenuItems((prev) =>
          prev.map((m) => (m.id === itemId ? { ...m, image_url: data.imageUrl! } : m))
        );
      } else {
        alert(data.error ?? "Photo upload failed.");
      }
    } finally {
      setUploadingImageId(null);
    }
  }

  async function createMenuItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newItem.name,
        category: newItem.category,
        portionSize: newItem.portionSize,
        priceNgn: Number.parseInt(newItem.priceNgn, 10) || 1500,
        description: newItem.description,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item?: MenuItem };
      if (data.item) {
        setMenuItems((prev) => [...prev, data.item!]);
        setNewItem({
          name: "",
          category: "shawarma",
          portionSize: "",
          priceNgn: "3500",
          description: "",
        });
      }
    }
  }

  async function deleteMenuItem(id: number) {
    const res = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
    }
  }

  async function createPromo(e: React.FormEvent) {
    e.preventDefault();
    setPromoMsg("");
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newPromo.code,
        discountType: newPromo.discountType,
        discountValue: Number.parseInt(newPromo.discountValue, 10) || 10,
        minOrderNgn: Number.parseInt(newPromo.minOrderNgn, 10) || 0,
        maxUses: newPromo.maxUses.trim() ? Number.parseInt(newPromo.maxUses, 10) : null,
      }),
    });
    const data = (await res.json()) as { promo?: PromoCodeRecord; error?: string };
    if (!res.ok || !data.promo) {
      setPromoMsg(data.error ?? "Unable to create promo code.");
      return;
    }
    setPromos((prev) => [data.promo!, ...prev]);
    setNewPromo({ code: "", discountType: "percent", discountValue: "10", minOrderNgn: "0", maxUses: "" });
  }

  async function togglePromo(promo: PromoCodeRecord) {
    const res = await fetch(`/api/admin/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: promo.is_active !== 1 }),
    });
    if (res.ok) {
      const data = (await res.json()) as { promo?: PromoCodeRecord };
      if (data.promo) {
        setPromos((prev) => prev.map((p) => (p.id === promo.id ? data.promo! : p)));
      }
    }
  }

  async function deletePromo(id: number) {
    const res = await fetch(`/api/admin/promos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPromos((prev) => prev.filter((p) => p.id !== id));
    }
  }

  async function saveStoreSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          whatsappPhone: settings.whatsapp_phone,
          businessEmail: settings.business_email,
          mapsUrl: settings.maps_url,
          instagramHandle: settings.instagram_handle,
          tiktokHandle: settings.tiktok_handle,
          bankName: settings.bank_name,
          bankAccountNumber: settings.bank_account_number,
          bankAccountName: settings.bank_account_name,
          deliveryFeeNgn: Number(settings.delivery_fee_ngn),
          pickupAddress: settings.pickup_address,
          openingHours: settings.opening_hours,
          acceptingOrders: settings.accepting_orders === 1,
          closedMessage: settings.closed_message,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings?: StoreSettings };
        if (data.settings) setSettings(data.settings);
        setSettingsMsg("Store settings saved.");
      } else {
        setSettingsMsg("Could not save settings. Check all fields.");
      }
    } finally {
      setSavingSettings(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwError("");
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setPwError(data.error ?? "Unable to update password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwMsg("Password updated.");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const filteredOrders = orders.filter((order) => {
    if (orderFilter !== "all" && order.status !== orderFilter) return false;
    const q = orderSearch.trim().toUpperCase();
    if (!q) return true;
    return (
      order.tracking_code.includes(q) ||
      order.customer_name.toUpperCase().includes(q) ||
      order.customer_phone.includes(q)
    );
  });

  const isStoreOpen = settings.accepting_orders === 1;

  return (
    <div className="coast-container py-10 space-y-6">
      {liveAlertBanner && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#BBDAC5] bg-[#E9F3EC] px-5 py-3.5 text-sm text-[#235C36]">
          <span className="font-semibold">{liveAlertBanner}</span>
          <button
            type="button"
            onClick={() => setLiveAlertBanner(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-3xl border border-[#DFD3C0] bg-white p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            COAST Staff Portal · {adminEmail}
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#4D3423]">
            Welcome, {adminName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={togglingStore}
            onClick={() => void toggleAcceptingOrders()}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              isStoreOpen
                ? "border-[#BBDAC5] bg-[#E9F3EC] text-[#235C36] hover:opacity-90"
                : "border-[#E7B5BC] bg-[#FCE8EA] text-[#8E2430] hover:opacity-90"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{isStoreOpen ? "Accepting Orders" : "Orders Paused"}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleBrowserAlerts()}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              alertsEnabled
                ? "border-[#5C1E2B] bg-[#5C1E2B] text-white"
                : "border-[#DFD3C0] bg-[#FAF7F2] text-[#4D3423] hover:border-[#5C1E2B]"
            }`}
          >
            {alertsEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            <span>{alertsEnabled ? "Browser Alerts ON" : "Enable Browser Alerts"}</span>
          </button>

          {alertsEnabled && (
            <button
              type="button"
              onClick={playNotificationChime}
              title="Test chime sound"
              className="inline-flex items-center gap-1 rounded-full border border-[#DFD3C0] bg-white px-3 py-2 text-xs font-semibold text-[#4D3423] hover:border-[#5C1E2B]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Test Chime</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void refreshOrders(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#4D3423] hover:border-[#5C1E2B]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4D3423] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C1E2B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "orders", label: `Orders (${orders.length})` },
            { key: "menu", label: `Menu & Photos (${menuItems.length})` },
            { key: "promos", label: `Promos & QR (${promos.length})` },
            { key: "settings", label: `Settings & Inbox (${messages.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
              activeTab === tab.key
                ? "bg-[#5C1E2B] text-white"
                : "border border-[#DFD3C0] bg-white text-[#4D3423] hover:bg-[#EDE5D8]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 rounded-3xl border border-[#EDE5D8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#4D3423] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="awaiting_verification">Awaiting Verification</option>
              <option value="pending_payment">Order Placed (Unpaid)</option>
              <option value="confirmed">Payment Confirmed</option>
              <option value="ready">Order Ready</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="completed">Completed</option>
              <option value="payment_declined">Receipt Issue</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <label className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786557]" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search CST- code, name, phone..."
                className="w-full rounded-full border border-[#DFD3C0] bg-[#FAF7F2] py-2 pl-10 pr-4 text-xs text-[#4D3423] focus:outline-none"
              />
            </label>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#DFD3C0] bg-white p-12 text-center text-sm text-[#786557]">
              No matching orders yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const busy = busyOrderCode === order.tracking_code;
                return (
                  <div
                    key={order.tracking_code}
                    className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-lg font-bold text-[#4D3423]">
                            {order.tracking_code}
                          </span>
                          <span
                            className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-medium uppercase text-[#786557]">
                            {formatFulfillmentLabel(order.fulfillment_type)}
                          </span>
                          {order.promo_code && order.discount_ngn > 0 && (
                            <span className="rounded-full bg-[#E9F3EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#235C36]">
                              Promo: {order.promo_code} (-{formatNgn(order.discount_ngn)})
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#4D3423]">
                          {order.customer_name} · {order.customer_phone}
                          {order.customer_email ? ` · ${order.customer_email}` : ""}
                        </p>
                        {order.delivery_address && (
                          <p className="mt-1 text-xs text-[#786557]">
                            Address: {order.delivery_address}
                            {order.delivery_note ? ` (${order.delivery_note})` : ""}
                          </p>
                        )}
                        {order.kitchen_note && (
                          <p className="mt-1 text-xs font-medium text-[#5C1E2B]">
                            Kitchen note: {order.kitchen_note}
                          </p>
                        )}
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-lg font-bold text-[#5C1E2B]">
                          {formatNgn(order.total_ngn)}
                        </p>
                        <p className="text-xs text-[#786557]">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#FAF7F2] p-3.5 text-xs text-[#4D3423]">
                      <ul className="space-y-1">
                        {(order.items ?? []).map((item) => (
                          <li key={item.id} className="flex justify-between">
                            <span>
                              {item.quantity}x {item.item_name}
                            </span>
                            <span className="font-semibold">{formatNgn(item.line_total_ngn)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {order.receipt_key && (
                        <a
                          href={`/api/media/${order.receipt_key}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#5C1E2B] bg-white px-4 py-1.5 text-xs font-semibold text-[#5C1E2B] hover:bg-[#FAF7F2]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Payment Receipt
                        </a>
                      )}

                      {(order.status === "awaiting_verification" ||
                        order.status === "pending_payment") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateOrderStatus(order.tracking_code, "confirmed")
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#235C36] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Confirm Payment
                        </button>
                      )}

                      {(order.status === "confirmed" || order.status === "preparing") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateOrderStatus(
                              order.tracking_code,
                              order.fulfillment_type === "delivery"
                                ? "out_for_delivery"
                                : "ready"
                            )
                          }
                          className="rounded-full bg-[#5C1E2B] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          {order.fulfillment_type === "delivery"
                            ? "Out for Delivery"
                            : "Order Ready"}
                        </button>
                      )}

                      {(order.status === "ready" ||
                        order.status === "out_for_delivery") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateOrderStatus(order.tracking_code, "completed")
                          }
                          className="rounded-full bg-[#4D3423] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Mark Done
                        </button>
                      )}

                      {order.status !== "completed" && order.status !== "cancelled" && (
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                          <input
                            type="text"
                            placeholder="Decline reason (optional)"
                            value={declineNotes[order.tracking_code] ?? ""}
                            onChange={(e) =>
                              setDeclineNotes((prev) => ({
                                ...prev,
                                [order.tracking_code]: e.target.value,
                              }))
                            }
                            className="rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1 text-xs text-[#4D3423]"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void updateOrderStatus(
                                order.tracking_code,
                                "payment_declined",
                                declineNotes[order.tracking_code] ||
                                  "Could not match bank transfer. Please re-upload clearer receipt."
                              )
                            }
                            className="rounded-full border border-[#E7B5BC] bg-[#FCE8EA] px-3.5 py-1.5 text-xs font-semibold text-[#8E2430]"
                          >
                            Decline Receipt
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void updateOrderStatus(order.tracking_code, "cancelled")
                            }
                            className="rounded-full border border-[#DFD3C0] px-3.5 py-1.5 text-xs font-semibold text-[#786557]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MENU TAB */}
      {activeTab === "menu" && (
        <div className="space-y-8">
          <div className="grid gap-5 md:grid-cols-2">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-[#EDE5D8] bg-white p-5 space-y-4"
              >
                <div className="flex gap-4">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover bg-[#EDE5D8]"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        setMenuItems((prev) =>
                          prev.map((m) => (m.id === item.id ? { ...m, name: e.target.value } : m))
                        )
                      }
                      className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-sm font-semibold text-[#4D3423]"
                    />
                    <div className="flex gap-2">
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setMenuItems((prev) =>
                            prev.map((m) =>
                              m.id === item.id
                                ? { ...m, category: e.target.value as MenuCategory }
                                : m
                            )
                          )
                        }
                        className="rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#4D3423]"
                      >
                        <option value="shawarma">Shawarma</option>
                        <option value="smoothies">Smoothie Bar</option>
                        <option value="juice">Juice &amp; Water</option>
                        <option value="fruit_salad">Fruit Salad</option>
                      </select>
                      <input
                        type="number"
                        value={item.price_ngn}
                        onChange={(e) =>
                          setMenuItems((prev) =>
                            prev.map((m) =>
                              m.id === item.id
                                ? { ...m, price_ngn: Number.parseInt(e.target.value, 10) || 0 }
                                : m
                            )
                          )
                        }
                        className="w-28 rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#5C1E2B]"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Size / Portion (e.g. 500ml Cup)"
                      value={item.portion_size}
                      onChange={(e) =>
                        setMenuItems((prev) =>
                          prev.map((m) =>
                            m.id === item.id ? { ...m, portion_size: e.target.value } : m
                          )
                        )
                      }
                      className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#786557]"
                    />
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) =>
                    setMenuItems((prev) =>
                      prev.map((m) =>
                        m.id === item.id ? { ...m, description: e.target.value } : m
                      )
                    )
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#4D3423]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3 text-xs text-[#4D3423]">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={item.is_available === 1}
                        onChange={(e) =>
                          setMenuItems((prev) =>
                            prev.map((m) =>
                              m.id === item.id
                                ? { ...m, is_available: e.target.checked ? 1 : 0 }
                                : m
                            )
                          )
                        }
                      />
                      <span>Available</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={item.is_featured === 1}
                        onChange={(e) =>
                          setMenuItems((prev) =>
                            prev.map((m) =>
                              m.id === item.id
                                ? { ...m, is_featured: e.target.checked ? 1 : 0 }
                                : m
                            )
                          )
                        }
                      />
                      <span>Featured</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#4D3423] hover:border-[#5C1E2B]">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>
                        {uploadingImageId === item.id ? "Uploading..." : "Swap Photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void uploadMenuPhoto(item.id, file);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={savingMenuId === item.id}
                      onClick={() => void saveMenuItem(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#5C1E2B] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{savingMenuId === item.id ? "Saving..." : "Save"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void deleteMenuItem(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-full border border-[#E7B5BC] p-1.5 text-[#8E2430] hover:bg-[#FCE8EA]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={createMenuItem}
            className="rounded-3xl border border-[#DFD3C0] bg-white p-6 space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Add New Menu Item
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Item name"
                value={newItem.name}
                onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))}
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              />
              <select
                value={newItem.category}
                onChange={(e) =>
                  setNewItem((p) => ({ ...p, category: e.target.value as MenuCategory }))
                }
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              >
                <option value="shawarma">Shawarma</option>
                <option value="smoothies">Smoothie Bar</option>
                <option value="juice">Juice &amp; Water</option>
                <option value="fruit_salad">Fruit Salad</option>
              </select>
              <input
                type="text"
                placeholder="Size / Portion (e.g. 500ml Cup)"
                value={newItem.portionSize}
                onChange={(e) => setNewItem((p) => ({ ...p, portionSize: e.target.value }))}
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={100}
                placeholder="Price (NGN)"
                value={newItem.priceNgn}
                onChange={(e) => setNewItem((p) => ({ ...p, priceNgn: e.target.value }))}
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Short description..."
              value={newItem.description}
              onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4D3423] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#5C1E2B]"
            >
              <Plus className="h-4 w-4" />
              Add Item (Upload photo right after)
            </button>
          </form>
        </div>
      )}

      {/* PROMOS & QR TAB */}
      {activeTab === "promos" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={createPromo}
              className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4"
            >
              <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
                Create Promo Code
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[#4D3423]">Code *</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. COAST10"
                    value={newPromo.code}
                    onChange={(e) =>
                      setNewPromo((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                    }
                    className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm uppercase"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[#4D3423]">Type</span>
                  <select
                    value={newPromo.discountType}
                    onChange={(e) =>
                      setNewPromo((p) => ({
                        ...p,
                        discountType: e.target.value as "percent" | "fixed",
                      }))
                    }
                    className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                  >
                    <option value="percent">Percentage (% off)</option>
                    <option value="fixed">Fixed Amount (NGN off)</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[#4D3423]">
                    {newPromo.discountType === "percent" ? "Percent (1-90)" : "Amount (NGN)"}
                  </span>
                  <input
                    type="number"
                    required
                    min={1}
                    max={newPromo.discountType === "percent" ? 90 : 100000}
                    value={newPromo.discountValue}
                    onChange={(e) =>
                      setNewPromo((p) => ({ ...p, discountValue: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[#4D3423]">Min Order (NGN)</span>
                  <input
                    type="number"
                    min={0}
                    value={newPromo.minOrderNgn}
                    onChange={(e) =>
                      setNewPromo((p) => ({ ...p, minOrderNgn: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                  />
                </label>

                <label className="space-y-1 text-xs sm:col-span-2">
                  <span className="font-medium text-[#4D3423]">Max Uses (optional)</span>
                  <input
                    type="number"
                    min={1}
                    placeholder="Leave blank for unlimited"
                    value={newPromo.maxUses}
                    onChange={(e) => setNewPromo((p) => ({ ...p, maxUses: e.target.value }))}
                    className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
                  />
                </label>
              </div>
              {promoMsg && <p className="text-xs text-[#8E2430]">{promoMsg}</p>}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#5C1E2B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
              >
                <Plus className="h-4 w-4" />
                Create Promo
              </button>
            </form>

            <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Active &amp; Saved Codes ({promos.length})
              </h3>
              {promos.length === 0 ? (
                <p className="text-xs text-[#786557]">No promo codes created yet.</p>
              ) : (
                <ul className="divide-y divide-[#EDE5D8]">
                  {promos.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#4D3423]">{p.code}</p>
                        <p className="text-[#786557]">
                          {p.discount_type === "percent"
                            ? `${p.discount_value}% off`
                            : `${formatNgn(p.discount_value)} off`}
                          {p.min_order_ngn > 0 ? ` · Min ${formatNgn(p.min_order_ngn)}` : ""}
                          {" · "}Used {p.used_count}
                          {p.max_uses !== null ? `/${p.max_uses}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void togglePromo(p)}
                          className={`rounded-full px-3 py-1 font-semibold ${
                            p.is_active === 1
                              ? "bg-[#E9F3EC] text-[#235C36]"
                              : "bg-[#F2ECE6] text-[#786557]"
                          }`}
                        >
                          {p.is_active === 1 ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deletePromo(p.id)}
                          aria-label={`Delete ${p.code}`}
                          className="rounded-full border border-[#E7B5BC] p-1.5 text-[#8E2430]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <AdminQrCard defaultMenuUrl={`${appUrl}/menu`} />
          </div>
        </div>
      )}

      {/* SETTINGS & MESSAGES TAB */}
      {activeTab === "settings" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={saveStoreSettings}
            className="lg:col-span-7 rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4"
          >
            <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
              Store, Bank &amp; Social Settings
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Bank Name</span>
                <input
                  type="text"
                  required
                  value={settings.bank_name}
                  onChange={(e) => setSettings((s) => ({ ...s, bank_name: e.target.value }))}
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Account Number</span>
                <input
                  type="text"
                  required
                  value={settings.bank_account_number}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, bank_account_number: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Account Name</span>
                <input
                  type="text"
                  required
                  value={settings.bank_account_name}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, bank_account_name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Delivery Fee (NGN)</span>
                <input
                  type="number"
                  required
                  min={0}
                  value={settings.delivery_fee_ngn}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      delivery_fee_ngn: Number.parseInt(e.target.value, 10) || 0,
                    }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Call / WhatsApp</span>
                <input
                  type="text"
                  required
                  value={settings.whatsapp_phone}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, whatsapp_phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Business Email (Order Alerts)</span>
                <input
                  type="email"
                  required
                  value={settings.business_email}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, business_email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#4D3423]">Google Maps Link</span>
                <input
                  type="url"
                  required
                  value={settings.maps_url}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, maps_url: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">Instagram Handle or URL</span>
                <input
                  type="text"
                  required
                  value={settings.instagram_handle}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, instagram_handle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#4D3423]">TikTok Handle or URL</span>
                <input
                  type="text"
                  required
                  value={settings.tiktok_handle}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, tiktok_handle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#4D3423]">Opening Hours</span>
                <input
                  type="text"
                  required
                  value={settings.opening_hours}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, opening_hours: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[#4D3423]">Pickup Address / Instructions</span>
              <textarea
                rows={2}
                required
                value={settings.pickup_address}
                onChange={(e) => setSettings((s) => ({ ...s, pickup_address: e.target.value }))}
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[#4D3423]">Closed Notice Message</span>
              <input
                type="text"
                maxLength={240}
                value={settings.closed_message}
                onChange={(e) => setSettings((s) => ({ ...s, closed_message: e.target.value }))}
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2"
              />
            </label>

            {settingsMsg && (
              <p className="text-xs font-semibold text-[#235C36]">{settingsMsg}</p>
            )}

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
            >
              <Save className="h-4 w-4" />
              <span>{savingSettings ? "Saving..." : "Save Store Settings"}</span>
            </button>
          </form>

          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={changePassword}
              className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3"
            >
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Change Staff Password
              </h3>
              <input
                type="password"
                required
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="New password (8+ chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-2 text-sm"
              />
              {pwError && <p className="text-xs text-[#8E2430]">{pwError}</p>}
              {pwMsg && <p className="text-xs text-[#235C36]">{pwMsg}</p>}
              <button
                type="submit"
                className="rounded-full bg-[#4D3423] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5C1E2B]"
              >
                Update Password
              </button>
            </form>

            <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Contact Messages ({messages.length})
              </h3>
              {messages.length === 0 ? (
                <p className="text-xs text-[#786557]">No customer inquiries yet.</p>
              ) : (
                <ul className="space-y-3 max-h-80 overflow-y-auto">
                  {messages.map((msg) => (
                    <li
                      key={msg.id}
                      className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-3.5 text-xs space-y-1"
                    >
                      <p className="font-semibold text-[#4D3423]">
                        {msg.name} · {msg.phone_or_email}
                      </p>
                      <p className="text-[#786557]">{msg.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
