/** Returns unique sorted page numbers combining landmarks and neighbors to keep crawl depth low. */
export function visiblePageNumbers(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 1) return [];
  const chosen = new Set<number>([1, totalPages]);
  for (let d = -2; d <= 2; d++) {
    const candidate = currentPage + d;
    if (candidate >= 1 && candidate <= totalPages) chosen.add(candidate);
  }
  const step = totalPages > 20 ? 10 : 5;
  for (let p = step; p < totalPages; p += step) chosen.add(p);
  const sorted = [...chosen].sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  for (const page of sorted) {
    const previous = items[items.length - 1];
    if (typeof previous === "number" && page - previous > 1) items.push("ellipsis");
    items.push(page);
  }
  return items;
}
