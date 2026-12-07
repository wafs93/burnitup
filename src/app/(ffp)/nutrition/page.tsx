import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { EmptyState, PageHero, SectionHeading } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { ArticleCard } from "@/components/site/cards";
import { getArticles } from "@/lib/data";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Nutrition & Wellness",
  description: "Healthy eating education, nutrition articles and wellness tips from Fit For Purpose Wellness Initiative and its experts.",
  alternates: { canonical: "/nutrition" },
};

export default async function NutritionPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const all = await getArticles();
  const categories = Array.from(new Set(all.map((a) => a.category)));
  const articles = category ? all.filter((a) => a.category === category) : all;
  const [lead, ...rest] = articles;

  return (
    <>
      <PageHero
        eyebrow="Nutrition & wellness"
        title={<>Practical knowledge for <span className="text-primary">everyday health.</span></>}
        intro="Healthy eating, lifestyle tips and contributions from qualified professionals, written to be useful in real life."
      />

      <section className="py-16 md:py-24">
        <div className="container-x">
          {categories.length > 1 && (
            <div className="mb-12 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
              <Chip href="/nutrition" active={!category}>All topics</Chip>
              {categories.map((c) => <Chip key={c} href={`/nutrition?category=${encodeURIComponent(c)}`} active={category === c}>{c}</Chip>)}
            </div>
          )}

          {lead ? (
            <>
              <Reveal><ArticleCard article={lead} large /></Reveal>
              {rest.length > 0 && (
                <div className="mt-20 border-t hairline pt-14">
                  <SectionHeading eyebrow="More reading" title="Latest articles" className="mb-10" />
                  <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((a, i) => <Reveal key={a.id} delay={(i % 3) * 0.06}><ArticleCard article={a} index={i + 1} /></Reveal>)}
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState title="Articles coming soon" text="Nutrition and wellness content from our experts will be published here." />
          )}

          <aside className="mt-20 flex gap-4 border hairline bg-surface p-6 text-sm text-ink/65">
            <Info className="mt-0.5 size-5 shrink-0 text-primary" />
            <p>
              Content on this page is general information to support a healthy lifestyle. It is not medical or dietary advice. If you have a health condition, are pregnant or take medication, speak to a doctor or a registered dietitian before changing how you eat. Are you a nutrition professional? <Link href="/contact?type=coach" className="text-ink underline decoration-primary underline-offset-4">Contribute an article</Link>
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} className={cn("border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors", active ? "border-primary bg-primary text-on-primary" : "hairline text-ink/65 hover:border-ink/40 hover:text-ink")}>
      {children}
    </Link>
  );
}
