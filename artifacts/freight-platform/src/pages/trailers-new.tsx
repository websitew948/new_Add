import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateTrailer, getListTrailersQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TrailersNew() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit, setValue } = useForm<any>({
    defaultValues: { trailerType: "Dry Van", licensePlateState: "TX" },
  });

  const createMutation = useCreateTrailer({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListTrailersQueryKey() });
        toast({ title: "Trailer added successfully" });
        setLocation("/trailers");
      },
      onError: (err: any) => toast({ title: "Failed to add trailer", description: err?.data?.message || err?.message, variant: "destructive" }),
    },
  });

  const onSubmit = (values: any) => {
    const payload: any = { trailerNumber: values.trailerNumber, trailerType: values.trailerType || "Dry Van" };
    if (values.length) payload.length = Number(values.length);
    if (values.capacity) payload.capacity = Number(values.capacity);
    if (values.licensePlate) payload.licensePlate = values.licensePlate;
    if (values.licensePlateState) payload.licensePlateState = values.licensePlateState;
    if (values.year) payload.year = Number(values.year);
    createMutation.mutate({ data: payload });
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
          <Link href="/trailers"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div>
          <h1 className="text-base font-bold text-foreground">Add Trailer</h1>
          <p className="text-xs text-muted-foreground">Register a new trailer</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <p className="text-xs font-semibold text-foreground">Trailer Details</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Trailer Number *</Label><Input {...register("trailerNumber", { required: true })} placeholder="TRL-001" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Year</Label><Input {...register("year")} type="number" placeholder="2020" className="h-8 text-xs" /></div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Trailer Type</Label>
            <Select defaultValue="Dry Van" onValueChange={v => setValue("trailerType", v)}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Dry Van","Refrigerated","Flatbed","Step Deck","Lowboy","Tanker","Container"].map(t => (
                  <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Length (ft)</Label><Input {...register("length")} type="number" placeholder="53" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Capacity (lbs)</Label><Input {...register("capacity")} type="number" placeholder="45000" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">License Plate</Label><Input {...register("licensePlate")} placeholder="TRL-001-TX" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">State</Label><Input {...register("licensePlateState")} defaultValue="TX" maxLength={2} className="h-8 text-xs" /></div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Adding…" : "Add Trailer"}
          </Button>
          <Button type="button" variant="outline" size="sm" className="text-xs border-border" asChild>
            <Link href="/trailers">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
