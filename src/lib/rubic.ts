export type RubicActivity = {
  date: string;
  time: string;
  title: string;
  url: string;
  description: string;
  location: string;
};

let counter = 0;

export function fetchRubicActivities(token: string, pageSize = 10): Promise<RubicActivity[]> {
  return new Promise((resolve, reject) => {
    const cb = `rubicCb_${Date.now()}_${counter++}`;
    const script = document.createElement('script');
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Rubic timeout'));
    }, 10000);

    const win = window as unknown as Record<string, unknown>;

    function cleanup() {
      clearTimeout(timer);
      delete win[cb];
      script.remove();
    }

    win[cb] = (data: { html: string }) => {
      cleanup();
      resolve(parseRubicHtml(data.html));
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Rubic load error'));
    };

    script.src = `https://app.rubic.no/embed/embed.ashx?component=activities&rToken=${encodeURIComponent(
      token
    )}&pageSize=${pageSize}&callback=${cb}`;
    document.body.appendChild(script);
  });
}

/**
 * Fetches activities from several Rubic tokens, merges them, removes duplicates
 * and sorts by date and time. Fails only if every token fails.
 */
export async function fetchRubicActivitiesForTokens(
  tokens: string[],
  pageSize = 10
): Promise<RubicActivity[]> {
  const results = await Promise.allSettled(tokens.map((t) => fetchRubicActivities(t, pageSize)));
  const ok = results.filter(
    (r): r is PromiseFulfilledResult<RubicActivity[]> => r.status === 'fulfilled'
  );
  if (ok.length === 0) throw new Error('Rubic: all tokens failed');

  const seen = new Set<string>();
  const merged: RubicActivity[] = [];
  for (const act of ok.flatMap((r) => r.value)) {
    const key = act.url || `${act.date}|${act.time}|${act.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(act);
  }
  merged.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  return merged.slice(0, pageSize);
}

function sortKey(a: RubicActivity): string {
  const [dd, mm, yyyy] = a.date.split('.');
  return `${yyyy ?? ''}${(mm ?? '').padStart(2, '0')}${(dd ?? '').padStart(2, '0')} ${a.time}`;
}

function decodeIfEncoded(html: string): string {
  if (/<tr/i.test(html)) return html;
  return new DOMParser().parseFromString(html, 'text/html').documentElement.textContent ?? '';
}

function parseRubicHtml(html: string): RubicActivity[] {
  const decoded = decodeIfEncoded(html);
  const doc = new DOMParser().parseFromString(decoded, 'text/html');
  return Array.from(doc.querySelectorAll('tbody tr'))
    .map((row) => {
      const cells = row.querySelectorAll('td, th');
      const link = cells[2]?.querySelector('a');
      return {
        date: cells[0]?.textContent?.trim() ?? '',
        time: cells[1]?.textContent?.trim() ?? '',
        title: (link?.textContent ?? cells[2]?.textContent ?? '').trim(),
        url: link?.getAttribute('href') ?? '',
        description: cells[3]?.textContent?.trim() ?? '',
        location: cells[4]?.textContent?.trim() ?? '',
      };
    })
    .filter((a) => a.title);
}

export function formatRubicDate(d: string): string {
  const [dd, mm, yyyy] = d.split('.').map(Number);
  if (!dd || !mm || !yyyy) return d;
  return new Intl.DateTimeFormat('nb-NO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(yyyy, mm - 1, dd));
}
