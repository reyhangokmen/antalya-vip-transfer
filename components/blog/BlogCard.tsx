import Image from "next/image";
import Link from "next/link";

import type { BlogPost } from "@/data/blogPosts";
import type { Locale } from "@/lib/i18n/config";
import { formatDate, t } from "@/lib/i18n/format";
import type { Dictionary } from "@/messages/tr";

/**
 * Blog kartı.
 *
 * KARTIN TAMAMI tek bir bağlantıdır: başlığa değil kartın herhangi bir
 * yerine tıklamak yazıya götürür. Bu yüzden içeride ikinci bir <a> yoktur —
 * iç içe bağlantı geçersiz HTML olurdu ve klavye gezinmesini bozardı.
 */
export function BlogCard({
  post,
  locale,
  href,
  labels,
}: {
  post: BlogPost;
  locale: Locale;
  href: string;
  labels: Dictionary["blogPage"];
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-noir-700 bg-noir-900 transition-all duration-300 hover:-translate-y-1 hover:border-gold-600/60 hover:shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)]"
    >
      <span className="relative block aspect-16/10 overflow-hidden rounded-t-lg bg-noir-800">
        <Image
          src={post.image}
          alt={post.imageAlt[locale]}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 768px) 45vw, 92vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </span>

      <span className="flex grow flex-col p-6">
        <span className="text-xs font-medium tracking-wider text-gold-400 uppercase">
          {labels.categories[post.category]}
        </span>

        <h3 className="mt-3 font-display text-lg leading-snug text-cream-50 text-balance transition-colors group-hover:text-gold-400">
          {post.title[locale]}
        </h3>

        <span className="mt-3 grow text-sm leading-relaxed text-cream-500">
          {post.excerpt[locale]}
        </span>

        <span className="mt-5 flex items-center gap-2 text-xs text-cream-700">
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt, locale)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{t(labels.readingTime, { minutes: post.readingMinutes })}</span>
        </span>
      </span>
    </Link>
  );
}
