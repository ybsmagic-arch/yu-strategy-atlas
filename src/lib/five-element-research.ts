import { z } from "zod";
import { researchArticleSchema } from "@/types/research";

export const elements = ["木", "火", "土", "金", "水"] as const;
const element = z.enum(elements);
export const fiveElementInput = z.object({
  title: z.string().trim().min(1).max(180),
  entryNumber: z.coerce.number().int().positive().max(2147483647),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  fact: z.string().trim().min(1).max(12000),
  question: z.string().trim().min(1).max(4000),
  notes: z.object({ 木:z.string().max(12000), 火:z.string().max(12000), 土:z.string().max(12000), 金:z.string().max(12000), 水:z.string().max(12000) }),
  primary: element,
  secondary: element.optional(),
  conclusion: z.string().trim().min(1).max(12000),
  source: z.union([z.literal(""), z.string().url().refine(v => v.startsWith("https://") || v.startsWith("http://"))]),
}).refine(v => v.primary !== v.secondary, { message:"主五行與次五行不可相同", path:["secondary"] });

export function makeFiveElementResearch(input: z.infer<typeof fiveElementInput>, slug: string) {
  const body = ["# "+input.title, "## 已知事實", input.fact, "## 核心問題", input.question,
    ...elements.flatMap(e => ["## "+e, input.notes[e].trim() || "尚未記錄"]),
    "## 判讀與限制", input.conclusion].join("\n\n");
  return researchArticleSchema.parse({
    entryNumber:input.entryNumber, library:"business-leadership", articleType:"case-analysis",
    slug, researchDate:input.date, title:input.title, summary:input.fact.slice(0,500),
    bodyMarkdown:body, keywords:["五行","策略判讀"], entities:[],
    sources:input.source ? [{title:"使用者提供的來源",url:input.source}] : [],
    evidenceLimits:"五行為本次分析視角，關聯與推論需另行驗證。",
    content:{fiveElementNotes:input.notes}, status:"pending_review", manuallyEdited:false,
    ymosTakeaway:{coreFact:input.fact,coreQuestion:input.question,takeawaySentence:input.conclusion,
      primaryElement:input.primary,secondaryElement:input.secondary,lifeSystemMapping:body}
  });
}
