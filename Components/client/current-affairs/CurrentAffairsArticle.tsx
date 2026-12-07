type TocItem = {
  id: string;
  tag: "h1" | "h2" | "h3";
  text: string;
};

function parseToc(toc?: string): TocItem[] {
  if (!toc) return [];

  try {
    const parsed: unknown = JSON.parse(toc);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is TocItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        item.id.length > 0 &&
        typeof item.text === "string" &&
        item.text.trim().length > 0 &&
        (item.tag === "h1" || item.tag === "h2" || item.tag === "h3"),
    );
  } catch {
    // A malformed TOC must not prevent the article from rendering.
    return [];
  }
}

function withHeadingNumbers(items: TocItem[]) {
  let h1 = 0;
  let h2 = 0;
  let h3 = 0;

  return items.map((item) => {
    if (item.tag === "h1") {
      h1 += 1;
      h2 = 0;
      h3 = 0;
    } else if (item.tag === "h2") {
      if (h1 === 0) h1 = 1;
      h2 += 1;
      h3 = 0;
    } else {
      if (h1 === 0) h1 = 1;
      if (h2 === 0) h2 = 1;
      h3 += 1;
    }

    const number =
      item.tag === "h1"
        ? `${h1}`
        : item.tag === "h2"
          ? `${h1}.${h2}`
          : `${h1}.${h2}.${h3}`;

    return { ...item, number };
  });
}

export default function CurrentAffairsArticle({
  html,
  toc,
}: {
  html: string | undefined;
  toc?: string;
}) {
  const tocItems = withHeadingNumbers(parseToc(toc));

  return (
    <article className="mt-6 w-full text-my-text-color">
      {tocItems.length > 0 && (
        <nav
          aria-labelledby="article-contents-title"
          className="mb-8 rounded-2xl border-2 border-[#E6F1F1] bg-[#FAFCFC] p-4 shadow-sm dark:border-[#4a5a5a] dark:bg-[#313131] sm:p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#047077]/10 text-[#047077] dark:bg-[#0a929b]/20 dark:text-[#75d5da]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-none stroke-current"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#047077] dark:text-[#75d5da]">
                On this page
              </p>
              <h2
                id="article-contents-title"
                className="text-lg font-bold text-my-text-color"
              >
                Table of contents
              </h2>
            </div>
          </div>

          <ul
            className="list-none space-y-1 border-l-2 border-[#d7e9e9] p-0 dark:border-[#526363]"
            style={{ listStyleType: "none" }}
          >
            {tocItems.map((item, index) => {
              const levelClass =
                item.tag === "h1"
                  ? "font-semibold"
                  : item.tag === "h2"
                    ? "ml-3 text-sm"
                    : "ml-6 text-sm";

              return (
                <li key={`${item.id}-${index}`} className={levelClass}>
                  <a
                    href={`#${item.id}`}
                    className="block rounded-r-md border-l-2 border-transparent px-3 py-1.5 leading-snug text-my-text-color transition hover:border-[#047077] hover:bg-[#047077]/8 hover:text-[#047077] focus-visible:border-[#047077] focus-visible:bg-[#047077]/8 focus-visible:outline-none dark:hover:text-[#75d5da] dark:focus-visible:text-[#75d5da]"
                  >
                    <span className="mr-2 font-semibold tabular-nums text-[#047077] dark:text-[#75d5da]">
                      {item.number}
                    </span>
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="relative rounded-2xl border-2 border-white px-2 pt-6 text-my-text-color dark:bg-[#313131] sm:px-4 [&_h1]:scroll-mt-24 [&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24">
        <div dangerouslySetInnerHTML={{ __html: html || "" }} />
      </div>
    </article>
  );
}
