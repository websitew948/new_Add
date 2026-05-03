import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navigation, MapPin, Clock, Fuel, DollarSign, ArrowRight, Route, Truck, AlertTriangle } from "lucide-react";

const US_CITIES: Record<string, { lat: number; lng: number; state: string }> = {
  "Houston, TX": { lat: 29.7604, lng: -95.3698, state: "TX" }, "Dallas, TX": { lat: 32.7767, lng: -96.7970, state: "TX" },
  "San Antonio, TX": { lat: 29.4241, lng: -98.4936, state: "TX" }, "Austin, TX": { lat: 30.2672, lng: -97.7431, state: "TX" },
  "El Paso, TX": { lat: 31.7619, lng: -106.4850, state: "TX" }, "Fort Worth, TX": { lat: 32.7555, lng: -97.3308, state: "TX" },
  "Laredo, TX": { lat: 27.5064, lng: -99.5075, state: "TX" }, "Corpus Christi, TX": { lat: 27.8006, lng: -97.3964, state: "TX" },
  "Beaumont, TX": { lat: 30.0802, lng: -94.1266, state: "TX" }, "Lubbock, TX": { lat: 33.5779, lng: -101.8552, state: "TX" },
  "Oklahoma City, OK": { lat: 35.4676, lng: -97.5164, state: "OK" }, "Tulsa, OK": { lat: 36.1540, lng: -95.9928, state: "OK" },
  "Memphis, TN": { lat: 35.1495, lng: -90.0490, state: "TN" }, "Nashville, TN": { lat: 36.1627, lng: -86.7816, state: "TN" },
  "New Orleans, LA": { lat: 29.9511, lng: -90.0715, state: "LA" }, "Baton Rouge, LA": { lat: 30.4515, lng: -91.1871, state: "LA" },
  "Shreveport, LA": { lat: 32.5252, lng: -93.7502, state: "LA" }, "Phoenix, AZ": { lat: 33.4484, lng: -112.0740, state: "AZ" },
  "Tucson, AZ": { lat: 32.2226, lng: -110.9747, state: "AZ" }, "Albuquerque, NM": { lat: 35.0844, lng: -106.6504, state: "NM" },
  "Denver, CO": { lat: 39.7392, lng: -104.9903, state: "CO" }, "Kansas City, MO": { lat: 39.0997, lng: -94.5786, state: "MO" },
  "St. Louis, MO": { lat: 38.6270, lng: -90.1994, state: "MO" }, "Chicago, IL": { lat: 41.8781, lng: -87.6298, state: "IL" },
  "Indianapolis, IN": { lat: 39.7684, lng: -86.1581, state: "IN" }, "Columbus, OH": { lat: 39.9612, lng: -82.9988, state: "OH" },
  "Cleveland, OH": { lat: 41.4993, lng: -81.6944, state: "OH" }, "Detroit, MI": { lat: 42.3314, lng: -83.0458, state: "MI" },
  "Louisville, KY": { lat: 38.2527, lng: -85.7585, state: "KY" }, "Atlanta, GA": { lat: 33.7490, lng: -84.3880, state: "GA" },
  "Jacksonville, FL": { lat: 30.3322, lng: -81.6557, state: "FL" }, "Miami, FL": { lat: 25.7617, lng: -80.1918, state: "FL" },
  "Tampa, FL": { lat: 27.9506, lng: -82.4572, state: "FL" }, "Orlando, FL": { lat: 28.5384, lng: -81.3789, state: "FL" },
  "Charlotte, NC": { lat: 35.2271, lng: -80.8431, state: "NC" }, "Raleigh, NC": { lat: 35.7796, lng: -78.6382, state: "NC" },
  "Richmond, VA": { lat: 37.5407, lng: -77.4360, state: "VA" }, "Baltimore, MD": { lat: 39.2904, lng: -76.6122, state: "MD" },
  "Philadelphia, PA": { lat: 39.9526, lng: -75.1652, state: "PA" }, "New York, NY": { lat: 40.7128, lng: -74.0060, state: "NY" },
  "Boston, MA": { lat: 42.3601, lng: -71.0589, state: "MA" }, "Seattle, WA": { lat: 47.6062, lng: -122.3321, state: "WA" },
  "Portland, OR": { lat: 45.5051, lng: -122.6750, state: "OR" }, "Sacramento, CA": { lat: 38.5816, lng: -121.4944, state: "CA" },
  "San Francisco, CA": { lat: 37.7749, lng: -122.4194, state: "CA" }, "Los Angeles, CA": { lat: 34.0522, lng: -118.2437, state: "CA" },
  "San Diego, CA": { lat: 32.7157, lng: -117.1611, state: "CA" }, "Las Vegas, NV": { lat: 36.1699, lng: -115.1398, state: "NV" },
  "Salt Lake City, UT": { lat: 40.7608, lng: -111.8910, state: "UT" }, "Minneapolis, MN": { lat: 44.9778, lng: -93.2650, state: "MN" },
  "Milwaukee, WI": { lat: 43.0389, lng: -87.9065, state: "WI" }, "Pittsburgh, PA": { lat: 40.4406, lng: -79.9959, state: "PA" },
  "Buffalo, NY": { lat: 42.8864, lng: -78.8784, state: "NY" }, "Cincinnati, OH": { lat: 39.1031, lng: -84.5120, state: "OH" },
  "Birmingham, AL": { lat: 33.5186, lng: -86.8104, state: "AL" }, "Mobile, AL": { lat: 30.6954, lng: -88.0399, state: "AL" },
  "Jackson, MS": { lat: 32.2988, lng: -90.1848, state: "MS" }, "Little Rock, AR": { lat: 34.7465, lng: -92.2896, state: "AR" },
  "Wichita, KS": { lat: 37.6872, lng: -97.3301, state: "KS" }, "Omaha, NE": { lat: 41.2565, lng: -95.9345, state: "NE" },
};
const CITY_NAMES = Object.keys(US_CITIES).sort();
const TRUCK_TYPES = [
  { label: "Dry Van (53')", mpg: 6.5, cpm: 2.20 },
  { label: "Flatbed",       mpg: 6.0, cpm: 2.35 },
  { label: "Reefer (Refrigerated)", mpg: 5.5, cpm: 2.55 },
  { label: "Tanker",        mpg: 5.8, cpm: 2.40 },
  { label: "LTL / Partial", mpg: 7.0, cpm: 1.85 },
  { label: "Hotshot",       mpg: 10.0, cpm: 1.45 },
];
const DIESEL_PRICE = 3.89;
const TOLL_STATES: Record<string, number> = { NY: 0.22, NJ: 0.18, PA: 0.14, OH: 0.08, IL: 0.12, FL: 0.09, TX: 0.06, OK: 0.07, KS: 0.05, CO: 0.04 };

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function minsToHHMM(mins: number) { return `${Math.floor(mins / 60)}h ${mins % 60}m`; }

