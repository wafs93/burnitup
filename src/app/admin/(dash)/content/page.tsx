import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Site content" };

export default async function ContentPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key,value");
  const values = Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-primary">Overview</p>
      <h1 className="display mt-2 text-5xl">Site content</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink/55">
        Homepage text and photos, the official logo, and contact details. Leave contact fields blank until official details are confirmed, and they stay hidden on the website.
      </p>
      <div className="mt-10">
        <SettingsForm values={values} />
      </div>
    </div>
  );
}
