import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wrench, Plus, AlertTriangle, CheckCircle2, Clock, DollarSign } from "lucide-react";
import { useListVehicles } from "@workspace/api-client-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });
const fetchMaintenance = (p?: Record<string, string>) =>
  fetch(`/api/maintenance${p ? "?" + new URLSearchParams(p) : ""}`, { headers: AUTH() }).then(r => r.json());
const postMaintenance = (b: Record<string, unknown>) =>
  fetch("/api/maintenance", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(b) }).then(r => r.json());
const patchMaintenance = ({ id, data }: { id: number; data: Record<string, unknown> }) =>
  fetch(`/api/maintenance/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(data) }).then(r => r.json());

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  scheduled:   { label: "Scheduled",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"       },
  in_progress: { label: "In Progress", cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"    },
  completed:   { label: "Completed",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  overdue:     { label: "Overdue",     cls: "bg-red-500/15 text-red-400 border-red-500/25"          },
  cancelled:   { label: "Cancelled",   cls: "bg-white/5 text-white/30 border-white/10"              },
};
const PRIORITY_CFG: Record<string, { label: string; cls: string }> = {
  low:      { label: "Low",      cls: "bg-white/5 text-white/40 border-white/10"               },
  normal:   { label: "Normal",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"        },
  high:     { label: "High",     cls: "bg-orange-500/15 text-orange-400 border-orange-500/25"  },
  critical: { label: "Critical", cls: "bg-red-500/15 text-red-400 border-red-500/25"           },
};

const MAINTENANCE_TYPES = ["Oil & Filter Change","Tire Rotation","Tire Replacement","Brake Inspection","Brake Replacement","Annual DOT Inspection","Engine Tune-Up","Transmission Service","Coolant Flush","Air Filter","Fuel Filter","Belts & Hoses","Battery Replacement","Fifth Wheel Inspection","Suspension Inspection","ELD Device Service","Accident Repair","Other"];

const EMPTY_FORM = { vehicleId: "", type: "Oil & Filter Change", status: "scheduled", priority: "normal", scheduledDate: "", description: "", shopName: "", technicianName: "", partsCost: "", laborCost: "", laborHours: "", odometerAtService: "", nextServiceOdometer: "", nextServiceDate: "" };

export default function Maintenance() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState("_all");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const F = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const { data: vehicles } = useListVehicles();
  const vehicleList = (vehicles as any)?.data || [];

  const { data: maintenance, isLoading } = useQuery({
    queryKey: ["maintenance", statusFilter],
    queryFn: () => fetchMaintenance(statusFilter !== "_all" ? { status: statusFilter } : undefined),
  });
  const createMutation = useMutation({ mutationFn: postMaintenance, onSuccess: () => { qc.invalidateQueries({ queryKey: ["maintenance"] }); setShowForm(false); setForm({ ...EMPTY_FORM }); } });
  const updateMutation = useMutation({ mutationFn: patchMaintenance, onSuccess: () => qc.invalidateQueries({ queryKey: ["maintenance"] }) });

  const list = (maintenance as any)?.data || [];
  const totalCost = list.reduce((s: number, r: any) => s + (Number(r.partsCost) || 0) + (Number(r.laborCost) || 0), 0);
  const overdueCount = list.filter((r: any) => r.status === "overdue").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Fleet Maintenance</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Work orders, PM schedules & repair tracking
            {overdueCount > 0 && <span className="text-red-400 ml-2">· {overdueCount} overdue</span>}
          </p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> New Work Order
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Orders",  value: list.length,                                             icon: Wrench,        col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "Overdue",       value: overdueCount,                                            icon: AlertTriangle, col: "text-red-400",     grad: "from-red-500/10",     border: "border-red-500/15"     },
          { label: "In Progress",   value: list.filter((r: any) => r.status === "in_progress").length, icon: Clock,    col: "text-amber-400",   grad: "from-amber-500/10",   border: "border-amber-500/15"   },
          { label: "Total Cost",    value: `$${totalCost.toLocaleString()}`,                        icon: DollarSign,    col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
        ].map(k => (
          <div key={k.label} className={`rounded-xl border ${k.border} bg-gradient-to-br ${k.grad} to-transparent p-3.5`}>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="text-xl font-black text-foreground mt-0.5">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground mb-4">New Work Order</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Vehicle *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.vehicleId} onChange={F("vehicleId")}>
                  <option value="">Select vehicle…</option>
                  {vehicleList.map((v: any) => <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} · {v.licensePlate}</option>)}
                </select> },
              { label: "Service Type", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.type} onChange={F("type")}>
                  {MAINTENANCE_TYPES.map(t => <option key={t}>{t}</option>)}
                </select> },
              { label: "Status", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.status} onChange={F("status")}>
                  {["scheduled","in_progress","completed","overdue","cancelled"].map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                </select> },
              { label: "Priority", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.priority} onChange={F("priority")}>
                  {["low","normal","high","critical"].map(p => <option key={p}>{p}</option>)}
                </select> },
              { label: "Scheduled Date", el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.scheduledDate} onChange={F("scheduledDate")} /> },
              { label: "Shop / Vendor",  el: <input type="text" placeholder="ABC Truck Repair" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.shopName} onChange={F("shopName")} /> },
              { label: "Parts Cost ($)", el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.partsCost} onChange={F("partsCost")} /> },
              { label: "Labor Cost ($)", el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.laborCost} onChange={F("laborCost")} /> },
              { label: "Labor Hours",    el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.laborHours} onChange={F("laborHours")} /> },
              { label: "Odometer (mi)",  el: <input type="number" placeholder="245000" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.odometerAtService} onChange={F("odometerAtService")} /> },
              { label: "Next Service Date", el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.nextServiceDate} onChange={F("nextServiceDate")} /> },
              { label: "Next Service Odometer", el: <input type="number" placeholder="255000" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.nextServiceOdometer} onChange={F("nextServiceOdometer")} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="text-[11px] text-muted-foreground block mb-1">Description / Notes</label>
              <textarea className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground resize-none" rows={2} placeholder="Describe the service needed…" value={form.description} onChange={F("description")} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25"
              onClick={() => {
                if (!form.vehicleId) return;
                createMutation.mutate({ ...form, vehicleId: parseInt(form.vehicleId), partsCost: form.partsCost ? Number(form.partsCost) : undefined, laborCost: form.laborCost ? Number(form.laborCost) : undefined, laborHours: form.laborHours ? Number(form.laborHours) : undefined, odometerAtService: form.odometerAtService ? Number(form.odometerAtService) : undefined, nextServiceOdometer: form.nextServiceOdometer ? Number(form.nextServiceOdometer) : undefined });
              }}
              disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Create Work Order"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Filter */}
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="h-8 text-xs w-44"><SelectValue placeholder="Filter by status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="_all" className="text-xs">All Orders</SelectItem>
          {["scheduled","in_progress","completed","overdue","cancelled"].map(s => (
            <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace(/_/g, " ")}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Vehicle","Service","Priority","Status","Scheduled","Cost","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3].map(i => <tr key={i}><td colSpan={7} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>)
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <Wrench className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No work orders. Click "New Work Order" to create one.</p>
                  </td>
                </tr>
              ) : (
                list.map((r: any) => {
                  const sCfg = STATUS_CFG[r.status] || { label: r.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  const pCfg = PRIORITY_CFG[r.priority] || { label: r.priority, cls: "bg-white/5 text-white/40 border-white/10" };
                  const cost = (Number(r.partsCost) || 0) + (Number(r.laborCost) || 0);
                  const veh = vehicleList.find((v: any) => v.id === r.vehicleId);
                  return (
                    <tr key={r.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-foreground">{veh ? `${veh.year} ${veh.make} ${veh.model}` : `Vehicle #${r.vehicleId}`}</p>
                        <p className="text-[10px] text-muted-foreground">{veh?.licensePlate}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-foreground/80">{r.type}</p>
                        {r.shopName && <p className="text-[10px] text-muted-foreground">{r.shopName}</p>}
                      </td>
                      <td className="px-4 py-3"><Badge className={`text-[10px] border ${pCfg.cls}`}>{pCfg.label}</Badge></td>
                      <td className="px-4 py-3"><Badge className={`text-[10px] border ${sCfg.cls}`}>{sCfg.label}</Badge></td>
                      <td className="px-4 py-3 text-xs text-foreground/60">{r.scheduledDate || "—"}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-emerald-400">{cost > 0 ? `$${cost.toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-3">
                        {r.status !== "completed" && r.status !== "cancelled" && (
                          <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                            onClick={() => updateMutation.mutate({ id: r.id, data: { status: r.status === "scheduled" ? "in_progress" : "completed" } })}>
                            {r.status === "scheduled" ? "Start" : "Complete"}
                          </Button>
                        )}
                        {r.status === "completed" && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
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
