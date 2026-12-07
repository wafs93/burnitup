"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getResource, getSettingsTab, type FieldDef } from "@/lib/admin/resources";
import type { ActionState } from "@/lib/types";
import { slugify } from "@/lib/utils";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"];

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Not authorised");
  return supabase;
}

async function requireOwner() {
  const supabase = await requireAdmin();
  const { data: isOwner } = await supabase.rpc("is_owner");
  if (!isOwner) throw new Error("Only owners can do this.");
  return supabase;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Supa = Awaited<ReturnType<typeof requireAdmin>>;

async function uploadImage(supabase: Supa, folder: string, file: File) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Images must be JPG, PNG, WebP, AVIF, GIF or SVG.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 8 MB or smaller.");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/** Convert a datetime-local value (Nigeria time) to an ISO timestamp. */
function lagosToIso(value: string) {
  if (!value) return null;
  return new Date(`${value.length === 16 ? value + ":00" : value}+01:00`).toISOString();
}

async function readImageField(supabase: Supa, folder: string, formData: FormData, name: string) {
  const file = formData.get(`${name}__file`);
  if (file instanceof File && file.size > 0) return uploadImage(supabase, folder, file);
  if (formData.get(`${name}__clear`) === "1") return null;
  const existing = String(formData.get(name) ?? "").trim();
  return existing || null;
}

async function readField(supabase: Supa, folder: string, field: FieldDef, formData: FormData) {
  const raw = formData.get(field.name);
  const value = typeof raw === "string" ? raw.trim() : "";
  switch (field.type) {
    case "boolean":
      return formData.get(field.name) === "on";
    case "number":
      return value === "" ? (field.default ?? null) : Number(value);
    case "datetime":
      return lagosToIso(value);
    case "image":
      return readImageField(supabase, folder, formData, field.name);
    case "ref":
      return value || null;
    default:
      return value === "" ? null : value;
  }
}

export async function saveRecord(resourceKey: string, id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const resource = getResource(resourceKey);
  if (!resource || !resource.canEdit) return { ok: false, message: "Unknown resource." };

  try {
    const supabase = await requireAdmin();
    const record: Record<string, unknown> = {};
    const fieldErrors: Record<string, string> = {};

    for (const field of resource.fields) {
      if (field.readOnly || field.type === "multi") continue;
      const value = await readField(supabase, resource.key, field, formData);
      record[field.name] = value;
    }

    // Slugs
    for (const field of resource.fields.filter((f) => f.slugFrom)) {
      const current = record[field.name] as string | null;
      const source = record[field.slugFrom!] as string | null;
      record[field.name] = slugify(current || source || "") || null;
    }

    for (const field of resource.fields) {
      if (field.required && !field.readOnly && field.type !== "multi" && (record[field.name] === null || record[field.name] === "")) {
        fieldErrors[field.name] = `${field.label} is required.`;
      }
      if (field.type === "number" && typeof record[field.name] === "number" && Number.isNaN(record[field.name])) {
        fieldErrors[field.name] = `${field.label} must be a number.`;
      }
    }
    if (Object.keys(fieldErrors).length) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };

    let savedId = id;
    if (id) {
      const { error } = await supabase.from(resource.table).update(record).eq("id", id);
      if (error) return dbError(error);
    } else {
      const { data, error } = await supabase.from(resource.table).insert(record).select("id").single();
      if (error) return dbError(error);
      savedId = data.id;
    }

    // Many-to-many relations
    for (const field of resource.fields.filter((f) => f.type === "multi")) {
      const ids = formData.getAll(field.name).map(String).filter(Boolean);
      const { error: delErr } = await supabase.from(field.joinTable!).delete().eq(field.joinSelf!, savedId);
      if (delErr) return dbError(delErr);
      if (ids.length) {
        const { error: insErr } = await supabase
          .from(field.joinTable!)
          .insert(ids.map((other) => ({ [field.joinSelf!]: savedId, [field.joinOther!]: other })));
        if (insErr) return dbError(insErr);
      }
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Something went wrong." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/${resource.key}?saved=1`);
}

function dbError(error: { code?: string; message: string }): ActionState {
  if (error.code === "23505") return { ok: false, message: "That URL slug or value is already in use. Change it and try again.", fieldErrors: { slug: "Already in use." } };
  console.error("[admin]", error);
  return { ok: false, message: error.message };
}

export async function deleteRecord(resourceKey: string, id: string) {
  const resource = getResource(resourceKey);
  if (!resource) throw new Error("Unknown resource.");
  const supabase = resource.deleteRole === "owner" ? await requireOwner() : await requireAdmin();
  const { error, count } = await supabase.from(resource.table).delete({ count: "exact" }).eq("id", id);
  if (!error && count === 0) throw new Error("Nothing was deleted. You may not have permission to delete this.");
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(`/admin/${resource.key}?deleted=1`);
}

/** Inline update of a single select or boolean field from list views. */
export async function updateField(resourceKey: string, id: string, field: string, value: string) {
  const resource = getResource(resourceKey);
  const def = resource?.fields.find((f) => f.name === field);
  if (!resource || !def || (def.type !== "select" && def.type !== "boolean")) throw new Error("Not allowed.");
  if (def.type === "select" && !def.options?.some((o) => o.value === value)) throw new Error("Invalid value.");
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from(resource.table)
    .update({ [field]: def.type === "boolean" ? value === "true" : value })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function saveSettings(tabKey: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const supabase = await requireAdmin();
    const tab = getSettingsTab(tabKey);
    const rows: { key: string; value: string; updated_at: string }[] = [];
    for (const section of tab.sections) {
      for (const f of section.fields) {
        let value: string;
        if (f.type === "image") value = (await readImageField(supabase, "site", formData, f.key)) ?? "";
        else value = String(formData.get(f.key) ?? "").trim();
        if (f.type === "color" && value && !/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)) {
          return { ok: false, message: `${f.label} must be a hex colour like #1e4d40, or blank.` };
        }
        rows.push({ key: f.key, value, updated_at: new Date().toISOString() });
      }
    }
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) return { ok: false, message: error.message };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Something went wrong." };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: `${getSettingsTab(tabKey).title} saved.` };
}

export async function uploadGalleryBatch(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const supabase = await requireAdmin();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (!files.length) return { ok: false, message: "Choose at least one photo." };
    if (files.length > 30) return { ok: false, message: "Upload up to 30 photos at a time." };
    const album = String(formData.get("album") || "community");
    if (!["community", "event", "instagram"].includes(album)) return { ok: false, message: "Choose an album." };
    const eventId = String(formData.get("event_id") || "") || null;
    const programmeId = String(formData.get("programme_id") || "") || null;
    if ((eventId && !UUID.test(eventId)) || (programmeId && !UUID.test(programmeId))) return { ok: false, message: "Invalid event or programme." };
    const caption = String(formData.get("caption") || "").trim() || null;

    const rows = [];
    for (const file of files) {
      const url = await uploadImage(supabase, "gallery", file);
      rows.push({ image_url: url, album, event_id: eventId, programme_id: programmeId, caption });
    }
    const { error } = await supabase.from("gallery_images").insert(rows);
    if (error) return { ok: false, message: error.message };
    revalidatePath("/", "layout");
    return { ok: true, message: `${rows.length} photo${rows.length > 1 ? "s" : ""} uploaded.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed." };
  }
}

/* ------------------------------------------------------------------ */
/* Admins (owners only)                                                 */
/* ------------------------------------------------------------------ */

export async function updateAdminRole(userId: string, role: string) {
  if (!UUID.test(userId) || !["owner", "editor"].includes(role)) throw new Error("Invalid request.");
  const supabase = await requireOwner();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === userId && role !== "owner") throw new Error("You cannot remove your own owner role. Ask another owner to do it.");
  const { error, count } = await supabase.from("admins").update({ role }, { count: "exact" }).eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (count === 0) throw new Error("No change was made.");
  revalidatePath("/admin/admins");
}

/* ------------------------------------------------------------------ */
/* Media library                                                        */
/* ------------------------------------------------------------------ */

export async function deleteMediaFile(path: string) {
  if (!path || path.includes("..") || path.startsWith("/")) throw new Error("Invalid file.");
  const supabase = await requireOwner();
  const { data, error } = await supabase.storage.from("media").remove([path]);
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("The file was not deleted. You may not have permission.");
  revalidatePath("/admin/media");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
