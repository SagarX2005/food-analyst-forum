import { createClient } from "@lib/supabase/client";
import type { Database, NewsStatus } from "@app-types/database.types";

export type NewsRow = Database["public"]["Tables"]["news"]["Row"];
export type NewsInsert = Database["public"]["Tables"]["news"]["Insert"];
export type NewsUpdate = Database["public"]["Tables"]["news"]["Update"];

export interface NewsAuthor {
  id: string;
  full_name: string | null;
  headline: string | null;
  avatar_url: string | null;
}

export interface FullNewsArticle extends NewsRow {
  author?: NewsAuthor | null;
}

export type NewsTopicTag =
  | "FSSAI Regulations"
  | "NABL 17025"
  | "Export & MRLs"
  | "Food Safety"
  | "Industry Update";

export const NEWS_TOPIC_TAGS: readonly NewsTopicTag[] = [
  "FSSAI Regulations",
  "NABL 17025",
  "Export & MRLs",
  "Food Safety",
  "Industry Update",
] as const;

export interface CreateNewsInput {
  author_id: string;
  title: string;
  summary?: string | null;
  content: string;
  image_url?: string | null;
  status?: NewsStatus;
}

export interface UpdateNewsInput {
  title?: string;
  summary?: string | null;
  content?: string;
  image_url?: string | null;
  status?: NewsStatus;
}

export class NewsService {
  /**
   * Generate a URL-safe unique slug from an article title
   */
  public static generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .slice(0, 80);
    return `${base || "regulatory-update"}-${Date.now().toString(36)}`;
  }

  /**
   * Estimate reading time in minutes
   */
  public static calculateReadingTime(text: string): number {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  /**
   * Derive a regulatory topic badge from article text (no extra DB column required)
   */
  public static inferTopicTag(article: {
    title: string;
    summary?: string | null;
    content: string;
  }): NewsTopicTag {
    const haystack = `${article.title} ${article.summary ?? ""} ${article.content}`.toLowerCase();

    if (/\b(nabl|17025|accreditation|uncertainty|calibration|proficiency)\b/.test(haystack)) {
      return "NABL 17025";
    }
    if (/\b(mrl|pesticide|residue|export|ethylene oxide|spices|eic|apeda)\b/.test(haystack)) {
      return "Export & MRLs";
    }
    if (/\b(fssai|fortified|gazette|notification|regulation|labeling|labelling|fssr)\b/.test(haystack)) {
      return "FSSAI Regulations";
    }
    if (/\b(microbiology|aflatoxin|heavy metal|adulteration|recall|contaminant|pathogen|haccp)\b/.test(haystack)) {
      return "Food Safety";
    }
    return "Industry Update";
  }

  /**
   * Fetch published regulatory news articles for public & member views
   */
  public static async getPublishedNews(options?: {
    search?: string;
    tag?: NewsTopicTag | "All";
    limit?: number;
  }): Promise<FullNewsArticle[]> {
    const supabase = createClient();

    let query = supabase
      .from("news")
      .select(
        `
        *,
        author:profiles!news_author_id_fkey (
          id,
          full_name,
          headline,
          avatar_url
        )
      `,
      )
      .eq("status", "published")
      .is("deleted_at", null)
      .order("published_at", { ascending: false });

    if (options?.search && options.search.trim()) {
      const term = options.search.trim().replace(/,/g, " ");
      query = query.or(`title.ilike.%${term}%,summary.ilike.%${term}%,content.ilike.%${term}%`);
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error || !data) {
      if (error) console.error("[NewsService.getPublishedNews]", error.message);
      return [];
    }

    const articles = data as unknown as FullNewsArticle[];

    if (options?.tag && options.tag !== "All") {
      return articles.filter((item) => NewsService.inferTopicTag(item) === options.tag);
    }

    return articles;
  }

  /**
   * Fetch a single news article by its slug
   */
  public static async getNewsBySlug(slug: string): Promise<FullNewsArticle | null> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("news")
      .select(
        `
        *,
        author:profiles!news_author_id_fkey (
          id,
          full_name,
          headline,
          avatar_url
        )
      `,
      )
      .eq("slug", slug)
      .is("deleted_at", null)
      .single();

    if (error || !data) {
      return null;
    }

    return data as unknown as FullNewsArticle;
  }

  /**
   * Increment view count safely (best-effort)
   */
  public static async incrementViews(articleId: string): Promise<void> {
    const supabase = createClient();
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).rpc("increment_views", {
        p_table_name: "news",
        p_record_id: articleId,
      });
    } catch {
      // Non-critical telemetry; ignore if RPC signature differs
    }
  }

  /**
   * Admin: list all non-deleted news articles across all statuses
   */
  public static async getAllNewsAdmin(options?: {
    status?: NewsStatus | "all";
    search?: string;
  }): Promise<FullNewsArticle[]> {
    const supabase = createClient();

    let query = supabase
      .from("news")
      .select(
        `
        *,
        author:profiles!news_author_id_fkey (
          id,
          full_name,
          headline,
          avatar_url
        )
      `,
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (options?.status && options.status !== "all") {
      query = query.eq("status", options.status);
    }

    if (options?.search && options.search.trim()) {
      const term = options.search.trim().replace(/,/g, " ");
      query = query.or(`title.ilike.%${term}%,summary.ilike.%${term}%`);
    }

    const { data, error } = await query;

    if (error || !data) {
      if (error) console.error("[NewsService.getAllNewsAdmin]", error.message);
      return [];
    }

    return data as unknown as FullNewsArticle[];
  }

  /**
   * Admin: create a new regulatory news article
   */
  public static async createArticle(input: CreateNewsInput): Promise<NewsRow> {
    const supabase = createClient();
    const slug = NewsService.generateSlug(input.title);
    const status: NewsStatus = input.status ?? "published";

    const payload: NewsInsert = {
      author_id: input.author_id,
      title: input.title.trim(),
      slug,
      summary: input.summary?.trim() || null,
      content: input.content.trim(),
      image_url: input.image_url?.trim() || null,
      status,
      published_at: new Date().toISOString(),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from("news") as any).insert(payload).select("*").single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to publish regulatory news article.");
    }

    return data as NewsRow;
  }

  /**
   * Admin: update an existing article
   */
  public static async updateArticle(id: string, updates: UpdateNewsInput): Promise<NewsRow> {
    const supabase = createClient();

    const payload: NewsUpdate = {
      updated_at: new Date().toISOString(),
    };

    if (updates.title !== undefined) payload.title = updates.title.trim();
    if (updates.summary !== undefined) payload.summary = updates.summary?.trim() || null;
    if (updates.content !== undefined) payload.content = updates.content.trim();
    if (updates.image_url !== undefined) payload.image_url = updates.image_url?.trim() || null;
    if (updates.status !== undefined) {
      payload.status = updates.status;
      if (updates.status === "published") {
        payload.published_at = new Date().toISOString();
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from("news") as any)
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to update article.");
    }

    return data as NewsRow;
  }

  /**
   * Admin: soft-delete an article
   */
  public static async deleteArticle(id: string): Promise<void> {
    const supabase = createClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from("news") as any)
      .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      throw new Error(error.message || "Failed to delete article.");
    }
  }
}
