import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListTachometerReadings, useCreateTachometerReading, useListVehicles, getListTachometerReadingsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Gauge, Thermometer, Fuel } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

export default function Tachometer() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [vehicleFilter, setVehicleFilter] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, setValue, reset } = useForm<any>();

  const { data: readings, isLoading } = useListTachometerReadings(
    vehicleFilter ? { vehicleId: vehicleFilter } : {},
    { query: { queryKey: getListTachometerReadingsQueryKey(vehicleFilter ? { vehicleId: vehicleFilter } : {}) } }
  );
  const { data: vehicles } = useListVehicles();

  const createMutation = useCreateTachometerReading({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListTachometerReadingsQueryKey() });
        toast({ title: "Reading recorded" });
        setOpen(false);
        reset();
      },
      onError: (err: any) => toast({ title: "Failed to record reading", description: err?.message, variant: "destructive" }),
    },
  });

  const onSubmit = (values: any) => {
    const payload: any = { vehicleId: Number(values.vehicleId) };
    if (values.odometer) payload.odometer = Number(values.odometer);
    if (values.speed) payload.speed = Number(values.speed);
    if (values.rpm) payload.rpm = Number(values.rpm);
    if (values.fuelLevel) payload.fuelLevel = Number(values.fuelLevel);
    if (values.engineTemp) payload.engineTemp = Number(values.engineTemp);
    if (values.latitude) payload.latitude = values.latitude;
    if (values.longitude) payload.longitude = values.longitude;
    createMutation.mutate({ data: payload });
  };

  const list = (readings as any)?.data || [];
  const vehicleList = (vehicles as any)?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Tachometer</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Vehicle telemetry and diagnostics</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
              <Plus className="h-3.5 w-3.5" /> Add Reading
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm">Record Tachometer Reading</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Vehicle *</Label>
                <Select onValueChange={v => setValue("vehicleId", v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicleList.map((v: any) => (
                      <SelectItem key={v.id} value={String(v.id)} className="text-xs">
                        {v.year} {v.make} {v.model} — {v.licensePlate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs text-muted-foreground">Odometer (mi)</Label><Input {...register("odometer")} type="number" placeholder="245000" className="h-8 text-xs" /></div>
                <div className="space-y-1"><Label className="text-xs text-muted-foreground">Speed (mph)</Label><Input {...register("speed")} type="number" placeholder="65" className="h-8 text-xs" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs text-muted-foreground">RPM</Label><Input {...register("rpm")} type="number" placeholder="1800" className="h-8 text-xs" /></div>
                <div className="space-y-1"><Label className="text-xs text-muted-foreground">Fuel Level (%)</Label><Input {...register("fuelLevel")} type="number" min="0" max="100" placeholder="75" className="h-8 text-xs" /></div>
              </div>
              <div className="space-y-1"><Label className="text-xs text-muted-foreground">Engine Temp (°F)</Label><Input {...register("engineTemp")} type="number" placeholder="195" className="h-8 text-xs" /></div>
              <Button type="submit" size="sm" className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Recording…" : "Record Reading"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 items-center">
        <Label className="text-xs text-muted-foreground shrink-0">Filter by vehicle:</Label>
        <Select value={vehicleFilter ? String(vehicleFilter) : "all"} onValueChange={v => setVehicleFilter(v === "all" ? undefined : Number(v))}>
          <SelectTrigger className="h-8 text-xs w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All Vehicles</SelectItem>
            {vehicleList.map((v: any) => (
              <SelectItem key={v.id} value={String(v.id)} className="text-xs">{v.year} {v.make} {v.model}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="space-y-2 p-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-10 w-full bg-white/5" />)}</div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Gauge className="h-8 w-8 text-white/10 mb-2" />
            <p className="text-xs text-muted-foreground">No tachometer readings yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Vehicle","Time","Odometer","Speed","RPM","Fuel","Eng Temp"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((r: any) => (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-2.5">
                      <span className="text-xs font-semibold text-foreground/80">#{r.vehicleId}</span>
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-muted-foreground">
                      {r.recordedAt ? new Date(r.recordedAt).toLocaleString() : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">
                      {r.odometer ? `${Number(r.odometer).toLocaleString()} mi` : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-semibold ${r.speed > 75 ? "text-red-400" : "text-foreground/70"}`}>
                        {r.speed ? `${r.speed} mph` : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground/70">{r.rpm ? Number(r.rpm).toLocaleString() : "—"}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1">
                        <Fuel className="h-3 w-3 text-muted-foreground/40" />
                        <span className={`text-xs ${r.fuelLevel < 20 ? "text-red-400 font-semibold" : "text-foreground/70"}`}>
                          {r.fuelLevel !== null && r.fuelLevel !== undefined ? `${r.fuelLevel}%` : "—"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1">
                        <Thermometer className="h-3 w-3 text-muted-foreground/40" />
                        <span className={`text-xs ${r.engineTemp > 220 ? "text-red-400 font-semibold" : "text-foreground/70"}`}>
                          {r.engineTemp ? `${r.engineTemp}°F` : "—"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
