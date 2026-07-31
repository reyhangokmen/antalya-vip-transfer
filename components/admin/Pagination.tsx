import Link from "next/link";

/**
 * Sayfalama.
 *
 * Mevcut filtreler korunur: sayfa bağlantıları var olan query string'in
 * üzerine yalnızca `page` parametresini yazar.
 */
export function Pagination({
  basePath,
  currentPage,
  totalPages,
  totalCount,
  searchParams,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (totalPages <= 1) {
    return (
      <p className="mt-4 text-xs text-cream-500">Toplam {totalCount} kayıt.</p>
    );
  }

  const hrefFor = (page: number) => {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(searchParams)) {
      const single = Array.isArray(value) ? value[0] : value;
      if (single && key !== "page") params.set(key, single);
    }

    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  };

  return (
    <nav
      aria-label="Sayfalama"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-xs text-cream-500">
        Toplam {totalCount} kayıt · Sayfa {currentPage} / {totalPages}
      </p>

      <div className="flex gap-2">
        {currentPage > 1 ? (
          <Link
            href={hrefFor(currentPage - 1)}
            className="rounded-sm border border-noir-600 px-4 py-2 text-cream-300 transition-colors hover:border-gold-600 hover:text-gold-400"
          >
            Önceki
          </Link>
        ) : null}

        {currentPage < totalPages ? (
          <Link
            href={hrefFor(currentPage + 1)}
            className="rounded-sm border border-noir-600 px-4 py-2 text-cream-300 transition-colors hover:border-gold-600 hover:text-gold-400"
          >
            Sonraki
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
