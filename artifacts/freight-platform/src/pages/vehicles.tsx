import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListVehicles, useDeleteVehicle, getListVehiclesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Truck, ArrowRight, AlertTriangle, ShieldCheck, Fuel } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  active:         { label: "Active",          cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  in_transit:     { label: "In Transit",      cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"         },
  maintenance:    { label: "Maintenance",     cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"      },
  inactive:       { label: "Inactive",        cls: "bg-white/5 text-white/40 border-white/10"                },
  out_of_service: { label: "Out of Service",  cls: "bg-red-500/15 text-red-400 border-red-500/25"            },
};

export default function Vehicles() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: vehicles, isLoading } = useListVehicles();
  const deleteMutation = useDeleteVehicle({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListVehiclesQueryKey() }) },
  });

  const list = (vehicles as any)?.data || [];
  const filtered = list.filter((v: any) =>
    !search ||
    `${v.make} ${v.model}`.toLowerCase().includes(search.toLowerCase()) ||
    v.vin?.toLowerCase().includes(search.toLowerCase()) ||
    v.licensePlate?.toLowerCase().includes(search.toLowerCase())
  );

  const today = new Date().toISOString().split("T")[0];
  const expiredCount = list.filter((v: any) =>
    (v.insuranceExpiry && v.insuranceExpiry < today) ||
    (v.annualInspectionDue && v.annualInspectionDue < today)
  ).length;

  const activeCount = list.filter((v: any) => v.status === "active").length;
  const inTransitCount = list.filter((v: any) => v.status === "in_transit").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Fleet Vehicles</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {list.length} vehicles · {activeCount} active · {inTransitCount} in transit
            {expiredCount > 0 && <span className="text-red-400 ml-2">· {expiredCount} compliance alert{expiredCount > 1 ? "s" : ""}</span>}
          </p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/vehicles/new"><Plus className="h-3.5 w-3.5" /> Add Vehicle</Link>
        </Button>
      </div>

      {/* Fleet summary strip */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {[
          { label: "Total",           value: list.length,                                                    col: "text-foreground"   },
          { label: "Active",          value: activeCount,                                                    col: "text-emerald-400"  },
          { label: "In Transit",      value: inTransitCount,                                                 col: "text-blue-400"     },
          { label: "Maintenance",     value: list.filter((v: any) => v.status === "maintenance").length,     col: "text-amber-400"    },
          { label: "Out of Service",  value: list.filter((v: any) => v.status === "out_of_service").length,  col: "text-red-400"      },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
            <p className={`text-lg font-black mt-0.5 ${s.col}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
        <Input placeholder="Search vehicles…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-40 w-full bg-white/5 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-16 text-center">
          <Truck className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-xs text-muted-foreground mb-3">No vehicles found</p>
          <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs">
            <Link href="/vehicles/new">Add First Vehicle</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v: any) => {
            const cfg = STATUS_CFG[v.status] || { label: v.status, cls: "bg-white/5 text-white/40 border-white/10" };
            const expired = (v.insuranceExpiry && v.insuranceExpiry < today) || (v.annualInspectionDue && v.annualInspectionDue < today);
            return (
              <Link key={v.id} href={`/vehicles/${v.id}`}>
                <div className={`group rounded-xl border p-4 hover:bg-white/3 transition-all cursor-pointer ${
                  expired ? "border-red-500/30 bg-red-500/5" : "border-border bg-card"
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 shrink-0">
                        <Truck className="h-5 w-5 text-orange-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{v.year} {v.make} {v.model}</p>
                        <p className="text-[11px] text-muted-foreground">{v.truckType || "Truck"}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                      {expired && <AlertTriangle className="h-3.5 w-3.5 text-red-400" />}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">License Plate</span>
                      <span className="font-mono font-semibold text-foreground">{v.licensePlate || "—"}</span>
                    </div>
                    {v.currentMileage && (
                      <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">Mileage</span>
                        <span className="font-semibold text-foreground">{Number(v.currentMileage).toLocaleString()} mi</span>
                      </div>
                    )}
                    {v.usdotNumber && (
                      <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">USDOT</span>
                        <span className="font-mono text-foreground/70">{v.usdotNumber}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Insurance Exp</span>
                      <span className={`font-semibold ${v.insuranceExpiry && v.insuranceExpiry < today ? "text-red-400" : "text-foreground/70"}`}>
                        {v.insuranceExpiry || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Inspection Due</span>
                      <span className={`font-semibold ${v.annualInspectionDue && v.annualInspectionDue < today ? "text-red-400" : "text-foreground/70"}`}>
                        {v.annualInspectionDue || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      {expired
                        ? <><AlertTriangle className="h-3 w-3 text-red-400" /><span className="text-red-400">Needs attention</span></>
                        : <><ShieldCheck className="h-3 w-3 text-emerald-400" /><span className="text-emerald-400">Compliant</span></>
                      }
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
      {filtered.length > 0 && (
        <p className="text-[11px] text-muted-foreground text-center">{filtered.length} of {list.length} vehicles shown</p>
      )}
    </div>
  );
}
