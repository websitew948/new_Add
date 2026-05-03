import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateDriver, getListDriversQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DriversNew() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit, setValue } = useForm<any>({
    defaultValues: { licenseClass: "A", licenseState: "TX", hazmatCertified: false, twicCard: false },
  });

  const createMutation = useCreateDriver({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDriversQueryKey() });
        toast({ title: "Driver added successfully" });
        setLocation("/drivers");
      },
      onError: (err: any) => toast({ title: "Failed to add driver", description: err?.data?.message || err?.message, variant: "destructive" }),
    },
  });

  const onSubmit = (values: any) => {
    const payload: any = {
      firstName: values.firstName, lastName: values.lastName,
      phone: values.phone, email: values.email,
      licenseNumber: values.licenseNumber, licenseClass: values.licenseClass || "A",
      licenseState: values.licenseState || "TX",
      hazmatCertified: !!values.hazmatCertified, twicCard: !!values.twicCard,
    };
    if (values.licenseExpiry) payload.licenseExpiry = values.licenseExpiry;
    if (values.dateOfBirth) payload.dateOfBirth = values.dateOfBirth;
    if (values.medicalCardExpiry) payload.medicalCardExpiry = values.medicalCardExpiry;
    if (values.address) payload.address = values.address;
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
          <Link href="/drivers"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div>
          <h1 className="text-base font-bold text-foreground">Add Driver</h1>
          <p className="text-xs text-muted-foreground">Register a new driver to the fleet</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <SectionCard title="Personal Information">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">First Name *</Label><Input {...register("firstName", { required: true })} placeholder="Carlos" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Last Name *</Label><Input {...register("lastName", { required: true })} placeholder="Martinez" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Phone *</Label><Input {...register("phone", { required: true })} placeholder="713-555-1001" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Email</Label><Input {...register("email")} type="email" placeholder="driver@company.com" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Date of Birth</Label><Input {...register("dateOfBirth")} type="date" className="h-8 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Address</Label><Input {...register("address")} placeholder="1234 Main St, Houston, TX" className="h-8 text-xs" /></div>
          </div>
        </SectionCard>

        <SectionCard title="CDL License">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1 col-span-2"><Label className="text-xs text-muted-foreground">License Number *</Label><Input {...register("licenseNumber", { required: true })} placeholder="TX-CDL-001234" className="h-8 text-xs" /></div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Class</Label>
              <Select defaultValue="A" onValueChange={v => setValue("licenseClass", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="A" className="text-xs">Class A</SelectItem>
                  <SelectItem value="B" className="text-xs">Class B</SelectItem>
                  <SelectItem value="C" className="text-xs">Class C</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">State</Label><Input {...register("licenseState")} defaultValue="TX" maxLength={2} className="h-8 text-xs" /></div>
            <div className="space-y-1 col-span-2"><Label className="text-xs text-muted-foreground">Expiry Date</Label><Input {...register("licenseExpiry")} type="date" className="h-8 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs text-muted-foreground">Medical Card Expiry</Label><Input {...register("medicalCardExpiry")} type="date" className="h-8 text-xs" /></div>
          </div>
        </SectionCard>

        <SectionCard title="Certifications">
          <div className="flex items-center gap-2">
            <Checkbox id="hazmat" onCheckedChange={v => setValue("hazmatCertified", !!v)} />
            <Label htmlFor="hazmat" className="text-xs cursor-pointer text-foreground/80">HazMat Certified</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="twic" onCheckedChange={v => setValue("twicCard", !!v)} />
            <Label htmlFor="twic" className="text-xs cursor-pointer text-foreground/80">TWIC Card</Label>
          </div>
        </SectionCard>

        <div className="flex gap-2">
          <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Adding…" : "Add Driver"}
          </Button>
          <Button type="button" variant="outline" size="sm" className="text-xs border-border" asChild>
            <Link href="/drivers">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
