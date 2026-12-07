import { describe, it, expect } from "vitest";
import { NewsService } from "../newsService";

describe("NewsService helpers", () => {
  it("generates a URL-safe slug from article title", () => {
    const slug = NewsService.generateSlug("FSSAI Issues New MRL Guidelines (2026)!");
    expect(slug).toMatch(/^fssai-issues-new-mrl-guidelines-2026-[a-z0-9]+$/);
  });

  it("calculates reading time with a 1-minute floor", () => {
    expect(NewsService.calculateReadingTime("Short notice")).toBe(1);
    const longText = Array.from({ length: 450 }, () => "word").join(" ");
    expect(NewsService.calculateReadingTime(longText)).toBe(3);
  });

  it("infers regulatory topic tags accurately", () => {
    expect(
      NewsService.inferTopicTag({
        title: "NABL revises ISO 17025 checklist",
        content: "Accreditation and measurement uncertainty updates.",
      }),
    ).toBe("NABL 17025");

    expect(
      NewsService.inferTopicTag({
        title: "Strict MRL enforcement for exported spices",
        content: "Revised ethylene oxide and pesticide residue limits.",
      }),
    ).toBe("Export & MRLs");

    expect(
      NewsService.inferTopicTag({
        title: "FSSAI issues new guidelines for fortified foods",
        content: "Mandatory labeling norms.",
      }),
    ).toBe("FSSAI Regulations");

    expect(
      NewsService.inferTopicTag({
        title: "Aflatoxin screening update",
        content: "Pathogen and contaminant detection.",
      }),
    ).toBe("Food Safety");

    expect(
      NewsService.inferTopicTag({
        title: "Annual Laboratory Conference Announced",
        content: "Join speakers from across India.",
      }),
    ).toBe("Industry Update");
  });
});
