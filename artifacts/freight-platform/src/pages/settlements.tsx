import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Plus, CheckCircle2, Clock, TrendingUp, FileText } from "lucide-react";
import { useListDrivers } from "@workspace/api-client-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });
const fetchSettlements = (p?: Record<string, string>) =>
  fetch(`/api/settlements${p ? "?" + new URLSearchParams(p) : ""}`, { headers: AUTH() }).then(r => r.json());
const postSettlement = (b: Record<string, unknown>) =>
  fetch("/api/settlements", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(b) }).then(r => r.json());
const patchSettlement = ({ id, data }: { id: number; data: Record<string, unknown> }) =>
  fetch(`/api/settlements/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(data) }).then(r => r.json());

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  draft:    { label: "Draft",    cls: "bg-white/5 text-white/40 border-white/10"               },
  approved: { label: "Approved", cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"        },
  paid:     { label: "Paid",     cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
};

const EMPTY_FORM = {
  driverId: "", periodStart: "", periodEnd: "", payType: "per_mile", payRate: "",
  totalMiles: "", totalLoads: "0", grossPay: "", fuelAdvance: "0", escrowDeduction: "0",
  insuranceDeduction: "0", otherDeductions: "0", bonuses: "0", notes: "",
};

export default function Settlements() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState("_all");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const F = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value }));

  const { data: drivers } = useListDrivers();
  const driverList = (drivers as any)?.data || [];

  const { data: settlements, isLoading } = useQuery({
    queryKey: ["settlements", statusFilter],
    queryFn: () => fetchSettlements(statusFilter !== "_all" ? { status: statusFilter } : undefined),
  });
  const createMutation = useMutation({ mutationFn: postSettlement, onSuccess: () => { qc.invalidateQueries({ queryKey: ["settlements"] }); setShowForm(false); setForm({ ...EMPTY_FORM }); } });
  const updateMutation = useMutation({ mutationFn: patchSettlement, onSuccess: () => qc.invalidateQueries({ queryKey: ["settlements"] }) });

  const list = (settlements as any)?.data || [];
  const totalPaid    = list.filter((s: any) => s.status === "paid").reduce((sum: number, s: any) => sum + (Number(s.netPay) || 0), 0);
  const totalPending = list.filter((s: any) => s.status !== "paid").reduce((sum: number, s: any) => sum + (Number(s.netPay) || 0), 0);

  const netPay = (f: typeof form) => {
    const gross = Number(f.grossPay) || 0;
    const deductions = (Number(f.fuelAdvance) || 0) + (Number(f.escrowDeduction) || 0) + (Number(f.insuranceDeduction) || 0) + (Number(f.otherDeductions) || 0);
    const bonuses = Number(f.bonuses) || 0;
    return gross - deductions + bonuses;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Driver Settlements</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Weekly/biweekly driver pay, deductions & bonuses</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> New Settlement
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Settlements", value: list.length,                                        icon: FileText,    col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "Total Paid",        value: `$${totalPaid.toLocaleString()}`,                   icon: DollarSign,  col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
          { label: "Pending Payout",    value: `$${totalPending.toLocaleString()}`,                icon: Clock,       col: "text-amber-400",   grad: "from-amber-500/10",   border: "border-amber-500/15"   },
          { label: "Paid Out",          value: list.filter((s: any) => s.status === "paid").length,icon: CheckCircle2,col: "text-violet-400",  grad: "from-violet-500/10",  border: "border-violet-500/15"  },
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
          <p className="text-sm font-semibold text-foreground mb-4">New Driver Settlement</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Driver *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.driverId} onChange={F("driverId")}>
                  <option value="">Select driver…</option>
                  {driverList.map((d: any) => <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>)}
                </select> },
              { label: "Period Start", el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.periodStart} onChange={F("periodStart")} /> },
              { label: "Period End",   el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.periodEnd} onChange={F("periodEnd")} /> },
              { label: "Pay Type", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.payType} onChange={F("payType")}>
                  {["per_mile","per_load","percentage","hourly","salary"].map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
                </select> },
              { label: "Pay Rate ($)",      el: <input type="number" placeholder="0.55" step="0.01" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.payRate} onChange={F("payRate")} /> },
              { label: "Total Miles",       el: <input type="number" placeholder="2400" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.totalMiles} onChange={F("totalMiles")} /> },
              { label: "Gross Pay ($)",     el: <input type="number" placeholder="1320" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.grossPay} onChange={F("grossPay")} /> },
              { label: "Bonuses ($)",       el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.bonuses} onChange={F("bonuses")} /> },
              { label: "Fuel Advance ($)",  el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.fuelAdvance} onChange={F("fuelAdvance")} /> },
              { label: "Escrow ($)",        el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.escrowDeduction} onChange={F("escrowDeduction")} /> },
              { label: "Insurance ($)",     el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.insuranceDeduction} onChange={F("insuranceDeduction")} /> },
              { label: "Other Deductions ($)", el: <input type="number" placeholder="0" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.otherDeductions} onChange={F("otherDeductions")} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
          </div>
          {(Number(form.grossPay) > 0) && (
            <div className="mt-4 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Calculated Net Pay</span>
                <span className="text-2xl font-black text-emerald-400">${netPay(form).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex gap-6 mt-2 text-[11px] text-muted-foreground">
                <span>Gross: <span className="font-semibold text-foreground">${Number(form.grossPay || 0).toLocaleString()}</span></span>
                <span>Deductions: <span className="font-semibold text-red-400">-${((Number(form.fuelAdvance) || 0) + (Number(form.escrowDeduction) || 0) + (Number(form.insuranceDeduction) || 0) + (Number(form.otherDeductions) || 0)).toLocaleString()}</span></span>
                <span>Bonuses: <span className="font-semibold text-emerald-400">+${Number(form.bonuses || 0).toLocaleString()}</span></span>
              </div>
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25"
              onClick={() => {
                if (!form.driverId) return;
                const net = netPay(form);
                createMutation.mutate({ ...form, driverId: parseInt(form.driverId), payRate: Number(form.payRate) || undefined, totalMiles: Number(form.totalMiles) || undefined, totalLoads: Number(form.totalLoads) || 0, grossPay: Number(form.grossPay) || 0, fuelAdvance: Number(form.fuelAdvance) || 0, escrowDeduction: Number(form.escrowDeduction) || 0, insuranceDeduction: Number(form.insuranceDeduction) || 0, otherDeductions: Number(form.otherDeductions) || 0, bonuses: Number(form.bonuses) || 0, netPay: net, status: "draft" });
              }}
              disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating…" : "Create Settlement"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Filter */}
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="h-8 text-xs w-40"><SelectValue placeholder="Filter" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="_all" className="text-xs">All Settlements</SelectItem>
          {["draft","approved","paid"].map(s => (
            <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Driver","Period","Pay Type","Miles","Gross","Deductions","Net Pay","Status","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3].map(i => <tr key={i}><td colSpan={9} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>)
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center">
                    <DollarSign className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No settlements. Click "New Settlement" to create one.</p>
                  </td>
                </tr>
              ) : (
                list.map((s: any) => {
                  const cfg = STATUS_CFG[s.status] || { label: s.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  const drv = driverList.find((d: any) => d.id === s.driverId);
                  const deductions = (Number(s.fuelAdvance) || 0) + (Number(s.escrowDeduction) || 0) + (Number(s.insuranceDeduction) || 0) + (Number(s.otherDeductions) || 0);
                  return (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-foreground">{drv ? `${drv.firstName} ${drv.lastName}` : `Driver #${s.driverId}`}</p>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-muted-foreground whitespace-nowrap">{s.periodStart} – {s.periodEnd}</td>
                      <td className="px-4 py-3 text-[11px] text-muted-foreground capitalize">{s.payType?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 text-[11px] text-foreground/70">{s.totalMiles ? `${Number(s.totalMiles).toLocaleString()} mi` : "—"}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-foreground">${Number(s.grossPay || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs text-red-400">-${deductions.toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs font-black text-emerald-400">${Number(s.netPay || 0).toLocaleString()}</td>
                      <td className="px-4 py-3"><Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {s.status === "draft" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                              onClick={() => updateMutation.mutate({ id: s.id, data: { status: "approved" } })}>
                              Approve
                            </Button>
                          )}
                          {s.status === "approved" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() => updateMutation.mutate({ id: s.id, data: { status: "paid" } })}>
                              Mark Paid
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
      </div>
    </div>
  );
}
