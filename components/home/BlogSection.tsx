import Image from "next/image";
import Link from "next/link";

import { BLOG_POSTS, HOME_PREVIEW_COUNT } from "@/data/blogPosts";
import { pathFor, type Locale } from "@/lib/i18n/config";
import { formatDate, t } from "@/lib/i18n/format";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { HorizontalScrollArrows } from "@/components/ui/HorizontalScrollArrows";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Blog önizleme bölümü — dört placeholder yazı.
 */
export function BlogSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const blog = dict.blog;
  const blogPath = pathFor("blog", locale);

  return (
    <section
      aria-labelledby="blog-basligi"
      className="border-t border-noir-800 bg-noir-900 py-20 sm:py-28"
      id="blog"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="blog-basligi"
          eyebrow={blog.eyebrow}
          title={blog.title}
          description={blog.description}
        />

        {/*
         * Ana sayfada yalnızca ilk birkaç yazı; tamamı /blog listesinde.
         * Veri kaynağı ORTAK (data/blogPosts.ts) — iki yerde ayrı liste
         * tutulmuyor.
         *
         * IZGARA DEĞİL, YATAY ŞERİT: kartlar kapsayıcıyı taşacak genişlikte
         * durur ve kaydırılır. Son kartın kenardan kesilmesi bilinçlidir —
         * "devamı var" hissini kaydırma çubuğu olmadan veren tasarım budur.
         *
         * `HorizontalScrollArrows` bir client bileşenidir ama kartları
         * `children` olarak alır: kart içerikleri (görsel, metin) SUNUCUDA
         * render edilmeye devam eder.
         */}
        <HorizontalScrollArrows
          as="ul"
          className="mt-14"
          labels={{
            region: blog.carouselRegion,
            previous: blog.carouselPrevious,
            next: blog.carouselNext,
          }}
        >
          {BLOG_POSTS.slice(0, HOME_PREVIEW_COUNT).map((post, index) => (
            <Reveal
              as="li"
              key={post.slug}
              delay={index * 80}
              /* Kart genişlikleri: mobilde 1,2 kart, tablette 2,2, masaüstünde
                 3,3 kart görünür — kesilen kart kaydırılabilirliği ima eder. */
              className="w-[82%] shrink-0 snap-start sm:w-[45%] lg:w-[30%]"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-sm border border-noir-700 bg-noir-850 transition-colors hover:border-gold-600/50">
                <Link
                  href={`${blogPath}/${post.slug}`}
                  className="group flex h-full flex-col"
                >
                  <span className="relative block aspect-16/10 overflow-hidden">
                    <Image
                      src={post.image}
                      alt={post.imageAlt[locale]}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 82vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </span>

                  <span className="flex grow flex-col p-6">
                    <span className="flex items-center gap-2 text-xs text-cream-700">
                      <time dateTime={post.publishedAt}>
                        {formatDate(post.publishedAt, locale)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t(blog.readingTime, { minutes: post.readingMinutes })}
                      </span>
                    </span>

                    <h3 className="mt-3 font-display text-lg leading-snug text-cream-50 text-balance">
                      {post.title[locale]}
                    </h3>

                    <span className="mt-3 grow text-sm leading-relaxed text-cream-500">
                      {post.excerpt[locale]}
                    </span>

                    <span className="mt-5 inline-flex items-center gap-2 text-sm text-gold-400">
                      {blog.readMore}
                      <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </article>
            </Reveal>
          ))}
        </HorizontalScrollArrows>

        <Reveal className="mt-14 text-center">
          <Link
            href={blogPath}
            className="group inline-flex items-center gap-2 rounded-sm border border-gold-600/60 px-8 py-4 text-base text-gold-400 transition-colors hover:border-gold-500 hover:bg-gold-500/10"
          >
            {blog.cta}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
