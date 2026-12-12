type TocItem = {
  id: string;
  tag: "h1" | "h2" | "h3";
  text: string;
};

function getTocItems(toc?: string): TocItem[] {
  if (!toc) return [];

  try {
    const parsed: unknown = JSON.parse(toc);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is TocItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        (item.tag === "h1" || item.tag === "h2" || item.tag === "h3"),
    );
  } catch {
    return [];
  }
}

function numberHeadings(items: TocItem[]) {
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
      item.tag === "h1" ? `${h1}` : item.tag === "h2" ? `${h1}.${h2}` : `${h1}.${h2}.${h3}`;

    return { ...item, number };
  });
}

export default function EditorialArticle({ html, toc }: { html?: string; toc?: string }) {
  const tocItems = numberHeadings(getTocItems(toc));

  return (
    <article className="mt-6 w-full text-my-text-color">
      {tocItems.length > 0 && (
        <nav
          aria-labelledby="editorial-contents-title"
          className="mb-8 rounded-2xl border-2 border-[#E6F1F1] bg-[#FAFCFC] p-4 shadow-sm dark:border-[#4a5a5a] dark:bg-[#313131] sm:p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#047077] dark:text-[#75d5da]">
            On this page
          </p>
          <h2 id="editorial-contents-title" className="mb-3 text-lg font-bold">
            Table of contents
          </h2>
          <ul className="space-y-1 border-l-2 border-[#d7e9e9] dark:border-[#526363]">
            {tocItems.map((item, index) => (
              <li
                key={`${item.id}-${index}`}
                className={item.tag === "h1" ? "font-semibold" : item.tag === "h2" ? "ml-3 text-sm" : "ml-6 text-sm"}
              >
                <a
                  href={`#${item.id}`}
                  className="block rounded-r-md border-l-2 border-transparent px-3 py-1.5 leading-snug transition hover:border-[#047077] hover:bg-[#047077]/8 hover:text-[#047077]"
                >
                  <span className="mr-2 font-semibold tabular-nums text-[#047077] dark:text-[#75d5da]">
                    {item.number}
                  </span>
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="relative rounded-2xl border-2 border-white px-2 pt-6 dark:bg-[#313131] sm:px-4 [&_h1]:scroll-mt-24 [&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24">
        <div dangerouslySetInnerHTML={{ __html: html || "" }} />
      </div>
    </article>
  );
}
