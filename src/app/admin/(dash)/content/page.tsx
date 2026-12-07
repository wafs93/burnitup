import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/settings-form";
import { SETTINGS_TABS, getSettingsTab } from "@/lib/admin/resources";
import { cn } from "@/lib/utils";

export const metadata = { title: "Site content" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: tabKey } = await searchParams;
  const tab = getSettingsTab(tabKey);
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key,value");
  const values = Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-primary">Settings</p>
      <h1 className="display mt-2 text-5xl">Site content</h1>
      <nav aria-label="Site content sections" className="mt-8 flex gap-1 overflow-x-auto border-b hairline">
        {SETTINGS_TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/content?tab=${t.key}`}
            aria-current={t.key === tab.key ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-4 py-3 text-sm transition-colors",
              t.key === tab.key ? "border-primary font-semibold text-ink" : "border-transparent text-ink/55 hover:text-ink"
            )}
          >
            {t.title}
          </Link>
        ))}
      </nav>
      <p className="mt-6 max-w-2xl text-sm text-ink/55">{tab.description}</p>
      <div className="mt-8">
        <SettingsForm key={tab.key} tabKey={tab.key} values={values} />
      </div>
    </div>
  );
}
