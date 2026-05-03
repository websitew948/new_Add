import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Clock, Truck, CheckCircle2, Plus, Activity, ShieldCheck } from "lucide-react";
import { useListDrivers } from "@workspace/api-client-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });

function fetchHos(params?: Record<string, string>) {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  return fetch(`/api/hos${qs}`, { headers: AUTH() }).then(r => r.json());
}
function fetchHosSummary() {
  return fetch("/api/hos/summary", { headers: AUTH() }).then(r => r.json());
}
function postHos(body: Record<string, unknown>) {
  return fetch("/api/hos", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(body) }).then(r => r.json());
}

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  off_duty:      { label: "Off Duty",              cls: "bg-white/5 text-white/40 border-white/10"              },
  sleeper_berth: { label: "Sleeper Berth",         cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  driving:       { label: "Driving",               cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"       },
  on_duty:       { label: "On Duty (Not Driving)", cls: "bg-orange-500/15 text-orange-400 border-orange-500/25" },
};

function HosBar({ label, used, max, color }: { label: string; used: number; max: number; color: string }) {
  const pct = Math.min(100, (used / max) * 100);
  const remaining = Math.max(0, max - used);
  const toHM = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;
  const barColor = pct >= 100 ? "bg-red-500" : pct >= 85 ? "bg-amber-500" : color;
  const textColor = pct >= 100 ? "text-red-400" : pct >= 85 ? "text-amber-400" : "text-foreground";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className={`font-semibold ${textColor}`}>{toHM(remaining)} left</span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden">
        <div className={`h-2 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground/50">
        <span>Used: {toHM(used)}</span><span>Max: {toHM(max)}</span>
      </div>
    </div>
  );
}

export default function HOS() {
  const qc = useQueryClient();
  const [selectedDriverId, setSelectedDriverId] = useState("_all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    driverId: "", logDate: new Date().toISOString().split("T")[0],
    status: "off_duty", cycleType: "70hr_8day",
    drivingMinutes: 0, onDutyMinutes: 0, sleeperMinutes: 0, offDutyMinutes: 0, notes: "",
  });

  const { data: drivers } = useListDrivers();
  const driverList = (drivers as any)?.data || [];

  const { data: summary, isLoading: summaryLoading } = useQuery({ queryKey: ["hos-summary"], queryFn: fetchHosSummary });
  const { data: logs, isLoading } = useQuery({
    queryKey: ["hos", selectedDriverId],
    queryFn: () => fetchHos(selectedDriverId !== "_all" ? { driverId: selectedDriverId } : undefined),
  });
  const createMutation = useMutation({
    mutationFn: postHos,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["hos"] }); qc.invalidateQueries({ queryKey: ["hos-summary"] }); setShowForm(false); },
  });

  const logList = (logs as any)?.data || [];
  const s = summary as any;
  const toHM = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Hours of Service / ELD</h1>
          <p className="text-xs text-muted-foreground mt-0.5">49 CFR Part 395 — FMCSA Electronic Logging Device compliance</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> Log HOS Entry
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total HOS Logs",      value: summaryLoading ? "…" : (s?.totalLogs ?? 0),        icon: Activity,      col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "Currently Driving",   value: summaryLoading ? "…" : (s?.currentlyDriving ?? 0),  icon: Truck,         col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
          { label: "On Duty",             value: summaryLoading ? "…" : (s?.currentlyOnDuty ?? 0),   icon: Clock,         col: "text-orange-400",  grad: "from-orange-500/10",  border: "border-orange-500/15"  },
          { label: "HOS Violations",      value: summaryLoading ? "…" : (s?.violations ?? 0),        icon: AlertTriangle, col: "text-red-400",     grad: "from-red-500/10",     border: "border-red-500/15"     },
        ].map(k => (
          <div key={k.label} className={`rounded-xl border ${k.border} bg-gradient-to-br ${k.grad} to-transparent p-3.5`}>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="text-xl font-black text-foreground mt-0.5">{summaryLoading ? "…" : k.value}</p>
          </div>
        ))}
      </div>

      {/* Regulation Reference */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/8 p-4">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="h-4 w-4 text-blue-400" />
          <p className="text-xs font-semibold text-blue-400">49 CFR §395 — Federal Hours of Service Limits</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {[
            "11 hrs max driving per shift", "14-hr on-duty window", "10 hrs off-duty required",
            "70 hrs in 8 days (60/7 optional)", "34-hr restart available", "30-min break after 8 hrs driving",
          ].map(r => (
            <span key={r} className="flex items-center gap-1.5 text-[11px] text-blue-300/80">
              <span className="h-1 w-1 rounded-full bg-blue-400 shrink-0" />{r}
            </span>
          ))}
        </div>
      </div>

      {/* Log Entry Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground mb-4">New HOS Log Entry</p>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: "Driver", el: (
                <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.driverId} onChange={e => setForm(f => ({ ...f, driverId: e.target.value }))}>
                  <option value="">Select driver…</option>
                  {driverList.map((d: any) => <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>)}
                </select>
              )},
              { label: "Log Date", el: (
                <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.logDate} onChange={e => setForm(f => ({ ...f, logDate: e.target.value }))} />
              )},
              { label: "Status", el: (
                <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="off_duty">Off Duty</option>
                  <option value="sleeper_berth">Sleeper Berth</option>
                  <option value="driving">Driving</option>
                  <option value="on_duty">On Duty (Not Driving)</option>
                </select>
              )},
              { label: "Cycle Type", el: (
                <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.cycleType} onChange={e => setForm(f => ({ ...f, cycleType: e.target.value }))}>
                  <option value="70hr_8day">70-hr / 8-day</option>
                  <option value="60hr_7day">60-hr / 7-day</option>
                </select>
              )},
              { label: "Driving (min)", el: <input type="number" min="0" max="660" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.drivingMinutes} onChange={e => setForm(f => ({ ...f, drivingMinutes: parseInt(e.target.value) || 0 }))} /> },
              { label: "On Duty (min)",  el: <input type="number" min="0" max="840" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.onDutyMinutes} onChange={e => setForm(f => ({ ...f, onDutyMinutes: parseInt(e.target.value) || 0 }))} /> },
              { label: "Off Duty (min)", el: <input type="number" min="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.offDutyMinutes} onChange={e => setForm(f => ({ ...f, offDutyMinutes: parseInt(e.target.value) || 0 }))} /> },
              { label: "Sleeper (min)",  el: <input type="number" min="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.sleeperMinutes} onChange={e => setForm(f => ({ ...f, sleeperMinutes: parseInt(e.target.value) || 0 }))} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
          </div>
          {form.drivingMinutes > 0 && (
            <div className="mt-4 space-y-3">
              <HosBar label="Driving Time (11-hr rule)" used={form.drivingMinutes} max={660} color="bg-blue-500" />
              <HosBar label="On-Duty Window (14-hr rule)" used={form.onDutyMinutes} max={840} color="bg-orange-500" />
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25" onClick={() => {
              if (!form.driverId) return;
              const remainDriving = Math.max(0, 660 - form.drivingMinutes);
              const remainOnDuty = Math.max(0, 840 - form.onDutyMinutes);
              createMutation.mutate({ ...form, driverId: parseInt(form.driverId), remainingDrivingMinutes: remainDriving, remainingOnDutyMinutes: remainOnDuty, hasViolation: form.drivingMinutes > 660 || form.onDutyMinutes > 840 });
            }} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Save Log"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
          <SelectTrigger className="h-8 text-xs w-52"><SelectValue placeholder="Filter by driver…" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all" className="text-xs">All Drivers</SelectItem>
            {driverList.map((d: any) => <SelectItem key={d.id} value={String(d.id)} className="text-xs">{d.firstName} {d.lastName}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Log Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Driver","Date","Status","Cycle","Driving / On-Duty","Violation"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3,4].map(i => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>
                ))
              ) : logList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <Clock className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No HOS logs found. Click "Log HOS Entry" to add one.</p>
                  </td>
                </tr>
              ) : (
                logList.map((log: any) => {
                  const cfg = STATUS_CFG[log.status] || { label: log.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  const dPct = Math.min(100, ((log.drivingMinutes || 0) / 660) * 100);
                  const oPct = Math.min(100, ((log.onDutyMinutes || 0) / 840) * 100);
                  return (
                    <tr key={log.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono font-bold text-blue-400">DRV-{log.driverId}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground/70">{log.logDate}</td>
                      <td className="px-4 py-3">
                        <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-muted-foreground">{log.cycleType?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 w-56">
                        <div className="space-y-1">
                          <div>
                            <div className="flex justify-between text-[10px] text-muted-foreground/60 mb-0.5">
                              <span>Driving</span><span>{toHM(log.drivingMinutes || 0)} / 11h</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                              <div className={`h-1.5 rounded-full ${dPct >= 100 ? "bg-red-500" : dPct >= 85 ? "bg-amber-500" : "bg-blue-500"}`} style={{ width: `${dPct}%` }} />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[10px] text-muted-foreground/60 mb-0.5">
                              <span>On-Duty</span><span>{toHM(log.onDutyMinutes || 0)} / 14h</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                              <div className={`h-1.5 rounded-full ${oPct >= 100 ? "bg-red-500" : oPct >= 85 ? "bg-amber-500" : "bg-orange-500"}`} style={{ width: `${oPct}%` }} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {log.hasViolation
                          ? <Badge className="text-[10px] bg-red-500/15 text-red-400 border-red-500/25 gap-1"><AlertTriangle className="h-2.5 w-2.5" />VIOLATION</Badge>
                          : <Badge className="text-[10px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25 gap-1"><CheckCircle2 className="h-2.5 w-2.5" />Clean</Badge>
                        }
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
