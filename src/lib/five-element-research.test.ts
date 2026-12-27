import { describe, expect, it } from "vitest";
import { elements, fiveElementInput, makeFiveElementResearch } from "./five-element-research";

const input={title:"案例",entryNumber:12,date:"2026-12-27",fact:"已核實事實",question:"核心問題",
  notes:{木:"發展",火:"",土:"",金:"界線",水:""},primary:"木" as const,secondary:"金" as const,
  conclusion:"待驗證",source:"https://example.org/report"};
describe("五行研究",()=>{
  it("依固定順序產生待審核研究與取經",()=>{
    expect(elements).toEqual(["木","火","土","金","水"]);
    const parsed=fiveElementInput.parse(input);
    const article=makeFiveElementResearch(parsed,"five-elements-test");
    expect(article.status).toBe("pending_review");
    expect(article.ymosTakeaway.primaryElement).toBe("木");
    expect(article.ymosTakeaway.secondaryElement).toBe("金");
    expect(article.content.fiveElementNotes).toEqual(input.notes);
    expect(article.sources).toHaveLength(1);
  });
  it("拒絕重複主次五行與非網頁來源",()=>{
    expect(fiveElementInput.safeParse({...input,secondary:"木"}).success).toBe(false);
    expect(fiveElementInput.safeParse({...input,source:"javascript:alert(1)"}).success).toBe(false);
  });
});
