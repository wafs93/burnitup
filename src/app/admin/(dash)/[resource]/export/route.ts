import { NextResponse, type NextRequest } from "next/server";
import { getResource } from "@/lib/admin/resources";
import { createClient } from "@/lib/supabase/server";

function csvEscape(v: unknown) {
  if (v == null) return "";
  let s = typeof v === "object" ? JSON.stringify(v) : String(v);
  // Guard against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource || !resource.canExport) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!user || !isAdmin) return new NextResponse("Unauthorised", { status: 401 });

  let query = supabase.from(resource.table).select(resource.select ?? "*").order(resource.order.column, { ascending: resource.order.ascending });
  const sp = req.nextUrl.searchParams;
  if (resource.filter && sp.get(resource.filter.param)) query = query.eq(resource.filter.column, sp.get(resource.filter.param)!);
  const q = sp.get("q");
  if (q && resource.searchColumns?.length) {
    const term = q.replace(/[%,()]/g, " ").trim();
    if (term) query = query.or(resource.searchColumns.map((c) => `${c}.ilike.%${term}%`).join(","));
  }

  const { data, error } = await query.limit(10000);
  if (error) return new NextResponse(error.message, { status: 500 });

  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  const flat = rows.map((r) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r)) {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        for (const [k2, v2] of Object.entries(v as Record<string, unknown>)) out[`${k === "events" ? "event" : k}_${k2}`] = v2;
      } else out[k] = v;
    }
    return out;
  });
  const headers = Array.from(new Set(flat.flatMap((r) => Object.keys(r)))).filter((h) => h !== "id");
  const csv = [headers.join(","), ...flat.map((r) => headers.map((h) => csvEscape(r[h])).join(","))].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="burnitup-${resource.key}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