export default function RouteCalculator() {
  const [origin, setOrigin]           = useState("Houston, TX");
  const [destination, setDestination] = useState("Dallas, TX");
  const [truckTypeIdx, setTruckTypeIdx] = useState(0);
  const [weight, setWeight]           = useState("42000");
  const [stops, setStops]             = useState<string[]>([]);
  const [newStop, setNewStop]         = useState("");
  const [calculated, setCalculated]   = useState(false);
  const truck = TRUCK_TYPES[truckTypeIdx];

  const result = useMemo(() => {
    if (!calculated) return null;
    const waypoints = [origin, ...stops, destination];
    let totalDist = 0;
    const segments: { from: string; to: string; miles: number }[] = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = US_CITIES[waypoints[i]], b = US_CITIES[waypoints[i + 1]];
      if (!a || !b) continue;
      const road = haversineDistance(a.lat, a.lng, b.lat, b.lng) * 1.22;
      segments.push({ from: waypoints[i], to: waypoints[i + 1], miles: Math.round(road) });
      totalDist += road;
    }
    totalDist = Math.round(totalDist);
    const fuelGallons    = totalDist / truck.mpg;
    const fuelCost       = fuelGallons * DIESEL_PRICE;
    const driveMinutes   = Math.round((totalDist / 60) * 60);
    const driveDays      = Math.ceil(driveMinutes / (11 * 60));
    const states         = new Set(waypoints.map(w => US_CITIES[w]?.state).filter(Boolean));
    let tollCost = 0;
    states.forEach(state => { tollCost += (TOLL_STATES[state!] || 0.03) * totalDist / states.size; });
    const totalCost      = fuelCost + tollCost + (totalDist * truck.cpm * 0.15);
    const revenueTarget  = totalDist * (truck.cpm * 1.25);
    return { totalDist, fuelGallons: Math.round(fuelGallons), fuelCost, driveMinutes, driveDays, tollCost, totalCost, revenueTarget, segments };
  }, [calculated, origin, destination, stops, truck]);

  const addStop = () => {
    if (newStop && US_CITIES[newStop] && !stops.includes(newStop)) { setStops(s => [...s, newStop]); setNewStop(""); }
  };

  const InputCls = "w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Route & Distance Calculator</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Calculate mileage, drive time, fuel cost, and tolls for any US lane</p>
        </div>
        <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/25 text-[11px]">{Object.keys(US_CITIES).length}+ US Cities</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Input Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2"><Route className="h-4 w-4 text-blue-400" /> Route Setup</p>

            <div>
              <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Origin</label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-2 h-3.5 w-3.5 text-emerald-500" />
                <select className={`${InputCls} pl-8`} value={origin} onChange={e => { setOrigin(e.target.value); setCalculated(false); }}>
                  {CITY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {stops.map((stop, i) => (
              <div key={i}>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Stop {i + 1}</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-2.5 top-2 h-3.5 w-3.5 text-amber-500" />
                    <input className={`${InputCls} pl-8 bg-muted`} value={stop} readOnly />
                  </div>
                  <button onClick={() => setStops(s => s.filter((_, j) => j !== i))} className="text-xs text-red-400/60 hover:text-red-400 px-2.5 rounded-lg border border-border hover:border-red-500/30 transition-colors">✕</button>
                </div>
              </div>
            ))}

            <div>
              <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Add Stop (optional)</label>
              <div className="flex gap-2">
                <select className={`flex-1 ${InputCls}`} value={newStop} onChange={e => setNewStop(e.target.value)}>
                  <option value="">Select city…</option>
                  {CITY_NAMES.filter(c => c !== origin && c !== destination && !stops.includes(c)).map(c => <option key={c}>{c}</option>)}
                </select>
                <Button size="sm" variant="outline" onClick={addStop} className="text-xs h-8 border-border">+ Add</Button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Destination</label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-2 h-3.5 w-3.5 text-red-500" />
                <select className={`${InputCls} pl-8`} value={destination} onChange={e => { setDestination(e.target.value); setCalculated(false); }}>
                  {CITY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Truck Type</label>
                <select className={InputCls} value={truckTypeIdx} onChange={e => { setTruckTypeIdx(parseInt(e.target.value)); setCalculated(false); }}>
                  {TRUCK_TYPES.map((t, i) => <option key={i} value={i}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1.5">Load Weight (lbs)</label>
                <input type="number" className={InputCls} value={weight} onChange={e => setWeight(e.target.value)} />
              </div>
            </div>

            <div className="rounded-xl bg-muted/40 border border-border/50 px-3 py-2.5 text-[11px] text-muted-foreground">
              Avg diesel: <strong className="text-foreground">${DIESEL_PRICE}/gal</strong> · MPG: <strong className="text-foreground">{truck.mpg}</strong> · CPM: <strong className="text-foreground">${truck.cpm}/mi</strong>
            </div>

            <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white text-sm h-10 rounded-xl shadow-lg shadow-blue-500/25"
              onClick={() => setCalculated(true)} disabled={origin === destination}>
              <Navigation className="h-4 w-4 mr-2" /> Calculate Route
            </Button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-3 space-y-4">
          {!result ? (
            <div className="rounded-xl border border-border bg-card flex flex-col items-center justify-center py-20 gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
                <Navigation className="h-8 w-8 text-blue-400" />
              </div>
              <p className="text-sm font-semibold text-foreground">Configure your route and click Calculate</p>
              <p className="text-xs text-muted-foreground text-center max-w-xs">Select an origin and destination, choose your truck type, then get instant mileage, ETA, fuel cost, and toll estimates.</p>
            </div>
          ) : (
            <>
              {/* Main metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Total Distance", value: `${result.totalDist.toLocaleString()} mi`, icon: Route,   col: "text-blue-400",   grad: "from-blue-500/10",   border: "border-blue-500/15"   },
                  { label: "Drive Time",     value: minsToHHMM(result.driveMinutes),          icon: Clock,   col: "text-violet-400", grad: "from-violet-500/10", border: "border-violet-500/15" },
                  { label: "Fuel Cost",      value: `$${result.fuelCost.toFixed(0)}`,         icon: Fuel,    col: "text-orange-400", grad: "from-orange-500/10", border: "border-orange-500/15" },
                  { label: "HOS Days",       value: `${result.driveDays} day${result.driveDays > 1 ? "s" : ""}`, icon: Truck, col: "text-teal-400", grad: "from-teal-500/10", border: "border-teal-500/15" },
                ].map(m => (
                  <div key={m.label} className={`rounded-xl border ${m.border} bg-gradient-to-br ${m.grad} to-transparent p-3.5`}>
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2">
                      <m.icon className={`h-3.5 w-3.5 ${m.col}`} />
                    </div>
                    <p className="text-[10px] text-muted-foreground">{m.label}</p>
                    <p className="text-lg font-black text-foreground mt-0.5">{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Cost breakdown */}
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <DollarSign className="h-4 w-4 text-emerald-400" /> Cost & Revenue Analysis
                </p>
                <div className="grid gap-3 sm:grid-cols-3 mb-4">
                  <div className="rounded-xl border border-orange-500/20 bg-orange-500/8 p-3.5">
                    <p className="text-[11px] text-orange-400 font-medium">Fuel Cost</p>
                    <p className="text-lg font-black text-orange-400">${result.fuelCost.toFixed(2)}</p>
                    <p className="text-[10px] text-orange-400/60">{result.fuelGallons} gal @ ${DIESEL_PRICE}/gal</p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                    <p className="text-[11px] text-muted-foreground font-medium">Est. Tolls</p>
                    <p className="text-lg font-black text-foreground">${result.tollCost.toFixed(2)}</p>
                    <p className="text-[10px] text-muted-foreground/60">Based on states crossed</p>
                  </div>
                  <div className="rounded-xl border border-red-500/20 bg-red-500/8 p-3.5">
                    <p className="text-[11px] text-red-400 font-medium">Total Trip Cost</p>
                    <p className="text-lg font-black text-red-400">${result.totalCost.toFixed(2)}</p>
                    <p className="text-[10px] text-red-400/60">Fuel + tolls + variable</p>
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-emerald-400">Suggested Rate Target</p>
                    <p className="text-[11px] text-emerald-400/70">${truck.cpm}/mi × 1.25 margin</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-400">${result.revenueTarget.toFixed(0)}</p>
                    <p className="text-[11px] text-emerald-400/70">${(result.revenueTarget / result.totalDist).toFixed(2)}/mile</p>
                  </div>
                </div>
              </div>

              {/* Segments */}
              {result.segments.length > 1 && (
                <div className="rounded-xl border border-border bg-card p-5">
                  <p className="text-sm font-semibold text-foreground mb-4">Route Segments</p>
                  <div className="space-y-2">
                    {result.segments.map((seg, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-xl bg-muted/30 px-4 py-2.5">
                        <span className="text-[10px] font-bold text-muted-foreground w-5">{i + 1}</span>
                        <MapPin className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <span className="text-xs font-medium text-foreground flex-1">{seg.from}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-xs font-medium text-foreground flex-1">{seg.to}</span>
                        <Badge className="text-[10px] bg-blue-500/15 text-blue-400 border-blue-500/25 ml-2">{seg.miles.toLocaleString()} mi</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* HOS Warning */}
              {result.driveDays > 1 && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4 flex items-start gap-3">
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-amber-400">Multi-Day Trip — HOS Planning Required</p>
                    <p className="text-[11px] text-amber-400/70 mt-0.5">
                      This route requires {result.driveDays} driving days under 49 CFR §395 (11-hr limit). Plan mandatory 10-hr off-duty breaks. Use FreightLink HOS module to log daily.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
