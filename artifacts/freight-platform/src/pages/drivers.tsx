import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListDrivers, useDeleteDriver, getListDriversQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Users, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  on_duty:   { label: "On Duty",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  off_duty:  { label: "Off Duty",  cls: "bg-white/5 text-white/40 border-white/10"                },
  active:    { label: "Active",    cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"          },
  inactive:  { label: "Inactive",  cls: "bg-red-500/15 text-red-400 border-red-500/25"             },
  suspended: { label: "Suspended", cls: "bg-orange-500/15 text-orange-400 border-orange-500/25"    },
};

export default function Drivers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: drivers, isLoading } = useListDrivers();
  const deleteMutation = useDeleteDriver({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListDriversQueryKey() }) },
  });

  const list = (drivers as any)?.data || [];
  const filtered = list.filter((d: any) =>
    !search ||
    `${d.firstName} ${d.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    d.phone?.includes(search) ||
    d.licenseNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const today = new Date().toISOString().split("T")[0];
  const alerts = list.filter((d: any) =>
    (d.licenseExpiry && d.licenseExpiry < today) ||
    (d.medicalCardExpiry && d.medicalCardExpiry < today) ||
    d.drugTestStatus === "failed"
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Drivers</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {list.length} drivers registered
            {alerts.length > 0 && (
              <span className="ml-2 text-red-400 flex-inline items-center gap-1">
                · {alerts.length} compliance alert{alerts.length > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/drivers/new"><Plus className="h-3.5 w-3.5" /> Add Driver</Link>
        </Button>
      </div>

      {/* Compliance alerts */}
      {alerts.length > 0 && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/8 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <p className="text-xs font-semibold text-red-400">Compliance Alerts</p>
          </div>
          <div className="space-y-1.5">
            {alerts.map((d: any) => (
              <div key={d.id} className="flex items-center gap-2 text-[11px]">
                <span className="text-foreground font-medium">{d.firstName} {d.lastName}</span>
                <div className="flex items-center gap-1.5">
                  {d.licenseExpiry && d.licenseExpiry < today && <Badge className="bg-red-500/15 text-red-400 border-red-500/25 text-[9px]">CDL Expired</Badge>}
                  {d.medicalCardExpiry && d.medicalCardExpiry < today && <Badge className="bg-orange-500/15 text-orange-400 border-orange-500/25 text-[9px]">Medical Expired</Badge>}
                  {d.drugTestStatus === "failed" && <Badge className="bg-red-500/15 text-red-400 border-red-500/25 text-[9px]">Drug Test Failed</Badge>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
        <Input placeholder="Search drivers…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Driver cards */}
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-36 w-full bg-white/5 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-16 text-center">
          <Users className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-xs text-muted-foreground mb-3">No drivers found</p>
          <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs">
            <Link href="/drivers/new">Add First Driver</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d: any) => {
            const cfg = STATUS_CFG[d.status] || { label: d.status, cls: "bg-white/5 text-white/40 border-white/10" };
            const expired = (d.licenseExpiry && d.licenseExpiry < today) ||
              (d.medicalCardExpiry && d.medicalCardExpiry < today) ||
              d.drugTestStatus === "failed";
            return (
              <Link key={d.id} href={`/drivers/${d.id}`}>
                <div className={`group rounded-xl border p-4 hover:bg-white/3 transition-all cursor-pointer ${
                  expired ? "border-red-500/30 bg-red-500/5" : "border-border bg-card"
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-xs font-black text-blue-400 shrink-0">
                        {d.firstName?.[0]}{d.lastName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{d.firstName} {d.lastName}</p>
                        <p className="text-[11px] text-muted-foreground">{d.phone || "—"}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                      {expired && <AlertTriangle className="h-3.5 w-3.5 text-red-400" />}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">CDL</span>
                      <span className="text-foreground font-medium">Class {d.licenseClass} · {d.licenseState}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">License Exp</span>
                      <span className={`font-medium ${d.licenseExpiry && d.licenseExpiry < today ? "text-red-400" : "text-foreground"}`}>
                        {d.licenseExpiry || "—"}
                      </span>
                    </div>
                    {d.yearsOfExperience && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">Experience</span>
                        <span className="text-foreground font-medium">{d.yearsOfExperience} yrs</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {d.hazmatCertified && <Badge className="text-[9px] bg-orange-500/15 text-orange-400 border-orange-500/25">HazMat</Badge>}
                    {d.twicCard && <Badge className="text-[9px] bg-teal-500/15 text-teal-400 border-teal-500/25">TWIC</Badge>}
                    {d.tankerEndorsement && <Badge className="text-[9px] bg-blue-500/15 text-blue-400 border-blue-500/25">Tanker</Badge>}
                    {d.doublesTriples && <Badge className="text-[9px] bg-violet-500/15 text-violet-400 border-violet-500/25">Doubles</Badge>}
                    {d.passportValid && <Badge className="text-[9px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25">Passport</Badge>}
                  </div>

                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <ShieldCheck className="h-3 w-3" />
                      {d.drugTestStatus === "passed" ? <span className="text-emerald-400">Drug Test OK</span>
                        : d.drugTestStatus === "failed" ? <span className="text-red-400">Drug Test FAIL</span>
                        : <span>No drug test</span>}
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
        <p className="text-[11px] text-muted-foreground text-center">{filtered.length} of {list.length} drivers shown</p>
      )}
    </div>
  );
}
