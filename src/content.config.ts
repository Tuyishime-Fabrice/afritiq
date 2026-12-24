import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const TOPICS = ["Artificial intelligence", "Machine learning", "Data science", "Data analytics", "Business intelligence", "African technology innovation", "Digital transformation"] as const;
export const STATUS = { development: "In development", pilot: "In pilot", launched: "Launched" } as const;

const insights = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insights" }),
  schema: z.object({ title: z.string(), summary: z.string(), topic: z.enum(TOPICS), date: z.coerce.date(), featured: z.boolean().default(false), draft: z.boolean().default(false) }),
});
const pair = z.object({ name: z.string(), detail: z.string() });
const products = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/products" }),
  schema: z.object({
    name: z.string(), division: z.string().default("labs"), status: z.enum(["development", "pilot", "launched"]), order: z.number().default(99), icon: z.string().default("ai-apps"),
    visual: z.string().optional(), tagline: z.string(), summary: z.string(), problem: z.string(), capabilities: z.array(pair), customers: z.array(z.string()), benefits: z.array(pair), stage: z.string(),
  }),
});
const programmes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/programmes" }),
  schema: z.object({
    title: z.string(), field: z.string(), level: z.string(), formats: z.array(z.string()), duration: z.string(), summary: z.string(), audience: z.array(z.string()), outcomes: z.array(z.string()),
    modules: z.array(z.string()), assessment: z.string(), order: z.number(), fee: z.string().default(""), lmsSlug: z.string(),
  }),
});
export const collections = { insights, products, programmes };
