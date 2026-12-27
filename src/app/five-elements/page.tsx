import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { FiveElementWorkbench } from "./workbench";

export const metadata={title:"五行腦工作台"};
export default async function FiveElementsPage(){
  const {db}=await requireAdmin();
  const [number,recent]=await Promise.all([
    db.from("research_articles").select("entry_number").eq("library","business-leadership").order("entry_number",{ascending:false}).limit(1).maybeSingle(),
    db.from("ymos_takeaways").select("id,takeaway_sentence,primary_element,secondary_element,research_articles!inner(title,slug,library)").order("updated_at",{ascending:false}).limit(8)
  ]);
  const date=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  return <div className="mx-auto max-w-7xl px-5 py-10">
    <p className="eyebrow">YMOS FIVE ELEMENTS</p><h1 className="mt-2 text-4xl">五行腦工作台</h1>
    <p className="sans my-5 text-sm">依木、火、土、金、水的順序記錄觀察，連回 YMOS 研究與取經。</p>
    <FiveElementWorkbench nextNumber={(number.data?.entry_number??0)+1} date={date}/>
    <section className="mt-8"><h2 className="text-2xl">最近的取經紀錄</h2>
      {recent.error&&<p role="alert">讀取失敗，請稍後重試。</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">{recent.data?.map(x=>{
        const a=x.research_articles as unknown as {title:string;slug:string;library:string};
        return <Link key={x.id} href={`/research/${a.library}/${a.slug}`} className="card p-5"><h3 className="text-xl">{a.title}</h3><p className="mt-2">{x.takeaway_sentence}</p><p className="sans mt-2 text-xs">主五行 {x.primary_element??"未指定"} · 次五行 {x.secondary_element??"未指定"}</p></Link>;
      })}</div>
      {!recent.error&&!recent.data?.length&&<p className="sans mt-3 text-sm">尚無取經紀錄。</p>}
    </section>
  </div>;
}
