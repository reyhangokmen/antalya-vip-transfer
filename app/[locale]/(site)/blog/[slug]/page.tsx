import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BLOG_POSTS, findBlogPost } from "@/data/blogPosts";
import { LOCALES, hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatDate, t } from "@/lib/i18n/format";
import { buildLanguageAlternates, OG_IMAGE } from "@/lib/seo";
import { SITE_NAME } from "@/data/site";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

/** Tüm yazı × dil kombinasyonlarını build sırasında üretir. */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    BLOG_POSTS.map((post) => ({ locale, slug: post.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};

  const post = findBlogPost(slug);
  if (!post) return {};

  const title = post.title[locale];
  const description = post.excerpt[locale];
  const path = `${pathFor("blog", locale)}/${post.slug}`;

  return {
    title,
    description,
    /**
     * İçerik henüz yazılmadığı için `noindex`: özetten ibaret bir sayfanın
     * indekslenmesi hem ziyaretçiyi hem markayı zarara uğratır. Gövde
     * eklendiğinde bu blok SİLİNMELİDİR.
     */
    robots: { index: false, follow: true },
    alternates: {
      canonical: path,
      languages: Object.fromEntries(
        Object.entries(buildLanguageAlternates("blog")).map(([lang, base]) => [
          lang,
          `${base}/${post.slug}`,
        ]),
      ),
    },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      publishedTime: post.publishedAt,
      images: [OG_IMAGE],
    },
  };
}

/**
 * BLOG YAZISI — ŞİMDİLİK YER TUTUCU.
 *
 * Başlık, kapak görseli ve özet gerçek veriden gelir; gövde metni henüz
 * yazılmadı. Kart bağlantılarının kırık görünmemesi için sayfa yine de
 * yayında.
 *
 * TODO: Yazı gövdeleri geldiğinde `BlogPost` kaydına bir `body` alanı
 * eklenecek (veya içerik bir CMS'ten okunacak), `detailPlaceholder` bloğu ve
 * `metadata.robots` kaldırılacak.
 */
export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();

  const post = findBlogPost(slug);
  if (!post) notFound();

  const dict = await getDictionary(locale);
  const labels = dict.blogPage;

  return (
    <article className="pt-32 pb-20 sm:pt-40">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href={pathFor("blog", locale)}
          className="text-sm text-cream-300 transition-colors hover:text-gold-400"
        >
          {labels.backToList}
        </Link>

        <p className="eyebrow mt-8">{labels.categories[post.category]}</p>

        <h1 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl">
          {post.title[locale]}
        </h1>

        <p className="mt-4 flex items-center gap-2 text-xs text-cream-700">
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt, locale)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{t(labels.readingTime, { minutes: post.readingMinutes })}</span>
        </p>

        <div className="relative mt-8 aspect-16/9 overflow-hidden rounded-lg border border-noir-700 bg-noir-800">
          <Image
            src={post.image}
            alt={post.imageAlt[locale]}
            fill
            priority
            sizes="(min-width: 768px) 48rem, 100vw"
            className="object-cover"
          />
        </div>

        <p className="mt-8 text-lg leading-relaxed text-cream-100 text-pretty">
          {post.excerpt[locale]}
        </p>

        <p className="mt-8 rounded-sm border border-noir-700 bg-noir-900 px-6 py-8 text-center text-sm text-cream-500">
          {labels.detailPlaceholder}
        </p>
      </div>
    </article>
  );
}
