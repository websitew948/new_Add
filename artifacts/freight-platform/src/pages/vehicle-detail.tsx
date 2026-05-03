import { Link, useParams } from "wouter";
import { useGetVehicle, useListTachometerReadings, useGetVehicleTachometerSummary, getGetVehicleQueryKey, getListTachometerReadingsQueryKey, getGetVehicleTachometerSummaryQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Truck, Gauge, Fuel, Thermometer } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  active:         { label: "Active",          cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  in_transit:     { label: "In Transit",      cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"         },
  maintenance:    { label: "Maintenance",     cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"      },
  inactive:       { label: "Inactive",        cls: "bg-white/5 text-white/40 border-white/10"                },
  out_of_service: { label: "Out of Service",  cls: "bg-red-500/15 text-red-400 border-red-500/25"            },
};

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const vehicleId = Number(id);

  const { data: vehicle, isLoading } = useGetVehicle(vehicleId, { query: { enabled: !!vehicleId, queryKey: getGetVehicleQueryKey(vehicleId) } });
  const { data: readings } = useListTachometerReadings({ vehicleId }, { query: { enabled: !!vehicleId, queryKey: getListTachometerReadingsQueryKey({ vehicleId }) } });
  const { data: summary  } = useGetVehicleTachometerSummary(vehicleId, { query: { enabled: !!vehicleId, queryKey: getGetVehicleTachometerSummaryQueryKey(vehicleId) } });

  if (isLoading) return (
    <div className="space-y-4 max-w-3xl">
      <Skeleton className="h-8 w-48 bg-white/5" />
      <Skeleton className="h-40 w-full bg-white/5" />
    </div>
  );

  if (!vehicle) return (
    <div className="flex flex-col items-center justify-center py-16">
      <p className="text-sm text-muted-foreground">Vehicle not found</p>
      <Button asChild variant="outline" size="sm" className="mt-3 text-xs border-border">
        <Link href="/vehicles">Back to Vehicles</Link>
      </Button>
    </div>
  );

  const v = vehicle as any;
  const readingList = Array.isArray(readings) ? readings : [];
  const s = summary as any;
  const cfg = STATUS_CFG[v.status] || { label: v.status, cls: "bg-white/5 text-white/40 border-white/10" };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
          <Link href="/vehicles"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-base font-bold text-foreground">{v.year} {v.make} {v.model}</h1>
          <p className="text-xs text-muted-foreground">VIN: {v.vin || "—"}</p>
        </div>
        <Badge className={`text-[11px] border ${cfg.cls}`}>{cfg.label}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Truck className="h-4 w-4 text-orange-400" />
            <p className="text-sm font-semibold text-foreground">Vehicle Info</p>
          </div>
          <div className="space-y-2">
            {[
              ["License Plate",  `${v.licensePlate || "—"}${v.licensePlateState ? ` (${v.licensePlateState})` : ""}`],
              ["Color",          v.color],
              ["Type",           v.truckType],
              ["Fuel",           v.fuelType],
              ["GVW",            v.grossWeight ? `${Number(v.grossWeight).toLocaleString()} lbs` : null],
              ["Mileage",        v.currentMileage ? `${Number(v.currentMileage).toLocaleString()} mi` : null],
              ["USDOT",          v.usdotNumber],
              ["Insurance Exp",  v.insuranceExpiry],
              ["Inspection Due", v.annualInspectionDue],
            ].map(([k, val]) => val ? (
              <div key={k as string} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{k}</span>
                <span className="text-foreground/80 font-medium">{val}</span>
              </div>
            ) : null)}
          </div>
        </div>

        {s && (
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground mb-4">Tachometer Summary</p>
            <div className="grid grid-cols-2 gap-2">
              {s.avgSpeed !== undefined && (
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/8 p-3 text-center">
                  <Gauge className="mx-auto h-4 w-4 text-blue-400 mb-1" />
                  <div className="text-sm font-black text-blue-400">{Math.round(s.avgSpeed)}</div>
                  <div className="text-[11px] text-blue-400/70">Avg MPH</div>
                </div>
              )}
              {s.maxSpeed !== undefined && (
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/8 p-3 text-center">
                  <Gauge className="mx-auto h-4 w-4 text-orange-400 mb-1" />
                  <div className="text-sm font-black text-orange-400">{s.maxSpeed}</div>
                  <div className="text-[11px] text-orange-400/70">Max MPH</div>
                </div>
              )}
              {s.avgFuelLevel !== undefined && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3 text-center">
                  <Fuel className="mx-auto h-4 w-4 text-emerald-400 mb-1" />
                  <div className="text-sm font-black text-emerald-400">{Math.round(s.avgFuelLevel)}%</div>
                  <div className="text-[11px] text-emerald-400/70">Avg Fuel</div>
                </div>
              )}
              {s.avgEngineTemp !== undefined && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/8 p-3 text-center">
                  <Thermometer className="mx-auto h-4 w-4 text-red-400 mb-1" />
                  <div className="text-sm font-black text-red-400">{Math.round(s.avgEngineTemp)}°F</div>
                  <div className="text-[11px] text-red-400/70">Avg Temp</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {readingList.length > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">Recent Tachometer Readings</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Time","Odometer","Speed","RPM","Fuel","Eng Temp"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {readingList.slice(0, 10).map((r: any) => (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-2.5 text-[11px] text-muted-foreground">{r.recordedAt ? new Date(r.recordedAt).toLocaleString() : "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.odometer ? `${Number(r.odometer).toLocaleString()} mi` : "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.speed ? `${r.speed} mph` : "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.rpm || "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.fuelLevel ? `${r.fuelLevel}%` : "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.engineTemp ? `${r.engineTemp}°F` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
