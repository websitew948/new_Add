import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateCompany, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CompaniesNew() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit } = useForm<any>({ defaultValues: { state: "TX" } });

  const createMutation = useCreateCompany({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        toast({ title: "Company added successfully" });
        setLocation("/companies");
      },
      onError: (err: any) => toast({ title: "Failed to add company", description: err?.data?.message || err?.message, variant: "destructive" }),
    },
  });

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
          <Link href="/companies"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div>
          <h1 className="text-base font-bold text-foreground">Add Company</h1>
          <p className="text-xs text-muted-foreground">Register a new carrier company</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(values => createMutation.mutate({ data: values }))} className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <p className="text-xs font-semibold text-foreground">Company Information</p>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Company Name *</Label>
            <Input {...register("name", { required: true })} placeholder="Lone Star Transport LLC" className="h-8 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">DOT Number</Label>
              <Input {...register("dotNumber")} placeholder="DOT-1234567" className="h-8 text-xs font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">MC Number</Label>
              <Input {...register("mcNumber")} placeholder="MC-987654" className="h-8 text-xs font-mono" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Phone</Label>
              <Input {...register("phone")} placeholder="713-555-0100" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Email</Label>
              <Input {...register("email")} type="email" placeholder="ops@company.com" className="h-8 text-xs" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Address</Label>
            <Input {...register("address")} placeholder="1800 Main St" className="h-8 text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1 col-span-1">
              <Label className="text-xs text-muted-foreground">City</Label>
              <Input {...register("city")} placeholder="Houston" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">State</Label>
              <Input {...register("state")} defaultValue="TX" maxLength={2} className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">ZIP</Label>
              <Input {...register("zip")} placeholder="77002" className="h-8 text-xs" />
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Adding…" : "Add Company"}
          </Button>
          <Button type="button" variant="outline" size="sm" className="text-xs border-border" asChild>
            <Link href="/companies">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
