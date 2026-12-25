import { z } from "zod";

export const idSchema = z.string().min(1).max(128);

export const projectInsertSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ideaStatusSchema = z.enum([
  "Idea",
  "Research",
  "Scripting",
  "Recording",
  "Editing",
  "Thumbnail",
  "Scheduled",
  "Published",
  "Archived",
]);

export const ideaInsertSchema = z.object({
  id: idSchema,
  projectId: z.string().nullable().optional(),
  title: z.string().min(1).max(300),
  description: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  tags: z.string().nullable().optional(),
  priority: z.string().nullable().optional(),
  difficulty: z.string().nullable().optional(),
  estimatedViews: z.number().finite().nullable().optional(),
  inspiration: z.string().nullable().optional(),
  referencesText: z.string().nullable().optional(),
  links: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  status: ideaStatusSchema.optional(),
  recordingChecklist: z.string().nullable().optional(),
  editingChecklist: z.string().nullable().optional(),
  durationBadge: z.string().nullable().optional(),
  progressPercent: z.number().min(0).max(100).nullable().optional(),
  thumbnailStartColor: z.string().nullable().optional(),
  thumbnailEndColor: z.string().nullable().optional(),
  thumbnailText: z.string().nullable().optional(),
  actualViews: z.number().finite().nullable().optional(),
  actualCtr: z.number().finite().nullable().optional(),
  actualRetention: z.number().finite().nullable().optional(),
  actualSubscribers: z.number().finite().nullable().optional(),
  actualWatchTime: z.number().finite().nullable().optional(),
  actualRpm: z.number().finite().nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ideaUpdateSchema = ideaInsertSchema.partial().omit({ id: true, createdAt: true });

export const scriptUpsertSchema = z.object({
  id: idSchema,
  ideaId: z.string().nullable().optional(),
  title: z.string().min(1).max(300),
  content: z.string().nullable().optional(),
  durationEstimated: z.number().finite().nullable().optional(),
  readingTime: z.number().finite().nullable().optional(),
  status: z.enum(["Draft", "Review", "Completed"]).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const analyticsUpsertSchema = z.object({
  id: idSchema,
  views: z.number().finite(),
  ctr: z.number().finite(),
  retention: z.number().finite(),
  subscribers: z.number().finite(),
  rpm: z.number().finite(),
  watchTime: z.number().finite(),
  createdAt: z.string(),
});

export const settingsUpdateSchema = z.object({
  theme: z.enum(["dark", "light"]).optional(),
  aiProvider: z.string().min(1).max(64).optional(),
  aiModel: z.string().min(1).max(200).optional(),
  apiEndpoint: z.string().max(1000).nullable().optional(),
  apiKey: z.string().max(2000).nullable().optional(),
  defaultDescription: z.string().max(10000).nullable().optional(),
  brandColors: z.string().max(10000).nullable().optional(),
  brandFonts: z.string().max(10000).nullable().optional(),
});

export const competitorInsertSchema = z.object({
  id: idSchema,
  channelName: z.string().min(1).max(200),
  subscribers: z.string().max(100).nullable().optional(),
  strengths: z.string().max(5000).nullable().optional(),
  weaknesses: z.string().max(5000).nullable().optional(),
  thumbnailStyle: z.string().max(2000).nullable().optional(),
  editingStyle: z.string().max(2000).nullable().optional(),
  hookStyle: z.string().max(2000).nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const aiPromptSchema = z.string().min(1).max(50000);

export const aiTestConfigSchema = z.object({
  provider: z.string().min(1).max(64),
  endpoint: z.string().max(1000).optional().default(""),
  model: z.string().max(200).optional().default(""),
  key: z.string().max(2000).optional().default(""),
});

export const backupDataSchema = z.object({
  projects: z.array(projectInsertSchema).optional(),
  ideas: z.array(ideaInsertSchema).optional(),
  scripts: z.array(scriptUpsertSchema).optional(),
  analytics: z.array(analyticsUpsertSchema).optional(),
  settings: z.array(settingsUpdateSchema.extend({ id: idSchema, updatedAt: z.string() })).optional(),
  competitors: z.array(competitorInsertSchema).optional(),
});
