import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListTrailers, useDeleteTrailer, getListTrailersQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Container } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  available:   { label: "Available",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  in_use:      { label: "In Use",      cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"          },
  maintenance: { label: "Maintenance", cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"       },
  inactive:    { label: "Inactive",    cls: "bg-white/5 text-white/40 border-white/10"                  },
};

export default function Trailers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: trailers, isLoading } = useListTrailers();
  const deleteMutation = useDeleteTrailer({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListTrailersQueryKey() }) },
  });

  const list = (trailers as any)?.data || [];
  const filtered = list.filter((t: any) =>
    !search ||
    t.trailerNumber?.toLowerCase().includes(search.toLowerCase()) ||
    t.trailerType?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Trailers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{list.length} trailers in inventory</p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/trailers/new"><Plus className="h-3.5 w-3.5" /> Add Trailer</Link>
        </Button>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
        <Input placeholder="Search trailers…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="space-y-2 p-4">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full bg-white/5" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Container className="h-8 w-8 text-white/10 mb-2" />
            <p className="text-xs text-muted-foreground">No trailers found</p>
            <Button asChild size="sm" className="mt-3 bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20">
              <Link href="/trailers/new">Add your first trailer</Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Trailer #","Type","Length","Capacity","Plate","Status","Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t: any) => {
                  const cfg = STATUS_CFG[t.status] || { label: t.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  return (
                    <tr key={t.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Container className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                          <span className="text-xs font-semibold text-foreground/80">{t.trailerNumber}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{t.trailerType || "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{t.length ? `${t.length} ft` : "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{t.capacity ? `${Number(t.capacity).toLocaleString()} lbs` : "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{t.licensePlate || "—"}</td>
                      <td className="px-4 py-2.5">
                        <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px] text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
                          onClick={() => { if (confirm("Delete this trailer?")) deleteMutation.mutate({ id: t.id }); }}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
