import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv, getEnvVar } from "@/lib/cloudflare";
import { getMenuItems, getStoreSettings, OrderItemRecord, OrderRecord } from "@/lib/data";
import { PromoCodeRecord } from "@/lib/seed-data";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export const dynamic = "force-dynamic";

interface ContactMessageRow {
  id: number;
  name: string;
  phone_or_email: string;
  message: string;
  created_at: string;
}

export default async function AdminPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect("/admin/login");
  }

  const [{ db }, menuItems, settings, envAppUrl] = await Promise.all([
    getCloudflareEnv(),
    getMenuItems(true),
    getStoreSettings(),
    getEnvVar("APP_URL"),
  ]);

  let orders: OrderRecord[] = [];
  let messages: ContactMessageRow[] = [];
  let promos: PromoCodeRecord[] = [];

  if (db) {
    const ordersRes = await db
      .prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100")
      .all<OrderRecord>();
    const rawOrders = ordersRes.results ?? [];

    if (rawOrders.length > 0) {
      const ids = rawOrders.map((o: OrderRecord) => o.id);
      const placeholders = ids.map(() => "?").join(", ");
      const itemsRes = await db
        .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
        .bind(...ids)
        .all<OrderItemRecord>();

      const itemsMap = new Map<number, OrderItemRecord[]>();
      for (const item of itemsRes.results ?? []) {
        const list = itemsMap.get(item.order_id) ?? [];
        list.push(item);
        itemsMap.set(item.order_id, list);
      }

      orders = rawOrders.map((o: OrderRecord) => ({ ...o, items: itemsMap.get(o.id) ?? [] }));
    }

    const msgRes = await db
      .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 50")
      .all<ContactMessageRow>();
    messages = msgRes.results ?? [];

    try {
      const promoRes = await db
        .prepare("SELECT * FROM promo_codes ORDER BY id DESC")
        .all<PromoCodeRecord>();
      promos = promoRes.results ?? [];
    } catch {
      promos = [];
    }
  }

  const appUrl = (envAppUrl || "https://coastlicious.com").replace(/\/+$/, "");

  return (
    <AdminDashboardClient
      adminName={session.name}
      adminEmail={session.email}
      initialOrders={orders}
      initialMenu={menuItems}
      initialSettings={settings}
      initialMessages={messages}
      initialPromos={promos}
      appUrl={appUrl}
    />
  );
}
