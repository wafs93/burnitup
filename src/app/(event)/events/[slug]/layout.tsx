import { BurnShell, FfpShell } from "@/components/site/shells";
import { getEventBySlug } from "@/lib/data";

/** Event pages take the look of the programme the event belongs to. BURN IT UP! events keep the BURN IT UP! look. */
export default async function EventLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (event?.programme?.theme === "burnitup") return <BurnShell>{children}</BurnShell>;
  return <FfpShell>{children}</FfpShell>;
}
