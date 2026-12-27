"use client";
import { useActionState, useState } from "react";
import { elements } from "@/lib/five-element-research";
import { saveFiveElementResearch } from "./actions";

const prompts = { 木:"發展、方向與生長",火:"活躍、交流與表達",土:"承接、轉化與支持",金:"收束、規則與界線",水:"儲備、調節與恢復" };
const brain = "https://yu-super-brain-owner-uat.ybs-magic.chatgpt.site";
export function FiveElementWorkbench({ nextNumber, date }:{nextNumber:number;date:string}) {
  const [state,action,pending]=useActionState(saveFiveElementResearch,{message:""});
  const [fields,setFields]=useState<Record<string,string>>({entryNumber:String(nextNumber),date,primary:"木"});
  const field=(name:string)=>({name,value:fields[name]??"",onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>setFields(old=>({...old,[name]:e.target.value}))});
  return <>
    <section className="card p-6">
      <p className="eyebrow">YU SUPER BRAIN</p>
      <h2 className="mt-2 text-2xl">五行腦工具</h2>
      <p className="sans mt-3 text-sm">原站保留 Owner 私有授權。開啟後使用原站登入與排盤功能。</p>
      <div className="sans mt-4 flex flex-wrap gap-3 text-sm">
        {[["/inquiry","正式五行盤"],["/super-brain/lab","教育養厚研究室"],["/super-brain/lab?view=governance","Owner 治理中心"]].map(([path,label])=>
          <a key={path} className="border px-4 py-2" href={brain+path} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
      </div>
    </section>
    <section className="card mt-6 p-6">
      <p className="eyebrow">RESEARCH RECORD</p><h2 className="mt-2 text-2xl">五行研究判讀</h2>
      <p className="sans mt-3 text-sm">將自己的觀察存入商業與領導研究庫，並建立 YMOS 取經卡。儲存後為待審核。</p>
      <form action={action} className="sans mt-5 space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label>研究編號<input {...field("entryNumber")} className="field" type="number" min="1" required /></label>
          <label>研究日期<input {...field("date")} className="field" type="date" required /></label>
        </div>
        <label className="block">研究標題<input {...field("title")} className="field" maxLength={180} required /></label>
        <label className="block">已知事實<textarea {...field("fact")} className="field" rows={3} maxLength={12000} required /></label>
        <label className="block">核心問題<textarea {...field("question")} className="field" rows={2} maxLength={4000} required /></label>
        <div className="grid gap-3 md:grid-cols-5">
          {elements.map(e=><label key={e}>{e}<small className="block text-[#596258]">{prompts[e]}</small><textarea {...field(e)} className="field" rows={5} maxLength={12000}/></label>)}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>主五行<select {...field("primary")} className="field">{elements.map(e=><option key={e}>{e}</option>)}</select></label>
          <label>次五行<select {...field("secondary")} className="field"><option value="">未指定</option>{elements.map(e=><option key={e}>{e}</option>)}</select></label>
        </div>
        <label className="block">判讀、反例與限制<textarea {...field("conclusion")} className="field" rows={4} maxLength={12000} required /></label>
        <label className="block">來源網址（選填）<input {...field("source")} className="field" type="url" placeholder="https://" /></label>
        <button disabled={pending||state.saved} className="bg-[#34423a] px-5 py-3 text-white disabled:opacity-60">{pending?"儲存中":"存為待審核"}</button>
        {state.message&&<p role="status">{state.message}</p>}
        {state.saved&&<button type="button" className="border px-4 py-2" onClick={()=>window.location.reload()}>開始下一筆</button>}
      </form>
    </section>
  </>;
}
