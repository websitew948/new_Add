import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Plus, MapPin, Fuel, DollarSign, Globe } from "lucide-react";
import { useListVehicles } from "@workspace/api-client-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });
const fetchIfta = (p?: Record<string, string>) =>
  fetch(`/api/ifta${p ? "?" + new URLSearchParams(p) : ""}`, { headers: AUTH() }).then(r => r.json());
const postIfta = (b: Record<string, unknown>) =>
  fetch("/api/ifta", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(b) }).then(r => r.json());

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];
const IFTA_TAX_RATES: Record<string, number> = { TX: 0.2000, CA: 0.2760, FL: 0.3370, NY: 0.4745, GA: 0.3310, IL: 0.4630, OH: 0.4630, PA: 0.7420, NC: 0.3635, MI: 0.2630, LA: 0.2000, OK: 0.1900 };

export default function IFTA() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [vehicleFilter, setVehicleFilter] = useState("_all");
  const [quarterFilter, setQuarterFilter] = useState(String(Math.ceil((new Date().getMonth() + 1) / 3)));
  const [yearFilter, setYearFilter] = useState(String(new Date().getFullYear()));
  const [form, setForm] = useState({
    vehicleId: "", quarter: "1", year: String(new Date().getFullYear()),
    state: "TX", totalMiles: "", taxableMiles: "",
    taxPaidGallons: "", fuelPurchasedGallons: "", fuelCost: "",
  });
  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const { data: vehicles } = useListVehicles();
  const vehicleList = (vehicles as any)?.data || [];

  const queryParams: Record<string, string> = { quarter: quarterFilter, year: yearFilter };
  if (vehicleFilter !== "_all") queryParams.vehicleId = vehicleFilter;

  const { data: ifta, isLoading } = useQuery({ queryKey: ["ifta", vehicleFilter, quarterFilter, yearFilter], queryFn: () => fetchIfta(queryParams) });
  const createMutation = useMutation({ mutationFn: postIfta, onSuccess: () => { qc.invalidateQueries({ queryKey: ["ifta"] }); setShowForm(false); } });

  const records = (ifta as any)?.data || [];
  const summary = (ifta as any)?.summary || {};

  const stateTotal = records.reduce((acc: Record<string, any>, r: any) => {
    if (!acc[r.state]) acc[r.state] = { totalMiles: 0, taxableMiles: 0, fuelGallons: 0, taxDue: 0 };
    acc[r.state].totalMiles     += r.totalMiles || 0;
    acc[r.state].taxableMiles   += r.taxableMiles || 0;
    acc[r.state].fuelGallons    += r.fuelPurchasedGallons || 0;
    acc[r.state].taxDue         += r.taxDue || 0;
    return acc;
  }, {});

  const previewTax = form.state && form.taxableMiles
    ? ((IFTA_TAX_RATES[form.state] || 0.20) * (Number(form.taxableMiles) / 100)).toFixed(2)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">IFTA Reporting</h1>
          <p className="text-xs text-muted-foreground mt-0.5">International Fuel Tax Agreement — Quarterly mileage &amp; fuel tax reporting</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> Add Entry
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Miles",     value: summary.totalMiles ? `${Number(summary.totalMiles).toLocaleString()} mi` : "0 mi",    icon: MapPin,    col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "States Filed",    value: summary.states ?? Object.keys(stateTotal).length,                                      icon: Globe,     col: "text-violet-400",  grad: "from-violet-500/10",  border: "border-violet-500/15"  },
          { label: "Total Fuel (gal)",value: summary.totalFuel ? `${Number(summary.totalFuel).toFixed(0)} gal` : "0 gal",          icon: Fuel,      col: "text-orange-400",  grad: "from-orange-500/10",  border: "border-orange-500/15"  },
          { label: "Total Tax Due",   value: summary.totalTaxDue ? `$${Number(summary.totalTaxDue).toFixed(2)}` : "$0.00",          icon: DollarSign,col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
        ].map(k => (
          <div key={k.label} className={`rounded-xl border ${k.border} bg-gradient-to-br ${k.grad} to-transparent p-3.5`}>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="text-xl font-black text-foreground mt-0.5">{isLoading ? "…" : k.value}</p>
          </div>
        ))}
      </div>

      {/* IFTA Deadlines */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/8 p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="h-4 w-4 text-blue-400" />
          <p className="text-xs font-semibold text-blue-400">IFTA Quarterly Filing Deadlines</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-blue-300/80">
          {[
            "Q1 (Jan–Mar) → Due April 30",
            "Q2 (Apr–Jun) → Due July 31",
            "Q3 (Jul–Sep) → Due October 31",
            "Q4 (Oct–Dec) → Due January 31",
          ].map(d => (
            <span key={d} className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-blue-400 shrink-0" />{d}
            </span>
          ))}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground mb-4">Add IFTA Mileage Entry</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Vehicle *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.vehicleId} onChange={F("vehicleId")}>
                  <option value="">Select vehicle…</option>
                  {vehicleList.map((v: any) => <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} · {v.licensePlate}</option>)}
                </select> },
              { label: "State *", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.state} onChange={F("state")}>
                  {US_STATES.map(s => <option key={s}>{s}</option>)}
                </select> },
              { label: "Quarter", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.quarter} onChange={F("quarter")}>
                  {["1","2","3","4"].map(q => <option key={q} value={q}>Q{q}</option>)}
                </select> },
              { label: "Year", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.year} onChange={F("year")}>
                  {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
                </select> },
              { label: "Total Miles",         el: <input type="number" placeholder="2400" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.totalMiles} onChange={F("totalMiles")} /> },
              { label: "Taxable Miles",        el: <input type="number" placeholder="2400" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.taxableMiles} onChange={F("taxableMiles")} /> },
              { label: "Fuel Purchased (gal)", el: <input type="number" placeholder="400" step="0.001" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.fuelPurchasedGallons} onChange={F("fuelPurchasedGallons")} /> },
              { label: "Tax Paid (gal)",       el: <input type="number" placeholder="400" step="0.001" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.taxPaidGallons} onChange={F("taxPaidGallons")} /> },
              { label: "Fuel Cost ($)",        el: <input type="number" placeholder="1600" step="0.01" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.fuelCost} onChange={F("fuelCost")} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
          </div>

          {previewTax && (
            <div className="mt-4 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/8 flex items-center gap-3">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="text-[11px] text-muted-foreground">Estimated Tax Due for {form.state}</p>
                <p className="text-lg font-black text-emerald-400">${previewTax}</p>
              </div>
              <p className="text-[11px] text-muted-foreground/60 ml-auto">Rate: ${(IFTA_TAX_RATES[form.state] || 0.20).toFixed(4)}/gal</p>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25"
              onClick={() => {
                if (!form.vehicleId || !form.state) return;
                const taxRate = IFTA_TAX_RATES[form.state] || 0.20;
                const taxableGallons = form.taxableMiles ? (Number(form.taxableMiles) / 100) : 0;
                const taxDue = taxableGallons * taxRate;
                createMutation.mutate({
                  ...form, vehicleId: parseInt(form.vehicleId), quarter: parseInt(form.quarter), year: parseInt(form.year),
                  totalMiles: Number(form.totalMiles) || 0, taxableMiles: Number(form.taxableMiles) || 0,
                  taxPaidGallons: Number(form.taxPaidGallons) || 0, fuelPurchasedGallons: Number(form.fuelPurchasedGallons) || 0,
                  fuelCost: Number(form.fuelCost) || 0, taxRate, taxableGallons, taxDue: parseFloat(taxDue.toFixed(4)), status: "draft",
                });
              }}
              disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Add IFTA Entry"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
          <SelectTrigger className="h-8 text-xs w-52"><SelectValue placeholder="All Vehicles" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all" className="text-xs">All Vehicles</SelectItem>
            {vehicleList.map((v: any) => <SelectItem key={v.id} value={String(v.id)} className="text-xs">{v.year} {v.make} {v.model} · {v.licensePlate}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={quarterFilter} onValueChange={setQuarterFilter}>
          <SelectTrigger className="h-8 text-xs w-24"><SelectValue placeholder="Q" /></SelectTrigger>
          <SelectContent>
            {["1","2","3","4"].map(q => <SelectItem key={q} value={q} className="text-xs">Q{q}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger className="h-8 text-xs w-24"><SelectValue placeholder="Year" /></SelectTrigger>
          <SelectContent>
            {[2023,2024,2025,2026].map(y => <SelectItem key={y} value={String(y)} className="text-xs">{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* State Summary */}
      {Object.keys(stateTotal).length > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">State-by-State Summary — Q{quarterFilter} {yearFilter}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["State","Total Miles","Taxable Miles","Fuel (gal)","Tax Rate","Tax Due"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(stateTotal).map(([state, data]: any) => (
                  <tr key={state} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-2.5 text-xs font-bold text-blue-400">{state}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(data.totalMiles).toLocaleString()} mi</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(data.taxableMiles).toLocaleString()} mi</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(data.fuelGallons).toFixed(1)} gal</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">${(IFTA_TAX_RATES[state] || 0.20).toFixed(4)}/gal</td>
                    <td className="px-4 py-2.5 text-xs font-bold text-emerald-400">${Number(data.taxDue).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Records Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <p className="text-sm font-semibold text-foreground">Mileage Records</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Vehicle","State","Quarter/Year","Total Miles","Taxable Miles","Fuel (gal)","Fuel Cost","Tax Due"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3].map(i => <tr key={i}><td colSpan={8} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>)
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center">
                    <Fuel className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No IFTA records for Q{quarterFilter} {yearFilter}. Add entries above.</p>
                  </td>
                </tr>
              ) : (
                records.map((r: any) => (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">VEH-{r.vehicleId}</td>
                    <td className="px-4 py-2.5 text-xs font-bold text-blue-400">{r.state}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">Q{r.quarter} {r.year}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(r.totalMiles || 0).toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(r.taxableMiles || 0).toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{Number(r.fuelPurchasedGallons || 0).toFixed(1)}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.fuelCost ? `$${Number(r.fuelCost).toFixed(2)}` : "—"}</td>
                    <td className="px-4 py-2.5 text-xs font-bold text-emerald-400">{r.taxDue ? `$${Number(r.taxDue).toFixed(2)}` : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
