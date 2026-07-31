import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogGrid } from "@/components/blog/BlogGrid";
import { BlogHero } from "@/components/blog/BlogHero";
import { BLOG_POSTS } from "@/data/blogPosts";
import { hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildPageMetadata } from "@/lib/seo";

type PageParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    routeKey: "blog",
    title: dict.pages.blog.metaTitle,
    description: dict.pages.blog.metaDescription,
    // Marka adı başlığın içinde geçtiği için kök şablon uygulanmaz.
    absoluteTitle: true,
  });
}

/**
 * BLOG LİSTE SAYFASI — /de/blog, /tr/blog, /en/blog.
 *
 * Yazılar data/blogPosts.ts'ten gelir; ana sayfadaki önizleme bölümü
 * (components/home/BlogSection.tsx) AYNI diziyi okur, yalnızca ilk birkaç
 * yazıyı gösterir. Yeni yazı eklemek tek bir veri satırıdır.
 *
 * Sıralama: en yeni yazı en üstte. Veri dosyasındaki sıraya güvenmek yerine
 * tarihe göre sıralıyoruz — yazı eklerken dizinin neresine konduğu önemli
 * olmasın.
 */
export default async function BlogPage({ params }: PageParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const blogPath = pathFor("blog", locale);

  const posts = [...BLOG_POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <>
      <BlogHero dict={dict} />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlogGrid
            posts={posts}
            locale={locale}
            labels={dict.blogPage}
            hrefFor={(post) => `${blogPath}/${post.slug}`}
          />
        </div>
      </section>
    </>
  );
}
