import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.NEODB_USERNAME || "yeningxue";
const INSTANCE = (process.env.NEODB_INSTANCE || "https://neodb.social").replace(
	/\/$/,
	"",
);
const OUT_FILE = path.resolve("src/data/neodb-books.json");

const MONTH_MAP = {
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

function decodeHtml(str) {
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

function stripTags(html) {
	return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function normalizeMarkDate(raw) {
	const cleaned = raw.trim();
	if (!cleaned) return "";
	if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;
	const m = cleaned.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),\s*(\d{4})$/);
	if (m) {
		const month = MONTH_MAP[m[1].toLowerCase()];
		if (month) return `${m[3]}-${month}-${m[2].padStart(2, "0")}`;
	}
	return cleaned;
}

function parseShelfHtml(html) {
	const items = [];
	const articleRegex =
		/<article\b[^>]*class="[^"]*\bitem-card\b[^"]*"[^>]*>([\s\S]*?)<\/article>/g;
	for (const match of html.matchAll(articleRegex)) {
		const block = match[1];
		const linkMatch = block.match(
			/<h5[^>]*>\s*<a\b[^>]*href="(\/book\/[A-Za-z0-9]+)"[^>]*>([\s\S]*?)<\/a>/,
		);
		if (!linkMatch) continue;
		const url = `${INSTANCE}${linkMatch[1]}`;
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

async function fetchShelf(shelf) {
	const all = [];
	const seen = new Set();
	let page = 1;
	while (page <= 15) {
		const url =
			page === 1
				? `${INSTANCE}/users/${encodeURIComponent(USERNAME)}/${shelf}/book/`
				: `${INSTANCE}/users/${encodeURIComponent(USERNAME)}/${shelf}/book/?page=${page}`;
		const res = await fetch(url, {
			headers: {
				"User-Agent": "Mozilla/5.0 (compatible; yeningxue-blog-sync/1.0)",
				Accept: "text/html,application/xhtml+xml",
			},
			signal: AbortSignal.timeout(10_000),
		});
		if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
		const html = await res.text();
		for (const item of parseShelfHtml(html)) {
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

const [progress, complete] = await Promise.all([
	fetchShelf("progress"),
	fetchShelf("complete"),
]);

const payload = {
	syncedAt: new Date().toISOString().substring(0, 10),
	progress,
	complete,
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(
	`Synced NeoDB books for @${USERNAME}: ${progress.length} reading, ${complete.length} read -> ${path.relative(process.cwd(), OUT_FILE)}`,
);
