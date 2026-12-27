"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { elements, fiveElementInput, makeFiveElementResearch } from "@/lib/five-element-research";
import { researchToRow, takeawayToRow } from "@/lib/research";

export type SaveState = { message:string; saved?:boolean };
export async function saveFiveElementResearch(_previous:SaveState, form:FormData):Promise<SaveState> {
  const {db,user}=await requireAdmin();
  const parsed=fiveElementInput.safeParse({
    title:form.get("title"), entryNumber:form.get("entryNumber"), date:form.get("date"),
    fact:form.get("fact"), question:form.get("question"),
    notes:Object.fromEntries(elements.map(e=>[e,String(form.get(e)??"")])),
    primary:form.get("primary"), secondary:form.get("secondary")||undefined,
    conclusion:form.get("conclusion"),source:String(form.get("source")??"").trim()
  });
  if(!parsed.success) return {message:parsed.error.issues.map(x=>x.message).join("；")};
  const item=makeFiveElementResearch(parsed.data,"five-elements-"+randomUUID());
  const {data,error}=await db.from("research_articles").insert({...researchToRow(item),created_by:user.id}).select("id").single();
  if(error) return {message:error.code==="23505"?"研究編號已使用，請換一個編號。":"儲存失敗："+error.message};
  const {error:cardError}=await db.from("ymos_takeaways").insert({...takeawayToRow(item.ymosTakeaway),source_article_id:data.id,status:"pending_review",created_by:user.id});
  revalidatePath("/admin/research");
  revalidatePath("/inbox");
  revalidatePath("/five-elements");
  revalidatePath("/research");
  revalidatePath("/ymos-takeaways");
  revalidatePath("/");
  if(cardError) return {saved:true,message:"研究已存為待審核，但取經卡建立失敗。請至文章管理檢查，勿重複送出。"};
  return {saved:true,message:"已存入 YMOS 研究庫與取經卡，狀態為待審核。"};
}
