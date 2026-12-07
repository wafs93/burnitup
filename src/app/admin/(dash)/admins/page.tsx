import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminRoleSelect, CopyButton } from "@/components/admin/admin-tools";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Admins" };

const ADD_SQL = `-- 1. Invite the person in Supabase: Authentication > Users > Invite user.
-- 2. When they have accepted, run this in the SQL editor (change the email and role):
insert into public.admins (user_id, email, role)
select id, email, 'editor' from auth.users
where email = 'new.admin@example.com'
on conflict (user_id) do update set role = excluded.role;`;

const REMOVE_SQL = `delete from public.admins where email = 'former.admin@example.com';`;

export default async function AdminsPage() {
  const supabase = await createClient();
  const { data: isOwner } = await supabase.rpc("is_owner");
  if (!isOwner) notFound();

  const [{ data: admins }, { data: { user } }] = await Promise.all([
    supabase.from("admins").select("user_id, email, role, created_at").order("created_at"),
    supabase.auth.getUser(),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-primary">Settings</p>
      <h1 className="display mt-2 text-5xl">Admins</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink/55">
        Owners can do everything, including managing admins and deleting submissions and media files. Editors can manage content, events and enquiries but cannot delete submissions, registrations or media.
      </p>

      <div className="mt-8 overflow-x-auto border hairline">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-surface">
            <tr>
              <th scope="col" className="eyebrow px-4 py-3 text-[0.6rem] text-ink/45">Email</th>
              <th scope="col" className="eyebrow px-4 py-3 text-[0.6rem] text-ink/45">Role</th>
              <th scope="col" className="eyebrow px-4 py-3 text-[0.6rem] text-ink/45">Added</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.06]">
            {(admins ?? []).map((a) => (
              <tr key={a.user_id}>
                <td className="px-4 py-3">
                  {a.email}
                  {a.user_id === user?.id && <span className="ml-2 text-xs text-ink/45">(you)</span>}
                </td>
                <td className="px-4 py-3">
                  {a.user_id === user?.id ? (
                    <span className="text-xs font-semibold uppercase tracking-wide">{a.role}</span>
                  ) : (
                    <AdminRoleSelect userId={a.user_id} value={a.role} />
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-ink/60">{formatDate(a.created_at, { month: "short" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-12 space-y-8">
        <div>
          <h2 className="display text-3xl">Add an admin</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink/55">For security, new admins are added in Supabase rather than from this page.</p>
          <div className="relative mt-4">
            <pre className="overflow-x-auto border hairline bg-surface p-4 text-xs leading-relaxed text-ink/80">{ADD_SQL}</pre>
            <CopyButton text={ADD_SQL} className="absolute right-3 top-3" />
          </div>
        </div>
        <div>
          <h2 className="display text-3xl">Remove an admin</h2>
          <div className="relative mt-4">
            <pre className="overflow-x-auto border hairline bg-surface p-4 text-xs leading-relaxed text-ink/80">{REMOVE_SQL}</pre>
            <CopyButton text={REMOVE_SQL} className="absolute right-3 top-3" />
          </div>
        </div>
      </section>
    </div>
  );
}
