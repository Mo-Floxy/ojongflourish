const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Escape LIKE wildcards so user search text is matched literally. */
export function escapeLike(value = '') {
  return String(value).replace(/[!%_]/g, '!$&');
}

/** Parse 1-based page/limit query values into safe SQL offsets. */
export function pagination(query = {}, { limit: defaultLimit = 30, max = 100 } = {}) {
  const requestedLimit = Number.parseInt(query.limit, 10);
  const requestedPage = Number.parseInt(query.page, 10);
  const limit = clamp(requestedLimit || defaultLimit, 1, max);
  const page = clamp(requestedPage || 1, 1, Number.MAX_SAFE_INTEGER);
  return { limit, page, offset: (page - 1) * limit };
}
