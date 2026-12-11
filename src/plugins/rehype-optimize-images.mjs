import path from "node:path";
import sharp from "sharp";

const GALLERY_MAX_WIDTH = 1920;
const ARTICLE_MAX_WIDTH = 1920;
const GALLERY_SIZES = "(min-width: 640px) 440px, 95vw";
const ARTICLE_SIZES = "(min-width: 1024px) 820px, 95vw";
const GALLERY_WIDTHS = [480, 960, 1920];

function isPhotoGalleryOpen(node) {
	return (
		node.type === "raw" &&
		typeof node.value === "string" &&
		/<div\b[^>]*class=["'][^"']*\bphoto-gallery\b[^"']*["'][^>]*>/i.test(node.value)
	);
}

function isDivClose(node) {
	return (
		node.type === "raw" &&
		typeof node.value === "string" &&
		/<\/div\s*>/i.test(node.value)
	);
}

function hasPhotoGalleryClass(node) {
	const cls = node.properties?.className;
	if (Array.isArray(cls)) return cls.includes("photo-gallery");
	if (typeof cls === "string") return cls.split(/\s+/).includes("photo-gallery");
	return false;
}

/**
 * Sets accurate responsive `sizes`, `widths`, and capped `width` on local Markdown
 * images before Astro's `rehypeImages` pass runs, so 2-column `.photo-gallery` tiles
 * download lightweight thumbnails instead of full-resolution originals on Retina screens.
 */
export function rehypeOptimizeImages() {
	return async (tree, file) => {
		const tasks = [];
		const fileDir = file.history?.[0] ? path.dirname(file.history[0]) : null;

		function walk(node, inGallery) {
			if (!node || !Array.isArray(node.children)) return;

			let galleryDepth = inGallery ? 1 : 0;

			for (const child of node.children) {
				if (isPhotoGalleryOpen(child)) {
					galleryDepth++;
					continue;
				}
				if (galleryDepth > 0 && isDivClose(child)) {
					galleryDepth = Math.max(0, galleryDepth - 1);
					continue;
				}

				const childInGallery =
					galleryDepth > 0 || (child.type === "element" && hasPhotoGalleryClass(child));

				if (child.type === "element" && child.tagName === "img") {
					const src = child.properties?.src;
					const isLocal =
						typeof src === "string" &&
						!src.startsWith("http://") &&
						!src.startsWith("https://") &&
						!src.startsWith("data:") &&
						!src.startsWith("/");

					if (isLocal) {
						child.properties.sizes ||= childInGallery ? GALLERY_SIZES : ARTICLE_SIZES;
						if (childInGallery) {
							child.properties.widths ||= GALLERY_WIDTHS;
						}

						if (fileDir && !child.properties.width && !child.properties.height) {
							const maxWidth = childInGallery ? GALLERY_MAX_WIDTH : ARTICLE_MAX_WIDTH;
							const absPath = path.resolve(fileDir, decodeURI(src));
							tasks.push(
								sharp(absPath)
									.metadata()
									.then((meta) => {
										if (meta.width && meta.width > maxWidth) {
											child.properties.width = maxWidth;
										}
									})
									.catch(() => {
										// Ignore unreadable paths; Astro will handle reporting if missing
									}),
							);
						}
					}
				}

				walk(child, childInGallery);
			}
		}

		walk(tree, false);
		if (tasks.length > 0) {
			await Promise.all(tasks);
		}
	};
}
