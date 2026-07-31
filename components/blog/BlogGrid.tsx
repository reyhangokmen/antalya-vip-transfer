import { BlogCard } from "@/components/blog/BlogCard";
import type { BlogPost } from "@/data/blogPosts";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/**
 * Blog kartları ızgarası.
 *
 * Masaüstünde 3, tablette 2, mobilde 1 sütun. Veri PROP OLARAK gelir; hem
 * /blog liste sayfası hem de ileride kategori/etiket sayfaları aynı ızgarayı
 * farklı alt kümelerle kullanabilsin diye.
 */
export function BlogGrid({
  posts,
  locale,
  hrefFor,
  labels,
}: {
  posts: readonly BlogPost[];
  locale: Locale;
  hrefFor: (post: BlogPost) => string;
  labels: Dictionary["blogPage"];
}) {
  if (posts.length === 0) {
    return (
      <p className="rounded-sm border border-noir-700 bg-noir-900 px-6 py-16 text-center text-sm text-cream-500">
        {labels.empty}
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, index) => (
        <Reveal as="li" key={post.id} delay={(index % 3) * 90}>
          <BlogCard
            post={post}
            locale={locale}
            href={hrefFor(post)}
            labels={labels}
          />
        </Reveal>
      ))}
    </ul>
  );
}
