import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveFiveElementResearch } from "./actions";

const mocks = vi.hoisted(() => ({
  article: vi.fn(),
  takeaway: vi.fn(),
  revalidate: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
vi.mock("@/lib/auth", () => ({
  requireAdmin: async () => ({
    user: { id: "owner-id" },
    db: {
      from: (table: string) => table === "research_articles"
        ? { insert: (row: unknown) => ({ select: () => ({ single: () => mocks.article(row) }) }) }
        : { insert: mocks.takeaway },
    },
  }),
}));

function form() {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    title: "測試研究", entryNumber: "12", date: "2026-12-27", fact: "事實",
    question: "問題", primary: "木", secondary: "金", conclusion: "判讀", source: "",
  })) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.article.mockResolvedValue({ data: { id: "article-id" }, error: null });
  mocks.takeaway.mockResolvedValue({ error: null });
});

describe("五行研究儲存", () => {
  it("以登入者身分新增待審核研究與關聯取經卡", async () => {
    const result = await saveFiveElementResearch({ message: "" }, form());
    expect(result.saved).toBe(true);
    expect(mocks.article).toHaveBeenCalledWith(expect.objectContaining({
      created_by: "owner-id", status: "pending_review", library: "business-leadership",
    }));
    expect(mocks.takeaway).toHaveBeenCalledWith(expect.objectContaining({
      created_by: "owner-id", source_article_id: "article-id", status: "pending_review",
      primary_element: "木", secondary_element: "金",
    }));
  });

  it("編號衝突時不建立取經卡", async () => {
    mocks.article.mockResolvedValue({ data: null, error: { code: "23505" } });
    const result = await saveFiveElementResearch({ message: "" }, form());
    expect(result.saved).toBeUndefined();
    expect(result.message).toContain("研究編號已使用");
    expect(mocks.takeaway).not.toHaveBeenCalled();
  });

  it("取經卡失敗時告知研究已儲存，避免重複送出", async () => {
    mocks.takeaway.mockResolvedValue({ error: { message: "unavailable" } });
    const result = await saveFiveElementResearch({ message: "" }, form());
    expect(result.saved).toBe(true);
    expect(result.message).toContain("勿重複送出");
  });
});
