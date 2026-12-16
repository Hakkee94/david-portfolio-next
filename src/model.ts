import { z } from 'zod';
export const langs = ['ru', 'en'] as const;
export type Lang = (typeof langs)[number];
const text = z.string().trim().min(1);
export const localized = z.strictObject({ ru: text, en: text });
export type Local = z.infer<typeof localized>;
export const pair = (ru: string, en: string): Local => ({ ru, en });
export const publicLink = z
  .url({ protocol: /^https$/, hostname: /^(github\.com|hakkee94\.github\.io)$/ })
  .refine((v) => {
    const u = new URL(v);
    return (
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      (u.hostname === 'github.com'
        ? /^\/Hakkee94(?:\/|$)/.test(u.pathname)
        : /^\/((telegram-chat|rag-chat|n8n-ultimate|time-portal|life-os)\/|portfolio-new\/demo\.mp4)$/.test(
            u.pathname,
          ))
    );
  }, 'Review external origin before publication');
const slug = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const stageSchema = z.strictObject({ name: localized, detail: localized, source: text });
const specification = z.strictObject({
  id: slug,
  title: text,
  topic: localized,
  headline: localized,
  summary: localized,
  proof: localized,
  outcome: localized,
  challenge: localized,
  limits: localized,
  caption: localized,
  alt: localized,
  stack: text,
  revision: text,
  status: localized,
  scenario: z.enum(['citation', 'review', 'status', 'trace']),
  stages: z.array(stageSchema).min(3).max(6),
  links: z.array(z.strictObject({ label: localized, url: publicLink })),
  demoTitle: localized,
});
export const caseSchema = z
  .array(specification)
  .min(1)
  .refine((a) => a.length === new Set(a.map((v) => v.id)).size, 'Repeated case identifier');
export type Project = z.infer<typeof specification>;
export const stage = (name: Local, detail: Local, source: string) => ({ name, detail, source });
export const profileSchema = z.strictObject({
  name: localized,
  city: localized,
  role: localized,
  lead: localized,
  commercial: localized,
  background: localized,
  practice: localized,
  mail: z.email(),
  github: publicLink,
  questions: z.array(z.strictObject({ q: localized, a: localized })).min(3),
  skills: z.array(z.strictObject({ label: localized, id: slug })).min(1),
});
export const supplementSchema = z
  .array(
    z.strictObject({
      name: text,
      url: publicLink,
      flow: localized,
      description: localized,
      limits: localized,
    }),
  )
  .min(1);
