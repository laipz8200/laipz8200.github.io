import fallbackData from "@/data/neodb-books.json";

export interface NeoDBBook {
	title: string;
	url: string;
	author: string;
	markDate: string;
}

export interface NeoDBReadingList {
	progress: NeoDBBook[];
	complete: NeoDBBook[];
	syncedAt: string;
	source: "live" | "fallback";
}

const MONTH_MAP: Record<string, string> = {
	jan: "01",
	january: "01",
	feb: "02",
	february: "02",
	mar: "03",
	march: "03",
	apr: "04",
	april: "04",
	may: "05",
	jun: "06",
	june: "06",
	jul: "07",
	july: "07",
	aug: "08",
	august: "08",
	sep: "09",
	sept: "09",
	september: "09",
	oct: "10",
	october: "10",
	nov: "11",
	november: "11",
	dec: "12",
	december: "12",
};

function decodeHtml(str: string): string {
	return str
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&#x27;/g, "'")
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
		.replace(/&#x([0-9a-fA-F]+);/g, (_, h) =>
			String.fromCharCode(Number.parseInt(h, 16)),
		);
}

function stripTags(html: string): string {
	return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function normalizeMarkDate(raw: string): string {
	const cleaned = raw.trim();
	if (!cleaned) return "";
	if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;

	const m = cleaned.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),\s*(\d{4})$/);
	if (m) {
		const month = MONTH_MAP[m[1].toLowerCase()];
		if (month) {
			return `${m[3]}-${month}-${m[2].padStart(2, "0")}`;
		}
	}
	return cleaned;
}

export function parseNeoDBShelfHtml(
	html: string,
	instance = "https://neodb.social",
): NeoDBBook[] {
	const base = instance.replace(/\/$/, "");
	const items: NeoDBBook[] = [];
	const articleRegex =
		/<article\b[^>]*class="[^"]*\bitem-card\b[^"]*"[^>]*>([\s\S]*?)<\/article>/g;

	for (const match of html.matchAll(articleRegex)) {
		const block = match[1];
		const linkMatch = block.match(
			/<h5[^>]*>\s*<a\b[^>]*href="(\/book\/[A-Za-z0-9]+)"[^>]*>([\s\S]*?)<\/a>/,
		);
		if (!linkMatch) continue;

		const url = `${base}${linkMatch[1]}`;
		const title = stripTags(linkMatch[2]);

		let author = "";
		const mfMatch = block.match(/<div\s+class="multi-fields">([\s\S]*?)<\/div>/);
		if (mfMatch) {
			const firstSpan = mfMatch[1].match(/<span>([\s\S]*?)<\/span>/);
			if (firstSpan) {
				const candidate = stripTags(firstSpan[1]);
				if (candidate && !/^(translator|publishing house):/i.test(candidate)) {
					author = candidate;
				}
			}
		}

		const dateMatch = block.match(
			/<span\s+class="mark-date">([\s\S]*?)<\/span>/,
		);
		const markDate = dateMatch ? normalizeMarkDate(stripTags(dateMatch[1])) : "";

		items.push({ title, url, author, markDate });
	}
	return items;
}

async function fetchShelf(
	username: string,
	shelf: "progress" | "complete",
	instance: string,
): Promise<NeoDBBook[]> {
	const base = instance.replace(/\/$/, "");
	const all: NeoDBBook[] = [];
	const seen = new Set<string>();
	let page = 1;

	while (page <= 15) {
		const url =
			page === 1
				? `${base}/users/${encodeURIComponent(username)}/${shelf}/book/`
				: `${base}/users/${encodeURIComponent(username)}/${shelf}/book/?page=${page}`;
		const res = await fetch(url, {
			headers: {
				"User-Agent": "Mozilla/5.0 (compatible; yeningxue-blog-sync/1.0)",
				Accept: "text/html,application/xhtml+xml",
			},
			signal: AbortSignal.timeout(10_000),
		});
		if (!res.ok) {
			throw new Error(`NeoDB returned HTTP ${res.status} for ${url}`);
		}
		const html = await res.text();
		for (const item of parseNeoDBShelfHtml(html, base)) {
			if (!seen.has(item.url)) {
				seen.add(item.url);
				all.push(item);
			}
		}

		const nextPage = page + 1;
		if (!html.includes(`?page=${nextPage}`)) break;
		page = nextPage;
	}

	return all;
}

let cachedList: NeoDBReadingList | null = null;

function applyExclusions(
	list: NeoDBReadingList,
	excludeUrls: string[],
): NeoDBReadingList {
	if (!excludeUrls.length) return list;
	const excluded = new Set(excludeUrls.map((u) => u.replace(/\/$/, "")));
	const keep = (b: NeoDBBook) => !excluded.has(b.url.replace(/\/$/, ""));
	return {
		...list,
		progress: list.progress.filter(keep),
		complete: list.complete.filter(keep),
	};
}

export async function getNeoDBReadingList(
	username: string,
	instance = "https://neodb.social",
	excludeUrls: string[] = [],
): Promise<NeoDBReadingList> {
	if (cachedList) {
		return applyExclusions(cachedList, excludeUrls);
	}

	const skipLive = process.env.SKIP_NEODB_SYNC === "1";

	if (!skipLive) {
		try {
			const [progress, complete] = await Promise.all([
				fetchShelf(username, "progress", instance),
				fetchShelf(username, "complete", instance),
			]);
			if (progress.length > 0 || complete.length > 0) {
				const syncedAt = new Date().toISOString().substring(0, 10);
				cachedList = { progress, complete, syncedAt, source: "live" };
				return applyExclusions(cachedList, excludeUrls);
			}
		} catch (error) {
			console.warn(
				"[neodb] Live sync failed, falling back to committed snapshot:",
				error instanceof Error ? error.message : error,
			);
		}
	}

	cachedList = {
		progress: (fallbackData.progress ?? []) as NeoDBBook[],
		complete: (fallbackData.complete ?? []) as NeoDBBook[],
		syncedAt: fallbackData.syncedAt ?? "",
		source: "fallback",
	};
	return applyExclusions(cachedList, excludeUrls);
}
