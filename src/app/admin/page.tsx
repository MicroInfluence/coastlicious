import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getMenuItems, getStoreSettings, OrderItemRecord, OrderRecord } from "@/lib/data";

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

  const [{ db }, menuItems, settings] = await Promise.all([
    getCloudflareEnv(),
    getMenuItems(true),
    getStoreSettings(),
  ]);

  let orders: OrderRecord[] = [];
  let messages: ContactMessageRow[] = [];

  if (db) {
    const ordersRes = await db
      .prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100")
      .all<OrderRecord>();
    const rawOrders = ordersRes.results ?? [];

    if (rawOrders.length > 0) {
      const ids = rawOrders.map((o) => o.id);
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

      orders = rawOrders.map((o) => ({ ...o, items: itemsMap.get(o.id) ?? [] }));
    }

    const msgRes = await db
      .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 50")
      .all<ContactMessageRow>();
    messages = msgRes.results ?? [];
  }

  return (
    <AdminDashboardClient
      adminName={session.name}
      adminEmail={session.email}
      initialOrders={orders}
      initialMenu={menuItems}
      initialSettings={settings}
      initialMessages={messages}
    />
  );
}
