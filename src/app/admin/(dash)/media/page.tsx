import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CopyButton, DeleteMediaButton } from "@/components/admin/admin-tools";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Media library" };

const PAGE = 60;

function size(bytes: unknown) {
  const n = Number(bytes) || 0;
  if (n > 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ folder?: string; page?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const bucket = supabase.storage.from("media");
  const { data: isOwner } = await supabase.rpc("is_owner");

  const { data: root, error: rootError } = await bucket.list("", { limit: 1000, sortBy: { column: "name", order: "asc" } });
  const folders = (root ?? []).filter((f) => f.id === null).map((f) => f.name);
  const rootFiles = (root ?? []).filter((f) => f.id !== null && f.name !== ".emptyFolderPlaceholder");

  const folder = sp.folder && folders.includes(sp.folder) ? sp.folder : rootFiles.length ? "" : folders[0] ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const { data: listed, error } = folder
    ? await bucket.list(folder, { limit: PAGE + 1, offset: (page - 1) * PAGE, sortBy: { column: "created_at", order: "desc" } })
    : { data: rootFiles, error: null };
  const files = (listed ?? []).filter((f) => f.id !== null && f.name !== ".emptyFolderPlaceholder");
  const hasMore = files.length > PAGE;

  const tabs = [...(rootFiles.length ? [""] : []), ...folders];

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow text-primary">Content</p>
      <h1 className="display mt-2 text-5xl">Media library</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink/55">
        Every file uploaded through the dashboard. Copy a link to reuse a photo. {isOwner ? "Only delete files that are no longer used anywhere on the site." : "Only owners can delete files."}
      </p>

      {(rootError || error) && <p className="mt-6 border-l-2 border-primary bg-primary/10 p-3 text-sm">{(rootError ?? error)?.message}</p>}

      {tabs.length > 0 && (
        <nav aria-label="Folders" className="mt-8 flex flex-wrap gap-2">
          {tabs.map((f) => (
            <Link
              key={f || "root"}
              href={`/admin/media${f ? `?folder=${encodeURIComponent(f)}` : ""}`}
              aria-current={f === folder ? "page" : undefined}
              className={cn("border px-3 py-1.5 text-sm", f === folder ? "border-primary bg-primary text-on-primary" : "hairline text-ink/65 hover:text-ink")}
            >
              {f || "Top level"}
            </Link>
          ))}
        </nav>
      )}

      {files.length === 0 ? (
        <p className="mt-10 border hairline px-4 py-16 text-center text-ink/50">No files here yet. Upload images from any form in the dashboard.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.slice(0, PAGE).map((f) => {
            const path = folder ? `${folder}/${f.name}` : f.name;
            const url = bucket.getPublicUrl(path).data.publicUrl;
            const isImage = /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(f.name);
            return (
              <li key={path} className="border hairline bg-surface">
                <a href={url} target="_blank" rel="noreferrer" className="block aspect-[4/3] overflow-hidden bg-surface-2">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={f.name} loading="lazy" className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center text-xs text-ink/40">{f.name.split(".").pop()?.toUpperCase()}</span>
                  )}
                </a>
                <div className="space-y-2 p-3">
                  <p className="truncate text-xs text-ink/75" title={f.name}>{f.name}</p>
                  <p className="text-[0.7rem] text-ink/45">
                    {size(f.metadata?.size)}
                    {f.created_at && <> · {formatDate(f.created_at, { month: "short" })}</>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton text={url} label="Copy URL" />
                    {isOwner && <DeleteMediaButton path={path} />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {folder && (page > 1 || hasMore) && (
        <div className="mt-6 flex items-center justify-end gap-4 text-xs text-ink/55">
          {page > 1 && <Link href={`/admin/media?folder=${encodeURIComponent(folder)}&page=${page - 1}`} className="hover:text-primary">Previous</Link>}
          <span>Page {page}</span>
          {hasMore && <Link href={`/admin/media?folder=${encodeURIComponent(folder)}&page=${page + 1}`} className="hover:text-primary">Next</Link>}
        </div>
      )}
    </div>
  );
}
