import { describe, expect, test } from "bun:test";
import type { Article } from "../domain/article";
import type { Criteria } from "../domain/criteria";
import {
	buildJudgePrompt,
	descriptionLimit,
	truncateDescription,
} from "./prompts";

const article: Article = {
	title: "テストタイトル",
	link: "https://test.com/1",
	guid: "guid-1",
	pubDate: new Date(),
	description: "テスト本文",
	sourceName: "テストメディア",
};

const criteria: Criteria = {
	themes: ["テーマA", "テーマB"],
	rejects: ["雑談", "炎上ネタ"],
	competitor: {
		themes: ["競合テーマX", "競合テーマY"],
		rejects: ["告知", "募集"],
	},
};

describe("buildJudgePrompt", () => {
	test("テーマ・除外条件・記事情報がプロンプトに含まれる", () => {
		const prompt = buildJudgePrompt(article, criteria);
		expect(prompt).toContain("- テーマA\n- テーマB");
		expect(prompt).toContain("雑談・炎上ネタ");
		expect(prompt).toContain("タイトル: テストタイトル");
		expect(prompt).toContain("本文抜粋: テスト本文");
	});

	test("分類(tech/product)と1〜10の点数の指示が含まれる", () => {
		const prompt = buildJudgePrompt(article, criteria);
		expect(prompt).toContain('"tech"');
		expect(prompt).toContain('"product"');
		expect(prompt).toContain("1〜10の整数");
	});

	test("競合のフィードの記事は、競合用のテーマと除外条件を使い、分類は求めない", () => {
		const prompt = buildJudgePrompt(
			{ ...article, feedCategory: "competitor" },
			criteria,
		);
		expect(prompt).toContain("- 競合テーマX\n- 競合テーマY");
		expect(prompt).toContain("告知・募集");
		expect(prompt).toContain("1〜10の整数");
		expect(prompt).toContain("タイトル: テストタイトル");
		expect(prompt).not.toContain("テーマA");
		expect(prompt).not.toContain('"tech"');
	});

	test("競合以外のフィードのカテゴリが付いた記事は、通常のテーマを使う", () => {
		const prompt = buildJudgePrompt(
			{ ...article, feedCategory: "tech" },
			criteria,
		);
		expect(prompt).toContain("- テーマA\n- テーマB");
		expect(prompt).not.toContain("競合テーマX");
	});
});

describe("truncateDescription", () => {
	test("上限以下の本文はそのまま返す", () => {
		const text = "あ".repeat(descriptionLimit);
		expect(truncateDescription(text)).toBe(text);
	});

	test("上限を超える本文は上限文字数で切り詰め、末尾に…を付ける", () => {
		const text = "あ".repeat(descriptionLimit + 1);
		expect(truncateDescription(text)).toBe(`${"あ".repeat(descriptionLimit)}…`);
	});

	test("判定プロンプトには切り詰めた本文が入る", () => {
		const prompt = buildJudgePrompt(
			{ ...article, description: "い".repeat(descriptionLimit + 500) },
			criteria,
		);
		expect(prompt).toContain(`本文抜粋: ${"い".repeat(descriptionLimit)}…`);
		expect(prompt).not.toContain("い".repeat(descriptionLimit + 1));
	});
});
