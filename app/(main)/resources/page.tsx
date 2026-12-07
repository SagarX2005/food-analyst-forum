"use client";

import * as React from "react";
import Link from "next/link";
import { Upload, Search, BookOpen, Sparkles } from "lucide-react";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import {
  ResourceService,
  type FullResource,
  type ResourceCategoryRow,
  type GetResourcesOptions,
} from "@services/resourceService";
import { ResourceCard } from "@components/resources/resource-card";
import { CollectionCard } from "@components/resources/collection-card";
import { ResourceFilters } from "@components/resources/resource-filters";
import { useAuth } from "@hooks/use-auth";

export default function ResourceLibraryPage() {
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [categories, setCategories] = React.useState<ResourceCategoryRow[]>([]);
  const [activeCategorySlug, setActiveCategorySlug] = React.useState("all");
  const [activeSort, setActiveSort] = React.useState("latest");
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");

  const [resources, setResources] = React.useState<FullResource[]>([]);
  const [loading, setLoading] = React.useState(true);

  const collections = ResourceService.getCollections();

  React.useEffect(() => {
    async function initCategories() {
      const cats = await ResourceService.getCategories();
      setCategories(cats);
    }
    void initCategories();
  }, []);

  const loadResources = React.useCallback(async () => {
    setLoading(true);
    const data = await ResourceService.getResources({
      categorySlug: activeCategorySlug,
      search: searchTerm,
      sortBy: activeSort as GetResourcesOptions["sortBy"],
    });
    setResources(data);
    setLoading(false);
  }, [activeCategorySlug, searchTerm, activeSort]);

  React.useEffect(() => {
    void loadResources();
  }, [loadResources]);

  return (
    <div className="space-y-8 py-4">
      {/* HEADER CTA BANNER */}
      <div className="border-border/60 flex flex-col items-start justify-between gap-6 border-b pb-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-[#4a9d23]" />
            <h1 className="dark:text-foreground text-3xl font-extrabold text-[#0a2a4a]">
              Enterprise Laboratory Resource Library
            </h1>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Central repository for accredited laboratory SOPs, FSSAI regulatory compliance manuals,
            and LC-MS method protocols.
          </p>
        </div>

        {isAuthenticated && (
          <Link href="/resources/upload">
            <Button variant="green" size="lg" className="shrink-0 gap-2 shadow-md">
              <Upload className="h-5 w-5" /> Upload Document
            </Button>
          </Link>
        )}
      </div>

      {/* CURATED KNOWLEDGE COLLECTIONS — Members only */}
      {isAuthenticated && (
        <div className="space-y-3">
          <h3 className="dark:text-foreground flex items-center gap-1.5 text-sm font-extrabold tracking-wider text-[#0a2a4a] uppercase">
            <Sparkles className="h-4 w-4 text-[#4a9d23]" /> Curated Knowledge Kits &amp; Collections
          </h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {collections.map((col) => (
              <CollectionCard
                key={col.id}
                collection={col}
                onSelect={() => setActiveCategorySlug("all")}
              />
            ))}
          </div>
        </div>
      )}

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="text-muted-foreground absolute top-3.5 left-3.5 h-4 w-4" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search SOP documents, FSSAI regulations, measurement uncertainty spreadsheets..."
          className="h-11 pl-10"
        />
      </div>

      {/* CATEGORY & SORT FILTERS */}
      <ResourceFilters
        categories={categories}
        activeCategorySlug={activeCategorySlug}
        onSelectCategory={(cat) => setActiveCategorySlug(cat)}
        activeSort={activeSort}
        onSelectSort={(sort) => setActiveSort(sort)}
        viewMode={viewMode}
        onToggleViewMode={(mode) => setViewMode(mode)}
      />

      {/* RESOURCES FEED GRID/LIST */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-muted-foreground py-16 text-center text-sm">
            Loading knowledge repository...
          </div>
        ) : resources.length === 0 ? (
          <div className="border-border space-y-3 rounded-3xl border-2 border-dashed p-8 py-16 text-center">
            <p className="dark:text-foreground text-base font-bold text-[#0a2a4a]">
              No knowledge resources found matching your search.
            </p>
            <p className="text-muted-foreground text-xs">
              {isAuthenticated
                ? "Be the first to upload an accredited laboratory SOP or validation protocol to the repository!"
                : "Public SOPs and regulatory templates will appear here as they are published."}
            </p>
            {isAuthenticated && (
              <Link href="/resources/upload" className="inline-block pt-2">
                <Button variant="green" size="default" className="gap-2">
                  <Upload className="h-4 w-4" /> Upload Resource Document
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {resources.map((res) => (
              <ResourceCard key={res.id} resource={res} viewMode={viewMode} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
