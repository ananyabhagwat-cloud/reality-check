export async function searchWeb(query, count = 8) {
  const key = process.env.BRAVE_SEARCH_API_KEY;
  if (!key) return { configured: false, provider: 'Brave Search', results: [] };
  const url = new URL('https://api.search.brave.com/res/v1/web/search');
  url.searchParams.set('q', query);
  url.searchParams.set('count', String(Math.min(Math.max(count, 1), 10)));
  const response = await fetch(url, { headers: { 'X-Subscription-Token': key, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Brave Search returned HTTP ${response.status}.`);
  const data = await response.json();
  return { configured: true, provider: 'Brave Search', results: (data.web?.results || []).map(item => ({
    url: item.url, title: item.title || '', snippet: item.description || '', publisher: item.profile?.long_name || item.profile?.name || new URL(item.url).hostname,
    publishedAt: item.page_age || item.age || null
  })).filter(item => /^https?:\/\//i.test(item.url)) };
}
