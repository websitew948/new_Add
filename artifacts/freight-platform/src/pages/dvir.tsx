import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, ClipboardList, Plus, Wrench, ShieldCheck } from "lucide-react";
import { useListVehicles, useListDrivers } from "@workspace/api-client-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });
const fetchDvir = (p?: Record<string, string>) =>
  fetch(`/api/dvir${p ? "?" + new URLSearchParams(p) : ""}`, { headers: AUTH() }).then(r => r.json());
const postDvir = (b: Record<string, unknown>) =>
  fetch("/api/dvir", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(b) }).then(r => r.json());

const DEFECT_ITEMS = [
  { key: "brakesOk",            label: "Brake System"          },
  { key: "steeringOk",          label: "Steering Mechanism"    },
  { key: "lightsOk",            label: "Lights & Reflectors"   },
  { key: "tiresOk",             label: "Tires & Wheels"        },
  { key: "wipersBladesOk",      label: "Windshield Wipers"     },
  { key: "mirrorsOk",           label: "Mirrors"               },
  { key: "hornOk",              label: "Horn"                  },
  { key: "emergencyEquipmentOk",label: "Emergency Equipment"   },
  { key: "couplingDevicesOk",   label: "Coupling Devices"      },
  { key: "wheelsRimsOk",        label: "Wheels & Rims"         },
  { key: "exhausSystemOk",      label: "Exhaust System"        },
  { key: "fuelSystemOk",        label: "Fuel System"           },
  { key: "heaterDefrosterOk",   label: "Heater / Defroster"   },
  { key: "engineOk",            label: "Engine Compartment"    },
];

