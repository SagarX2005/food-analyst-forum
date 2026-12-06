"use client";

import * as React from "react";
import { Search, Building2, CheckCircle } from "lucide-react";
import { Input } from "@components/ui/input";
import { Button } from "@components/ui/button";
import { searchOrganizationsAction } from "../../actions";

interface OrganizationSelectorProps {
  onSelect: (orgId: string | null) => void;
}

export function OrganizationSelector({ onSelect }: OrganizationSelectorProps) {
  const [query, setQuery] = React.useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [results, setResults] = React.useState<any[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedOrg, setSelectedOrg] = React.useState<any | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        const res = await searchOrganizationsAction(query);
        if (res.success && res.data) {
          setResults(res.data);
        }
        setIsSearching(false);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSelect = (org: any) => {
    setSelectedOrg(org);
    onSelect(org.id);
  };

  const clearSelection = () => {
    setSelectedOrg(null);
    onSelect(null);
  };

  if (selectedOrg) {
    return (
      <div className="rounded-lg border border-[#4a9d23]/30 bg-[#4a9d23]/5 p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-[#4a9d23]" />
            <div>
              <p className="font-semibold text-slate-900">{selectedOrg.name}</p>
              <p className="text-sm text-slate-500">
                {selectedOrg.city}, {selectedOrg.state}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={clearSelection} className="text-xs">
            Change
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search existing organizations..."
          className="pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {isSearching && <span className="absolute right-3 top-3 text-xs text-slate-400">Searching...</span>}
      </div>

      {results.length > 0 && (
        <div className="rounded-md border border-slate-200 bg-white overflow-hidden max-h-60 overflow-y-auto">
          {results.map((org) => (
            <div
              key={org.id}
              className="flex items-center justify-between p-3 hover:bg-slate-50 border-b last:border-0"
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="font-medium text-sm text-slate-900">{org.name}</p>
                  <p className="text-xs text-slate-500">
                    {org.city}, {org.state}
                  </p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => handleSelect(org)}>
                Select
              </Button>
            </div>
          ))}
        </div>
      )}

      {query.length >= 2 && !isSearching && results.length === 0 && (
        <div className="p-4 text-center text-sm text-slate-500 bg-slate-50 rounded-md">
          No organizations found matching &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
