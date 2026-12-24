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
/** The twelve trainings. Number 1 has the first two rays of the emblem, number 12 the last two. `scene` names its small world in src/motion/worlds.ts.
    Text in [square brackets] still has to be confirmed. */
export const SCENES = ["finance", "projects", "meal", "research", "content", "startups", "leaders", "education", "tourism", "robotics", "powerbi", "data"] as const;
const trainings = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/trainings" }),
  schema: z.object({
    order: z.number().int().min(1).max(12), name: z.string(), fullName: z.string().optional(), audience: z.string(), audienceConfirmed: z.boolean().default(true), summary: z.string(),
    scene: z.enum(SCENES), sceneText: z.string(), format: z.string(), length: z.string(), fee: z.string(),
  }),
});
export const collections = { insights, products, trainings };
