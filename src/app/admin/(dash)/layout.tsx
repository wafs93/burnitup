import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | BURN IT UP! Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center px-6">
        <div className="max-w-lg border hairline p-8">
          <h1 className="display text-4xl">Connect Supabase</h1>
          <p className="mt-3 text-bone/65">Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment, run supabase/schema.sql and seed.sql, then reload. Full steps are in README.md.</p>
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
      <main className="flex min-h-[100svh] items-center justify-center px-6">
        <div className="max-w-lg border hairline p-8">
          <h1 className="display text-4xl">No admin access</h1>
          <p className="mt-3 text-bone/65">
            You are signed in as {user.email}, but this account is not on the admin list. Ask the site owner to add you (see README.md, step 4).
          </p>
          <form action={signOut} className="mt-6"><Button variant="outline">Sign out</Button></form>
        </div>
      </main>
    );
  }

  const [{ count: newMessages }, { count: pendingTestimonials }] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("testimonials").select("id", { count: "exact", head: true }).eq("approved", false),
  ]);

  return (
    <AdminShell email={user.email ?? ""} badges={{ messages: newMessages ?? 0, testimonials: pendingTestimonials ?? 0 }}>
      {children}
    </AdminShell>
  );
}
