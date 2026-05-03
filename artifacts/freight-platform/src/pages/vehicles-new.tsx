import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateVehicle, getListVehiclesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function VehiclesNew() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit, setValue } = useForm<any>({
    defaultValues: { licensePlateState: "TX", fuelType: "Diesel", truckType: "Semi-Truck" },
  });

  const createMutation = useCreateVehicle({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListVehiclesQueryKey() });
        toast({ title: "Vehicle added successfully" });
        setLocation("/vehicles");
      },
      onError: (err: any) => toast({ title: "Failed to add vehicle", description: err?.data?.message || err?.message, variant: "destructive" }),
    },
  });

  const onSubmit = (values: any) => {
    const payload: any = {
      make: values.make, model: values.model, year: Number(values.year),
      vin: values.vin, licensePlate: values.licensePlate,
      licensePlateState: values.licensePlateState || "TX",
      truckType: values.truckType || "Semi-Truck",
      fuelType: values.fuelType || "Diesel",
    };
    if (values.color) payload.color = values.color;
    if (values.grossWeight) payload.grossWeight = Number(values.grossWeight);
    if (values.currentMileage) payload.currentMileage = Number(values.currentMileage);
    if (values.insuranceExpiry) payload.insuranceExpiry = values.insuranceExpiry;
    if (values.registrationExpiry) payload.registrationExpiry = values.registrationExpiry;
    createMutation.mutate({ data: payload });
  };

  const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <p className="text-xs font-semibold text-foreground">{title}</p>
      {children}
    </div>
  );

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
          <Link href="/vehicles"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div>
          <h1 className="text-base font-bold text-foreground">Add Vehicle</h1>
          <p className="text-xs text-muted-foreground">Register a new vehicle to the fleet</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <SectionCard title="Vehicle Details">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Make *</Label><Input {...register("make", { required: true })} placeholder="Kenworth" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Model *</Label><Input {...register("model", { required: true })} placeholder="T680" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Year *</Label><Input {...register("year", { required: true })} type="number" placeholder="2022" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">VIN *</Label><Input {...register("vin", { required: true })} placeholder="1XKWDB0X4NJ123456" className="h-8 text-xs font-mono" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Color</Label><Input {...register("color")} placeholder="White" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Truck Type</Label>
              <Select defaultValue="Semi-Truck" onValueChange={v => setValue("truckType", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Semi-Truck","Box Truck","Flatbed","Tanker","Dump Truck","Pickup"].map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Fuel Type</Label>
              <Select defaultValue="Diesel" onValueChange={v => setValue("fuelType", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Diesel","Gasoline","Electric","Hybrid","CNG","LNG"].map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Gross Weight (lbs)</Label><Input {...register("grossWeight")} type="number" placeholder="80000" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Current Mileage</Label><Input {...register("currentMileage")} type="number" placeholder="245000" className="h-8 text-xs" /></div>
          </div>
        </SectionCard>

        <SectionCard title="Registration & Insurance">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">License Plate *</Label><Input {...register("licensePlate", { required: true })} placeholder="TX-LONE-01" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">State</Label><Input {...register("licensePlateState")} defaultValue="TX" maxLength={2} className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Insurance Expiry</Label><Input {...register("insuranceExpiry")} type="date" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Registration Expiry</Label><Input {...register("registrationExpiry")} type="date" className="h-8 text-xs" /></div>
          </div>
        </SectionCard>

        <div className="flex gap-2">
          <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Adding…" : "Add Vehicle"}
          </Button>
          <Button type="button" variant="outline" size="sm" className="text-xs border-border" asChild>
            <Link href="/vehicles">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
