import { NextResponse } from "next/server";
import { getMenuItems, getStoreSettings } from "@/lib/data";

export async function GET() {
  const [items, settings] = await Promise.all([getMenuItems(false), getStoreSettings()]);
  return NextResponse.json({
    items,
    deliveryFeeNgn: settings.delivery_fee_ngn,
    openingHours: settings.opening_hours,
  });
}
