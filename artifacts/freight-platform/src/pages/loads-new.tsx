import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateLoad, getListLoadsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoadsNew() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit, setValue } = useForm<any>();

  const createMutation = useCreateLoad({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListLoadsQueryKey() });
        toast({ title: "Load created successfully" });
        setLocation("/loads");
      },
      onError: (err: any) => toast({ title: "Failed to create load", description: err?.data?.message || err?.message, variant: "destructive" }),
    },
  });

  const onSubmit = (values: any) => {
    const payload: any = {
      originCity: values.originCity, originState: values.originState,
      destinationCity: values.destinationCity, destinationState: values.destinationState,
      commodity: values.commodity, notes: values.notes,
    };
    if (values.pickupDate) payload.pickupDate = values.pickupDate;
    if (values.deliveryDate) payload.deliveryDate = values.deliveryDate;
    if (values.weight) payload.weight = Number(values.weight);
    if (values.rate) payload.rate = Number(values.rate);
    if (values.miles) payload.miles = Number(values.miles);
    if (values.loadType) payload.loadType = values.loadType;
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
          <Link href="/loads"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div>
          <h1 className="text-base font-bold text-foreground">New Load</h1>
          <p className="text-xs text-muted-foreground">Create a new freight load</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <SectionCard title="Origin & Destination">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Origin City *</Label><Input {...register("originCity", { required: true })} placeholder="Houston" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Origin State *</Label><Input {...register("originState", { required: true })} placeholder="TX" maxLength={2} className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Destination City *</Label><Input {...register("destinationCity", { required: true })} placeholder="Dallas" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Destination State *</Label><Input {...register("destinationState", { required: true })} placeholder="TX" maxLength={2} className="h-8 text-xs" /></div>
          </div>
        </SectionCard>

        <SectionCard title="Load Details">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Commodity</Label><Input {...register("commodity")} placeholder="Electronics, Steel, etc." className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Weight (lbs)</Label><Input {...register("weight")} type="number" placeholder="42000" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Rate ($)</Label><Input {...register("rate")} type="number" step="0.01" placeholder="3200" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Miles</Label><Input {...register("miles")} type="number" placeholder="243" className="h-8 text-xs" /></div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Load Type</Label>
              <Select onValueChange={v => setValue("loadType", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {["FTL","LTL","Partial","Hotshot","Intermodal"].map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Pickup Date</Label><Input {...register("pickupDate")} type="date" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Delivery Date</Label><Input {...register("deliveryDate")} type="date" className="h-8 text-xs" /></div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Notes</Label>
            <Textarea {...register("notes")} placeholder="Special instructions, hazmat info, etc." className="text-xs min-h-[60px]" />
          </div>
        </SectionCard>

        <div className="flex gap-2">
          <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating…" : "Create Load"}
          </Button>
          <Button type="button" variant="outline" size="sm" className="text-xs border-border" asChild>
            <Link href="/loads">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
