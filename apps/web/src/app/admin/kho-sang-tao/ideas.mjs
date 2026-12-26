/** @param {string} value */
function words(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d")
    .split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * @param {Record<string, {name:string, tags:string, idea:string}>} ideas
 * @param {string} query
 */
export function findIdeas(ideas, query) {
  const terms = words(query);
  return Object.entries(ideas).filter(([id, item]) => {
    const index = new Set(words([id, item.name, item.tags, item.idea].join(" ")));
    return terms.every(term => index.has(term));
  }).map(([id, item]) => ({ id, ...item }));
}
