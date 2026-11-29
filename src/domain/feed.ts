import { z } from "zod";
import { CategorySchema } from "./article";

export const FeedsSchema = z.array(
	z.object({
		url: z.string(),
		category: CategorySchema.optional(),
	}),
);

export type Feeds = z.infer<typeof FeedsSchema>;