const defaultChecks = Object.fromEntries(DEFECT_ITEMS.map(i => [i.key, true]));

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  satisfactory: { label: "Satisfactory", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  defective:    { label: "Defective",    cls: "bg-red-500/15 text-red-400 border-red-500/25"             },
  repaired:     { label: "Repaired",     cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"          },
};

export default function DVIR() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    vehicleId: "", driverId: "", reportType: "pre_trip",
    reportDate: new Date().toISOString().split("T")[0],
    odometer: "", driverSignature: "", notes: "", defects: "",
    ...defaultChecks,
  });

  const { data: vehicles } = useListVehicles();
  const { data: drivers }  = useListDrivers();
  const vehicleList = (vehicles as any)?.data || [];
  const driverList  = (drivers  as any)?.data || [];

  const { data: reports, isLoading } = useQuery({ queryKey: ["dvir"], queryFn: () => fetchDvir() });
  const createMutation = useMutation({
    mutationFn: postDvir,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["dvir"] }); setShowForm(false); },
  });

  const reportList      = (reports as any)?.data || [];
  const defectCount     = reportList.filter((r: any) => r.defectFound).length;
  const satisfactoryCount = reportList.filter((r: any) => r.status === "satisfactory").length;
  const anyDefect       = DEFECT_ITEMS.some(i => !(form as any)[i.key]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Driver Vehicle Inspection Reports</h1>
          <p className="text-xs text-muted-foreground mt-0.5">49 CFR §396.11 — Pre-trip &amp; post-trip inspection requirement</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> New DVIR
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Reports",   value: reportList.length,                                             icon: ClipboardList, col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "Satisfactory",    value: satisfactoryCount,                                             icon: CheckCircle2,  col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
          { label: "Defects Found",   value: defectCount,                                                   icon: XCircle,       col: "text-red-400",     grad: "from-red-500/10",     border: "border-red-500/15"     },
          { label: "Pending Repair",  value: reportList.filter((r: any) => r.status === "defective").length, icon: Wrench,        col: "text-orange-400",  grad: "from-orange-500/10",  border: "border-orange-500/15"  },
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

      {/* New DVIR Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-sm font-semibold text-foreground">New Driver Vehicle Inspection Report</p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Vehicle *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.vehicleId} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))}>
                  <option value="">Select vehicle…</option>
                  {vehicleList.map((v: any) => <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} · {v.licensePlate}</option>)}
                </select> },
              { label: "Driver *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.driverId} onChange={e => setForm(f => ({ ...f, driverId: e.target.value }))}>
                  <option value="">Select driver…</option>
                  {driverList.map((d: any) => <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>)}
                </select> },
              { label: "Report Type", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.reportType} onChange={e => setForm(f => ({ ...f, reportType: e.target.value }))}>
                  <option value="pre_trip">Pre-Trip Inspection</option>
                  <option value="post_trip">Post-Trip Inspection</option>
                </select> },
              { label: "Date", el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.reportDate} onChange={e => setForm(f => ({ ...f, reportDate: e.target.value }))} /> },
              { label: "Odometer (mi)", el: <input type="number" placeholder="245000" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.odometer} onChange={e => setForm(f => ({ ...f, odometer: e.target.value }))} /> },
              { label: "Driver Signature", el: <input type="text" placeholder="Driver name as signature" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.driverSignature} onChange={e => setForm(f => ({ ...f, driverSignature: e.target.value }))} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
          </div>

          {/* Inspection Checklist */}
          <div>
            <p className="text-[11px] font-semibold text-foreground mb-3 flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
              49 CFR §396.11 Inspection Checklist — Toggle OFF if defect found
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {DEFECT_ITEMS.map(item => {
                const ok = (form as any)[item.key];
                return (
                  <label
                    key={item.key}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 cursor-pointer text-xs transition-colors ${
                      ok
                        ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-400"
                        : "border-red-500/30 bg-red-500/10 text-red-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={ok}
                      onChange={e => setForm(f => ({ ...f, [item.key]: e.target.checked }))}
                      className="rounded accent-emerald-500"
                    />
                    {ok
                      ? <CheckCircle2 className="h-3 w-3 shrink-0" />
                      : <XCircle className="h-3 w-3 shrink-0" />
                    }
                    {item.label}
                  </label>
                );
              })}
            </div>

            {anyDefect && (
              <div className="mt-4 p-4 rounded-xl border border-red-500/25 bg-red-500/8">
                <p className="text-[11px] font-semibold text-red-400 mb-2">Defect Description (required when defects found)</p>
                <textarea
                  className="w-full rounded-lg border border-red-500/30 bg-background px-2.5 py-2 text-xs text-foreground resize-none"
                  rows={2}
                  placeholder="Describe each defect found in detail…"
                  value={form.defects}
                  onChange={e => setForm(f => ({ ...f, defects: e.target.value }))}
                />
              </div>
            )}

            {!anyDefect && (
              <div className="mt-4 p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/8 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <p className="text-[11px] text-emerald-400 font-semibold">All items satisfactory — vehicle cleared for operation</p>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25"
              onClick={() => {
                if (!form.vehicleId || !form.driverId) return;
                createMutation.mutate({
                  ...form,
                  vehicleId: parseInt(form.vehicleId),
                  driverId: parseInt(form.driverId),
                  odometer: form.odometer ? parseInt(form.odometer) : null,
                  defectFound: anyDefect,
                  status: anyDefect ? "defective" : "satisfactory",
                });
              }}
              disabled={createMutation.isPending}>
              {createMutation.isPending ? "Submitting…" : "Submit DVIR"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Report #","Type","Date","Vehicle","Driver","Odometer","Status","Defects"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3,4].map(i => <tr key={i}><td colSpan={8} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>)
              ) : reportList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center">
                    <ClipboardList className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No DVIR reports. Click "New DVIR" to submit one.</p>
                  </td>
                </tr>
              ) : (
                reportList.map((r: any) => {
                  const cfg = STATUS_CFG[r.status] || { label: r.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  return (
                    <tr key={r.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-2.5 text-xs font-mono font-bold text-blue-400">{r.reportNumber}</td>
                      <td className="px-4 py-2.5">
                        <Badge className={`text-[10px] border ${r.reportType === "pre_trip" ? "bg-blue-500/15 text-blue-400 border-blue-500/25" : "bg-violet-500/15 text-violet-400 border-violet-500/25"}`}>
                          {r.reportType === "pre_trip" ? "Pre-Trip" : "Post-Trip"}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-foreground/70">{r.reportDate}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">VEH-{r.vehicleId}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">DRV-{r.driverId}</td>
                      <td className="px-4 py-2.5 text-xs text-foreground/60">{r.odometer ? `${Number(r.odometer).toLocaleString()} mi` : "—"}</td>
                      <td className="px-4 py-2.5"><Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge></td>
                      <td className="px-4 py-2.5">
                        {r.defectFound
                          ? <span className="flex items-center gap-1 text-xs text-red-400"><XCircle className="h-3.5 w-3.5" /> Defect Found</span>
                          : <span className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> No Defects</span>}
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
