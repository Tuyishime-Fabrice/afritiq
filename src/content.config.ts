import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Every collection has one folder for each language: src/content/<collection>/en/. The same file name in two folders is the same page in two languages. */
const from = (name: string) => glob({ pattern: "**/*.md", base: `./src/content/${name}` });
export const TOPICS = ["Artificial intelligence", "Machine learning", "Data science", "Data analytics", "Business intelligence", "African technology innovation", "Digital transformation"] as const;
export const STATUS = ["development", "pilot", "launched"] as const;

const insights = defineCollection({
  loader: from("insights"),
  schema: ({ image }) => z.object({ title: z.string(), summary: z.string(), topic: z.enum(TOPICS), date: z.coerce.date(), featured: z.boolean().default(false), draft: z.boolean().default(false),
    /** A picture without people or places that could be mistaken for ours. `pictureMade` says that it was made with AI. */ picture: image().optional(), pictureText: z.string().default(""), pictureMade: z.boolean().default(true) }),
});
const pair = z.object({ name: z.string(), detail: z.string() });
const products = defineCollection({
  loader: from("products"),
  schema: z.object({
    name: z.string(), division: z.string().default("labs"), status: z.enum(STATUS), order: z.number().default(99), icon: z.string().default("ai-apps"),
    visual: z.string().optional(), tagline: z.string(), summary: z.string(), problem: z.string(), capabilities: z.array(pair), customers: z.array(z.string()), benefits: z.array(pair), stage: z.string(),
  }),
});
/** The twelve trainings. Number 1 has the first two rays of the emblem, number 12 the last two. `scene` names its small world in src/motion/worlds.ts.
    Text in [square brackets] still has to be confirmed. */
export const SCENES = ["finance", "projects", "meal", "research", "content", "startups", "leaders", "education", "tourism", "robotics", "powerbi", "data"] as const;
export const FIELDS = ["business", "projects", "data", "teaching", "media", "tech"] as const;
const trainings = defineCollection({
  loader: from("trainings"),
  schema: z.object({
    order: z.number().int().min(1).max(12), name: z.string(), fullName: z.string().optional(), /** at most 28 letters, for the board with the next workshops */ short: z.string().max(28),
    audience: z.string(), audienceConfirmed: z.boolean().default(true), summary: z.string(), fields: z.array(z.enum(FIELDS)).min(1),
    outcomes: z.array(z.string()).min(1), topics: z.array(z.string()).min(1), contentConfirmed: z.boolean().default(false),
    scene: z.enum(SCENES), sceneText: z.string(), format: z.string(), length: z.string(), fee: z.string(),
  }),
});
const legal = defineCollection({ loader: from("legal"), schema: z.object({ title: z.string(), description: z.string(), notice: z.string().optional() }) });
export const collections = { insights, products, trainings, legal };
