import { z } from "zod";

const ThemesSchema = z.object({
	themes: z.array(z.string()).min(1),
	rejects: z.array(z.string()).min(1),
});

// 記事を「Hot」と判定する基準(criteria.jsonの形式)
export const CriteriaSchema = ThemesSchema.extend({
	competitor: ThemesSchema,
});

export type Criteria = z.infer<typeof CriteriaSchema>;
