import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, Download, Minus, Plus } from "lucide-react";
import { FilterBar, FlashToast, InlineSelect } from "@/components/admin/list-tools";
import { GalleryUploader } from "@/components/admin/gallery-uploader";
import { Button } from "@/components/ui/button";
import { getResource, type ColumnDef } from "@/lib/admin/resources";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatTime } from "@/lib/utils";

const PAGE_SIZE = 50;

type Row = Record<string, unknown> & { id: string };

export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  return { title: getResource(resource)?.label ?? "Admin" };
}

export default async function ResourceList({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ resource: key }, sp] = await Promise.all([params, searchParams]);
  const resource = getResource(key);
  if (!resource) notFound();

  const supabase = await createClient();
  const page = Math.max(1, Number(sp.page) || 1);

  let query = supabase
    .from(resource.table)
    .select(resource.select ?? "*", { count: "exact" })
    .order(resource.order.column, { ascending: resource.order.ascending, nullsFirst: false });

  if (resource.filter && sp[resource.filter.param]) query = query.eq(resource.filter.column, sp[resource.filter.param]!);
  if (sp.q && resource.searchColumns?.length) {
    const term = sp.q.replace(/[%,()]/g, " ").trim();
    if (term) query = query.or(resource.searchColumns.map((c) => `${c}.ilike.%${term}%`).join(","));
  }
  query = query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Row[];

  // Filter options
  let filterOptions: { value: string; label: string }[] | undefined;
  if (resource.filter) {
    if (resource.filter.refTable) {
      const { data: refs } = await supabase.from(resource.filter.refTable).select(`id, ${resource.filter.refLabel}`).order(resource.filter.refLabel);
      filterOptions = ((refs ?? []) as unknown as Record<string, string>[]).map((r) => ({ value: r.id, label: r[resource.filter!.refLabel] }));
    } else {
      filterOptions = resource.fields.find((f) => f.name === resource.filter!.column)?.options;
      if (!filterOptions && resource.key === "messages") {
        filterOptions = ["general", "partnership", "sponsorship", "event_collaboration", "coach", "media"].map((v) => ({ value: v, label: v.replace("_", " ") }));
      }
    }
  }

  const inlineSelect = resource.fields.find((f) => f.name === "status" && f.type === "select");
  const exportQuery = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page" && k !== "saved" && k !== "deleted") as [string, string][]).toString();
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  let galleryEvents: { id: string; title: string }[] = [];
  if (resource.key === "gallery") {
    const { data: evs } = await supabase.from("events").select("id,title").order("starts_at", { ascending: false });
    galleryEvents = evs ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Suspense><FlashToast /></Suspense>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-primary">{resource.group}</p>
          <h1 className="display mt-2 text-5xl">{resource.label}</h1>
          {resource.description && <p className="mt-2 max-w-2xl text-sm text-ink/55">{resource.description}</p>}
        </div>
        <div className="flex gap-2">
          {resource.canExport && (
            <Button asChild size="sm" variant="subtle">
              <a href={`/admin/${resource.key}/export${exportQuery ? `?${exportQuery}` : ""}`}><Download /> Export CSV</a>
            </Button>
          )}
          {resource.canCreate && (
            <Button asChild size="sm"><Link href={`/admin/${resource.key}/new`}><Plus /> New {resource.singular.toLowerCase()}</Link></Button>
          )}
        </div>
      </div>

      {resource.key === "gallery" && <GalleryUploader events={galleryEvents} />}

      <div className="mt-8">
        <Suspense>
          <FilterBar filterParam={resource.filter?.param} filterLabel={resource.filter?.label} options={filterOptions} />
        </Suspense>
      </div>

      {error && <p className="mt-6 border-l-2 border-primary bg-primary/10 p-3 text-sm">{error.message}</p>}

      <div className="mt-4 overflow-x-auto border hairline">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface">
            <tr>
              {resource.columns.map((c) => (
                <th key={c.key} scope="col" className="eyebrow whitespace-nowrap px-4 py-3 text-[0.6rem] text-ink/45">{c.label}</th>
              ))}
              {resource.canEdit && <th className="px-4 py-3"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.06]">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-ink/[0.02]">
                {resource.columns.map((c) => (
                  <td key={c.key} className="max-w-xs px-4 py-3 align-middle">
                    {inlineSelect && c.key === "status" ? (
                      <InlineSelect resource={resource.key} id={row.id} field="status" value={String(row.status)} options={inlineSelect.options!} />
                    ) : (
                      <Cell row={row} col={c} />
                    )}
                  </td>
                ))}
                {resource.canEdit && (
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link href={`/admin/${resource.key}/${row.id}`} className="eyebrow text-[0.62rem] text-ink/60 hover:text-primary">
                      {resource.fields.some((f) => !f.readOnly && f.type !== "select") ? "Edit" : "Open"}
                    </Link>
                  </td>
                )}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={resource.columns.length + 1} className="px-4 py-16 text-center text-ink/50">
                  Nothing here yet.
                  {resource.canCreate && (
                    <> <Link href={`/admin/${resource.key}/new`} className="text-primary underline underline-offset-4">Add the first one</Link>.</>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-ink/50">
        <p>{count ?? 0} total</p>
        {totalPages > 1 && (
          <div className="flex items-center gap-3">
            {page > 1 && <Link href={`?${new URLSearchParams({ ...clean(sp), page: String(page - 1) })}`} className="hover:text-primary">Previous</Link>}
            <span>Page {page} of {totalPages}</span>
            {page < totalPages && <Link href={`?${new URLSearchParams({ ...clean(sp), page: String(page + 1) })}`} className="hover:text-primary">Next</Link>}
          </div>
        )}
      </div>
    </div>
  );
}

function clean(sp: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(sp).filter(([k, v]) => v && k !== "saved" && k !== "deleted")) as Record<string, string>;
}

function get(row: Row, key: string): unknown {
  return key.split(".").reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[k] : undefined), row);
}

function Cell({ row, col }: { row: Row; col: ColumnDef }) {
  const v = get(row, col.key);
  switch (col.kind) {
    case "image":
      return v ? (
        <Image src={String(v)} alt="" width={48} height={48} className="size-12 object-cover" />
      ) : (
        <div className="size-12 bg-gradient-to-br from-primary/40 to-surface-2" />
      );
    case "boolean":
      return v ? <Check className="size-4 text-primary" aria-label="Yes" /> : <Minus className="size-4 text-ink/30" aria-label="No" />;
    case "date":
      return v ? <span className="whitespace-nowrap text-ink/70">{formatDate(String(v), { month: "short" })}</span> : null;
    case "datetime":
      return v ? <span className="whitespace-nowrap text-ink/70">{formatDate(String(v), { month: "short" })}, {formatTime(String(v))}</span> : null;
    case "badge":
      return v ? <span className="whitespace-nowrap border hairline px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-ink/75">{String(v).replace("_", " ")}</span> : null;
    default:
      return <span className="line-clamp-2 text-ink/85">{v == null ? "" : String(v)}</span>;
  }
}
