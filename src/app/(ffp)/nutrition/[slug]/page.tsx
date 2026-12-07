import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { PlaceholderTag } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { ArticleCard } from "@/components/site/cards";
import { getArticleBySlug, getArticles } from "@/lib/data";
import { ORG_NAME, SITE_URL, formatDate, paragraphs } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return { title: "Article not found" };
  return {
    title: a.title,
    description: a.excerpt ?? undefined,
    alternates: { canonical: `/nutrition/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.excerpt ?? undefined, images: a.cover_image ? [{ url: a.cover_image }] : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const more = (await getArticles()).filter((a) => a.id !== article.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published_at,
    author: { "@type": "Organization", name: article.author_name || ORG_NAME },
    publisher: { "@type": "NGO", name: ORG_NAME, url: SITE_URL },
    image: article.cover_image ? [article.cover_image] : undefined,
    mainEntityOfPage: `${SITE_URL}/nutrition/${article.slug}`,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="pt-32 md:pt-40">
        <div className="container-x max-w-4xl">
          <Link href="/nutrition" className="inline-flex items-center gap-2 eyebrow text-ink/55 hover:text-ink"><ArrowLeft className="size-3.5" /> Nutrition & wellness</Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-primary">{article.category}</span>
            <span className="text-sm text-ink/45">{formatDate(article.published_at)}</span>
            {article.author_name && <span className="text-sm text-ink/45">By {article.author_name}</span>}
            <PlaceholderTag show={article.is_placeholder} />
          </div>
          <h1 className="display mt-5 text-[clamp(2.8rem,8vw,6.5rem)]">{article.title}</h1>
          {article.excerpt && <p className="mt-6 text-xl text-ink/70">{article.excerpt}</p>}
        </div>
        <div className="container-x mt-12">
          <div className="relative aspect-[21/9] overflow-hidden">
            <Media src={article.cover_image} alt={article.title} word={article.category} variant={2} priority className="absolute inset-0" />
          </div>
        </div>
      </header>

      <div className="container-x max-w-3xl py-16 md:py-24">
        <div className="prose-burn text-lg">
          {paragraphs(article.body).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <aside className="mt-12 flex gap-3 border-l-2 border-primary bg-surface p-5 text-sm text-ink/60">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          General information only, not medical or dietary advice. Speak to a qualified professional about your own needs.
        </aside>
      </div>

      {more.length > 0 && (
        <section className="border-t hairline py-20">
          <div className="container-x">
            <p className="display mb-10 text-5xl">Keep reading</p>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
