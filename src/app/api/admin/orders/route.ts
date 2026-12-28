import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { OrderItemRecord, OrderRecord } from "@/lib/data";
import { cleanText } from "@/lib/sanitize";

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ orders: [] });
  }

  const { searchParams } = new URL(request.url);
  const statusFilter = cleanText(searchParams.get("status") ?? "", 40);
  const search = cleanText(searchParams.get("q") ?? "", 60).toUpperCase();

  const clauses: string[] = [];
  const binds: (string | number)[] = [];

  if (statusFilter && statusFilter !== "all") {
    clauses.push("status = ?");
    binds.push(statusFilter);
  }

  if (search) {
    clauses.push("(upper(tracking_code) LIKE ? OR upper(customer_name) LIKE ? OR customer_phone LIKE ?)");
    const like = `%${search}%`;
    binds.push(like, like, like);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const ordersRes = await db
    .prepare(`SELECT * FROM orders ${whereSql} ORDER BY id DESC LIMIT 100`)
    .bind(...binds)
    .all<OrderRecord>();

  const orders = ordersRes.results ?? [];
  if (orders.length === 0) {
    return NextResponse.json({ orders: [] });
  }

  const ids = orders.map((o) => o.id);
  const placeholders = ids.map(() => "?").join(", ");
  const itemsRes = await db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .bind(...ids)
    .all<OrderItemRecord>();

  const itemsByOrderId = new Map<number, OrderItemRecord[]>();
  for (const item of itemsRes.results ?? []) {
    const arr = itemsByOrderId.get(item.order_id) ?? [];
    arr.push(item);
    itemsByOrderId.set(item.order_id, arr);
  }

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      items: itemsByOrderId.get(o.id) ?? [],
    })),
  });
}
