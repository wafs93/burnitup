import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Fit For Purpose Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured) {
    return (
      <main data-brand="ffp" className="flex min-h-[100svh] items-center justify-center bg-paper px-6 text-ink">
        <div className="max-w-lg border hairline p-8">
          <h1 className="display text-4xl">Connect Supabase</h1>
          <p className="mt-3 text-ink/65">Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment, run supabase/schema.sql and seed.sql, then reload. Full steps are in README.md.</p>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    return (
      <main data-brand="ffp" className="flex min-h-[100svh] items-center justify-center bg-paper px-6 text-ink">
        <div className="max-w-lg border hairline p-8">
          <h1 className="display text-4xl">No admin access</h1>
          <p className="mt-3 text-ink/65">
            You are signed in as {user.email}, but this account is not on the admin list. Ask an owner to add you (see README.md, Admin access).
          </p>
          <form action={signOut} className="mt-6"><Button variant="outline">Sign out</Button></form>
        </div>
      </main>
    );
  }

  const [{ count: newMessages }, { count: pendingTestimonials }, { count: newEnquiries }, { data: isOwner }] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("testimonials").select("id", { count: "exact", head: true }).eq("approved", false),
    supabase.from("corporate_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.rpc("is_owner"),
  ]);

  return (
    <AdminShell
      email={user.email ?? ""}
      isOwner={Boolean(isOwner)}
      badges={{ messages: newMessages ?? 0, testimonials: pendingTestimonials ?? 0, enquiries: newEnquiries ?? 0 }}
    >
      {children}
    </AdminShell>
  );
}
