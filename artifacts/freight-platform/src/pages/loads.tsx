import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListLoads, useUpdateLoad, getListLoadsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, MapPin, Package, ArrowRight, TrendingUp, DollarSign } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"    },
  assigned:   { label: "Assigned",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"      },
  in_transit: { label: "In Transit", cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  delivered:  { label: "Delivered",  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  cancelled:  { label: "Cancelled",  cls: "bg-white/5 text-white/30 border-white/10"              },
};

export default function Loads() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: loads, isLoading } = useListLoads({ status: statusFilter !== "all" ? statusFilter : undefined });
  const updateMutation = useUpdateLoad({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListLoadsQueryKey() }) },
  });

  const allLoads = (loads as any)?.data || [];
  const filtered = allLoads.filter((l: any) =>
    !search ||
    l.loadNumber?.toLowerCase().includes(search.toLowerCase()) ||
    l.originCity?.toLowerCase().includes(search.toLowerCase()) ||
    l.destinationCity?.toLowerCase().includes(search.toLowerCase()) ||
    l.commodity?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = allLoads.reduce((s: number, l: any) => s + (Number(l.rate) || 0), 0);
  const activeCount  = allLoads.filter((l: any) => l.status === "in_transit").length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Loads</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {(loads as any)?.total ?? 0} total loads
            {totalRevenue > 0 && <> · <span className="text-emerald-400">${totalRevenue.toLocaleString()} revenue</span></>}
            {activeCount > 0 && <> · <span className="text-violet-400">{activeCount} in transit</span></>}
          </p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/loads/new"><Plus className="h-3.5 w-3.5" /> New Load</Link>
        </Button>
      </div>

      {/* Summary strip */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {[
          { label: "Total",      value: allLoads.length, col: "text-foreground" },
          { label: "Pending",    value: allLoads.filter((l: any) => l.status === "pending").length,    col: "text-amber-400"   },
          { label: "Assigned",   value: allLoads.filter((l: any) => l.status === "assigned").length,   col: "text-blue-400"    },
          { label: "In Transit", value: allLoads.filter((l: any) => l.status === "in_transit").length, col: "text-violet-400"  },
          { label: "Delivered",  value: allLoads.filter((l: any) => l.status === "delivered").length,  col: "text-emerald-400" },
        ].map(s => (
          <button key={s.label} onClick={() => setStatusFilter(s.label === "Total" ? "all" : s.label.toLowerCase().replace(" ", "_"))}
            className="rounded-xl border border-border bg-card px-4 py-3 text-left hover:border-white/15 transition-colors">
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
            <p className={`text-lg font-black mt-0.5 ${s.col}`}>{s.value}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search loads…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 text-xs w-36"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            {["all","pending","assigned","in_transit","delivered","cancelled"].map(s => (
              <SelectItem key={s} value={s} className="text-xs capitalize">{s === "all" ? "All Status" : s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Load #","Route","Commodity","Weight","Rate","Pickup","Status",""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3,4,5].map(i => (
                  <tr key={i}><td colSpan={8} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <Package className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No loads found</p>
                    <Button asChild size="sm" className="mt-3 bg-blue-500 hover:bg-blue-600 text-white text-xs">
                      <Link href="/loads/new">Create Load</Link>
                    </Button>
                  </td>
                </tr>
              ) : (
                filtered.map((l: any) => {
                  const cfg = STATUS_CFG[l.status] || STATUS_CFG.cancelled;
                  return (
                    <tr key={l.id} className="border-b border-border/50 hover:bg-white/3 transition-colors group">
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono font-bold text-blue-400">{l.loadNumber}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-xs text-foreground/80 whitespace-nowrap">
                          <MapPin className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                          {l.originCity}, {l.originState}
                          <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                          {l.destinationCity}, {l.destinationState}
                        </div>
                        {l.miles && <p className="text-[10px] text-muted-foreground/50 mt-0.5">{Number(l.miles).toLocaleString()} mi</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground/70">{l.commodity || "—"}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground/70">{l.weight ? `${Number(l.weight).toLocaleString()} lbs` : "—"}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold text-emerald-400">{l.rate ? `$${Number(l.rate).toLocaleString()}` : "—"}</span>
                        {l.ratePerMile && <p className="text-[10px] text-muted-foreground/50">${Number(l.ratePerMile).toFixed(2)}/mi</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground/60 whitespace-nowrap">
                          {l.pickupDate ? new Date(l.pickupDate).toLocaleDateString() : "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {l.status === "pending" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                              onClick={() => updateMutation.mutate({ id: l.id, data: { status: "assigned" } })}>
                              Assign
                            </Button>
                          )}
                          {l.status === "assigned" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
                              onClick={() => updateMutation.mutate({ id: l.id, data: { status: "in_transit" } })}>
                              Dispatch
                            </Button>
                          )}
                          {l.status === "in_transit" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() => updateMutation.mutate({ id: l.id, data: { status: "delivered" } })}>
                              Delivered
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">{filtered.length} loads shown</p>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-muted-foreground">
                <TrendingUp className="h-3 w-3" /> {activeCount} active
              </span>
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <DollarSign className="h-3 w-3" /> ${totalRevenue.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
