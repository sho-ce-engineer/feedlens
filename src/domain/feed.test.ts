import { describe, expect, test } from "bun:test";
import feedsJson from "../../feeds.json";
import { FeedsSchema } from "./feed";

describe("FeedsSchema", () => {
	test("urlだけのフィードと、カテゴリ付きのフィードを受け付ける", () => {
		const result = FeedsSchema.safeParse([
			{ url: "https://example.com/a" },
			{ url: "https://example.com/b", category: "competitor" },
		]);
		expect(result.success).toBe(true);
	});

	test("未知のカテゴリと、urlが無いフィードは受け付けない", () => {
		expect(
			FeedsSchema.safeParse([{ url: "https://example.com/a", category: "x" }])
				.success,
		).toBe(false);
		expect(FeedsSchema.safeParse([{ category: "tech" }]).success).toBe(false);
	});

	test("文字列だけの配列(旧形式)は受け付けない", () => {
		expect(FeedsSchema.safeParse(["https://example.com/a"]).success).toBe(
			false,
		);
	});

	test("実際のfeeds.jsonが、スキーマに合っていて、URLが重複していない", () => {
		const feeds = FeedsSchema.parse(feedsJson);
		expect(feeds.length).toBeGreaterThan(0);
		const urls = feeds.map((f) => f.url);
		expect(new Set(urls).size).toBe(urls.length);
	});
});
