import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { RecordForm, type RefOptions } from "@/components/admin/record-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { getResource } from "@/lib/admin/resources";
import { createClient } from "@/lib/supabase/server";
import { deleteRecord, saveRecord } from "../../../actions";

export async function generateMetadata({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const r = getResource(resource);
  return { title: r ? `${id === "new" ? "New" : "Edit"} ${r.singular.toLowerCase()}` : "Admin" };
}

function toLagosLocal(iso: unknown) {
  if (!iso) return "";
  const d = new Date(String(iso));
  return new Date(d.getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);
}

export default async function EditRecordPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource: key, id } = await params;
  const resource = getResource(key);
  if (!resource || !resource.canEdit) notFound();
  const isNew = id === "new";
  if (isNew && !resource.canCreate) notFound();

  const supabase = await createClient();

  let record: Record<string, unknown> = {};
  if (!isNew) {
    const { data } = await supabase.from(resource.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    record = data;
    if (resource.key === "messages" && data.status === "new") {
      await supabase.from("contact_messages").update({ status: "read" }).eq("id", id);
      record.status = "read";
    }
  }

  // Prepare values for the form
  const values: Record<string, unknown> = {};
  const refOptions: RefOptions = {};
  for (const f of resource.fields) {
    if (f.type === "datetime") values[f.name] = toLagosLocal(record[f.name]);
    else if (f.type === "multi") {
      if (!isNew) {
        const { data } = await supabase.from(f.joinTable!).select(f.joinOther!).eq(f.joinSelf!, id);
        values[f.name] = ((data ?? []) as unknown as Record<string, string>[]).map((r) => r[f.joinOther!]);
      } else values[f.name] = [];
    } else values[f.name] = isNew ? (f.default ?? "") : (record[f.name] ?? "");

    if ((f.type === "ref" || f.type === "multi") && f.refTable) {
      const { data } = await supabase.from(f.refTable).select(`id, ${f.refLabel}`).order(f.refLabel!);
      refOptions[f.name] = ((data ?? []) as unknown as Record<string, string>[]).map((r) => ({ value: r.id, label: r[f.refLabel!] }));
    }
  }

  const publicLink =
    !isNew && record.slug
      ? resource.key === "events"
        ? `/events/${record.slug}`
        : resource.key === "articles"
          ? `/nutrition/${record.slug}`
          : resource.key === "programmes"
            ? record.has_dedicated_page && record.slug === "burnitup"
              ? "/burnitup"
              : `/initiatives/${record.slug}`
            : null
      : null;

  const { data: isOwner } = await supabase.rpc("is_owner");
  const canDelete = !isNew && (resource.deleteRole !== "owner" || Boolean(isOwner));

  return (
    <div className="mx-auto max-w-4xl">
      <Link href={`/admin/${resource.key}`} className="inline-flex items-center gap-2 eyebrow text-[0.62rem] text-ink/50 hover:text-ink">
        <ArrowLeft className="size-3.5" /> {resource.label}
      </Link>
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="display text-5xl">
          {isNew ? `New ${resource.singular.toLowerCase()}` : String(record.title ?? record.name ?? record.organisation_name ?? record.full_name ?? resource.singular)}
        </h1>
        {publicLink && (
          <a href={publicLink} target="_blank" className="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-primary">
            View on site <ExternalLink className="size-4" />
          </a>
        )}
      </div>

      {(resource.key === "messages" || resource.key === "corporate-enquiries") && typeof record.email === "string" && (
        <a
          href={`mailto:${record.email}?subject=${encodeURIComponent(resource.key === "messages" ? "Re: your message to Fit For Purpose" : "Your corporate wellness enquiry")}`}
          className="mt-4 inline-block text-sm text-primary underline underline-offset-4"
        >
          Reply by email
        </a>
      )}

      <div className="mt-10">
        <RecordForm fields={resource.fields} values={values} refOptions={refOptions} action={saveRecord.bind(null, resource.key, isNew ? null : id)} submitLabel={isNew ? `Create ${resource.singular.toLowerCase()}` : "Save changes"} />
      </div>

      {canDelete && (
        <div className="mt-16 border-t hairline pt-8">
          <p className="eyebrow text-[0.62rem] text-ink/45">Danger zone</p>
          <DeleteButton action={deleteRecord.bind(null, resource.key, id)} label={`Delete ${resource.singular.toLowerCase()}`} />
        </div>
      )}
    </div>
  );
}
