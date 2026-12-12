import { defineConfig, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "also-here",
		compatibilityDate: "2026-11-01",
		entrypoint: "cloudflare-worker.js",
		domains: [
			"also.here",
		],
		triggers: [
			triggers.fetch({
				pattern: "*.also.here/*",
				zone: "also.here",
			}),
		],
	},
});
