import Link from "next/link";

/**
 * Otel listesi sayfalaması — numaralı.
 *
 * Panel tarafındaki `components/admin/Pagination.tsx` yalnızca
 * "önceki/sonraki" gösterir; burada 100+ otel arasında sayfa atlamak
 * gerektiği için numaralar var. İki bileşeni birleştirmek, ikisini de
 * gereğinden karmaşık yapardı.
 *
 * Uzun listelerde tüm sayfa numaraları basılmaz: mevcut sayfanın çevresinde
 * bir pencere gösterilir, aradaki boşluklar "…" ile kısaltılır.
 */
const WINDOW = 2;

export function HotelPagination({
  currentPage,
  totalPages,
  totalCount,
  searchParams,
  basePath,
  labels,
}: {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  searchParams: Record<string, string | string[] | undefined>;
  basePath: string;
  labels: { previous: string; next: string; last: string; summary: string };
}) {
  if (totalCount === 0) return null;

  const hrefFor = (page: number) => {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(searchParams)) {
      const single = Array.isArray(value) ? value[0] : value;
      if (single && key !== "page") params.set(key, single);
    }

    if (page > 1) params.set("page", String(page));

    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  /** Gösterilecek sayfa numaraları; `null` bir kısaltma ("…") demektir. */
  const pages: (number | null)[] = [];
  for (let page = 1; page <= totalPages; page += 1) {
    const inWindow =
      page === 1 ||
      page === totalPages ||
      Math.abs(page - currentPage) <= WINDOW;

    if (inWindow) pages.push(page);
    else if (pages.at(-1) !== null) pages.push(null);
  }

  return (
    <nav
      aria-label="Sayfalama"
      className="mt-8 flex flex-col items-center gap-4"
    >
      <p className="text-xs text-cream-500">{labels.summary}</p>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {currentPage > 1 ? (
            <PageLink href={hrefFor(currentPage - 1)}>
              {labels.previous}
            </PageLink>
          ) : null}

          {pages.map((page, index) =>
            page === null ? (
              <span
                key={`gap-${index}`}
                aria-hidden="true"
                className="px-2 text-sm text-cream-700"
              >
                …
              </span>
            ) : (
              <PageLink
                key={page}
                href={hrefFor(page)}
                active={page === currentPage}
              >
                {page}
              </PageLink>
            ),
          )}

          {currentPage < totalPages ? (
            <>
              <PageLink href={hrefFor(currentPage + 1)}>{labels.next}</PageLink>
              <PageLink href={hrefFor(totalPages)}>{labels.last}</PageLink>
            </>
          ) : null}
        </div>
      ) : null}
    </nav>
  );
}

function PageLink({
  href,
  active = false,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`min-w-10 rounded-sm border px-3 py-2 text-center text-sm transition-colors ${
        active
          ? "border-gold-500 bg-gold-500/10 text-gold-400"
          : "border-noir-600 text-cream-300 hover:border-gold-600 hover:text-gold-400"
      }`}
    >
      {children}
    </Link>
  );
}
