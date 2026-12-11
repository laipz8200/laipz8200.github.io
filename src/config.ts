import type {
	AnalyticsConfig,
	ExpressiveCodeConfig,
	FriendLink,
	GiscusConfig,
	LicenseConfig,
	NavBarConfig,
	NeoDBConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "-LAN-'s Blog",
	subtitle: "my life, my stories, my thoughts",
	lang: "zh_CN", // Language code, e.g. 'en', 'zh_CN', 'ja', etc.
	themeColor: {
		hue: 295, // Default hue for the theme color, from 0 to 360. e.g. red: 0, teal: 200, cyan: 250, purple: 295, pink: 345
		fixed: false, // Hide the theme color picker for visitors
	},
	banner: {
		enable: false,
		src: "", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
		position: "center", // Equivalent to object-position, only supports 'top', 'center', 'bottom'. 'center' by default
		credit: {
			enable: false, // Display the credit text of the banner image
			text: "", // Credit text to be displayed
			url: "", // (Optional) URL link to the original artwork or artist's page
		},
	},
	toc: {
		enable: true, // Display the table of contents on the right side of the post
		depth: 3, // Maximum heading depth to show in the table, from 1 to 3
	},
	favicon: [
		{
			src: "/favicon/favicon.png",
			sizes: "150x150",
		},
	],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		LinkPreset.About,
		{
			name: "GitHub",
			url: "https://github.com/laipz8200",
			external: true,
		},
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/avatar.jpg", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
	name: "-LAN-",
	bio: "my life, my stories, my thoughts",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/laipz8200",
		},
		{
			name: "Twitter",
			icon: "fa6-brands:twitter",
			url: "https://twitter.com/laipz8200",
		},
		{
			name: "E-Mail",
			icon: "fa6-solid:envelope",
			url: "mailto:laipz8200@outlook.com",
		},
		{
			name: "RSS",
			icon: "fa6-solid:rss",
			url: "/rss.xml",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	// Note: Some styles (such as background color) are being overridden, see the astro.config.mjs file.
	// Please select a dark theme, as this blog theme currently only supports dark background color
	theme: "github-dark",
};

export const giscusConfig: GiscusConfig = {
	// Enable after turning on GitHub Discussions on laipz8200/laipz8200.github.io,
	// installing the Giscus GitHub App, and filling in categoryId from https://giscus.app/zh-CN
	enable: false,
	repo: "laipz8200/laipz8200.github.io",
	repoId: "R_kgDOG-Hvpw",
	category: "Announcements",
	categoryId: "",
	mapping: "pathname",
	strict: "0",
	reactionsEnabled: "1",
	emitMetadata: "0",
	inputPosition: "top",
	lang: "zh-CN",
};

export const analyticsConfig: AnalyticsConfig = {
	googleAnalyticsId: "G-KH8R6XKR3D",
};

export const neodbConfig: NeoDBConfig = {
	enable: true,
	username: "yeningxue",
	instance: "https://neodb.social",
	excludeUrls: [],
};

export const friendsConfig: FriendLink[] = [
	{
		name: "TED.DING",
		url: "https://tedding.dev",
	},
];
