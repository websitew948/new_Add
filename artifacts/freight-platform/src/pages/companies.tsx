import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListCompanies, useDeleteCompany, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Building2 } from "lucide-react";

export default function Companies() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: companies, isLoading } = useListCompanies();
  const deleteMutation = useDeleteCompany({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListCompaniesQueryKey() }) },
  });

  const list = (companies as any)?.data || [];
  const filtered = list.filter((c: any) =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.dotNumber?.toLowerCase().includes(search.toLowerCase()) ||
    c.mcNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Companies</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{list.length} companies registered</p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/companies/new"><Plus className="h-3.5 w-3.5" /> Add Company</Link>
        </Button>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
        <Input placeholder="Search companies…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="space-y-2 p-4">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-8 w-8 text-white/10 mb-2" />
            <p className="text-xs text-muted-foreground">No companies found</p>
            <Button asChild size="sm" className="mt-3 bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20">
              <Link href="/companies/new">Add your first company</Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Company","DOT #","MC #","City","Phone","Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c: any) => (
                  <tr key={c.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10">
                          <Building2 className="h-3.5 w-3.5 text-blue-400" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-foreground/80">{c.name}</div>
                          <div className="text-[11px] text-muted-foreground">{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-mono text-muted-foreground">{c.dotNumber || "—"}</td>
                    <td className="px-4 py-2.5 text-xs font-mono text-muted-foreground">{c.mcNumber || "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{c.city ? `${c.city}, ${c.state}` : "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{c.phone || "—"}</td>
                    <td className="px-4 py-2.5">
                      <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px] text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
                        onClick={() => { if (confirm("Delete this company?")) deleteMutation.mutate({ id: c.id }); }}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
