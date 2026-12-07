"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { uploadGalleryBatch } from "@/app/admin/actions";
import { SubmitButton } from "@/components/ui/submit-button";

export function GalleryUploader({ events, programmes }: { events: { id: string; title: string }[]; programmes: { id: string; name: string }[] }) {
  const [state, action] = useActionState(uploadGalleryBatch, null);
  const [files, setFiles] = useState<File[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
      setFiles([]);
      router.refresh();
    } else toast.error(state.message);
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="mt-8 border border-dashed border-ink/20 bg-surface p-5 md:p-6">
      <p className="eyebrow mb-4 text-ink/55">Bulk upload photos</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] md:items-end">
        <label className="flex h-11 cursor-pointer items-center gap-2 border hairline px-3 text-sm text-ink/70 hover:border-primary">
          <ImagePlus className="size-4 text-primary" />
          <span className="truncate">{files.length ? `${files.length} photo${files.length > 1 ? "s" : ""} selected` : "Choose photos (up to 30)"}</span>
          <input
            type="file"
            name="files"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
        </label>
        <select name="album" defaultValue="community" aria-label="Album" className="h-11 border hairline bg-surface-2 px-3 text-sm">
          <option value="community">Community gallery</option>
          <option value="event">Event gallery</option>
          <option value="instagram">Instagram section</option>
        </select>
        <select name="event_id" defaultValue="" aria-label="Event" className="h-11 border hairline bg-surface-2 px-3 text-sm">
          <option value="">No event</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>{e.title}</option>
          ))}
        </select>
        <select name="programme_id" defaultValue="" aria-label="Belongs to" className="h-11 border hairline bg-surface-2 px-3 text-sm">
          <option value="">Fit For Purpose (whole organisation)</option>
          {programmes.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <input name="caption" placeholder="Caption (optional)" className="h-11 border hairline bg-transparent px-3 text-sm" />
        <SubmitButton size="sm" className="h-11" pendingText="Uploading" icon={false}>Upload</SubmitButton>
      </div>
      <p className="mt-3 text-xs text-ink/40">Tip: compress large photos before uploading. Photos linked to an event appear on that event page and in the archive.</p>
    </form>
  );
}
