import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListSubscriptions, useCreateSubscription, useCancelSubscription, useListCompanies, getListSubscriptionsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, CreditCard, CheckCircle, XCircle, AlertTriangle, Users, Truck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

const PLAN_PRICES: Record<string, string> = {
  basic: "$500/mo", professional: "$1,000/mo", enterprise: "$2,500/mo",
};
const PLAN_LABELS: Record<string, string> = {
  basic: "Basic", professional: "Professional", enterprise: "Enterprise",
};
const PLAN_CFG: Record<string, { cls: string }> = {
  basic:        { cls: "bg-white/5 text-white/40 border-white/10"                },
  professional: { cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"         },
  enterprise:   { cls: "bg-violet-500/15 text-violet-400 border-violet-500/25"   },
};
const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  active:    { label: "Active",    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  cancelled: { label: "Cancelled", cls: "bg-red-500/15 text-red-400 border-red-500/25"             },
  expired:   { label: "Expired",   cls: "bg-white/5 text-white/40 border-white/10"                 },
  trial:     { label: "Trial",     cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"       },
};
const PLAN_FEATURES: Record<string, { drivers: string; features: string[] }> = {
  basic:        { drivers: "Up to 10 drivers & vehicles",  features: ["Unlimited loads","Basic tracking","Email support"] },
  professional: { drivers: "Up to 50 drivers & vehicles",  features: ["Unlimited loads","Real-time tracking","AI Assistant","Biometric ID","Priority support"] },
  enterprise:   { drivers: "Unlimited drivers & vehicles", features: ["Unlimited loads","Advanced analytics","API access","Custom integration","24/7 support"] },
};

export default function Subscriptions() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const { setValue, handleSubmit, watch } = useForm<any>({ defaultValues: { plan: "professional" } });

  const { data: subscriptions, isLoading } = useListSubscriptions();
  const { data: companies } = useListCompanies();

  const createMutation = useCreateSubscription({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() });
        toast({ title: "Subscription created", description: "New subscription added successfully." });
        setOpen(false);
      },
      onError: (err: any) => toast({ title: "Failed to create subscription", description: err?.message, variant: "destructive" }),
    },
  });

  const cancelMutation = useCancelSubscription({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListSubscriptionsQueryKey() });
        toast({ title: "Subscription cancelled" });
        setCancelingId(null);
      },
      onError: (err: any) => { toast({ title: "Cancel failed", description: err?.message, variant: "destructive" }); setCancelingId(null); },
    },
  });

  const onSubmit = (values: any) => {
    if (!values.companyId || !values.plan) {
      toast({ title: "Missing info", description: "Select a company and plan.", variant: "destructive" });
      return;
    }
    const planRates: Record<string, number> = { basic: 500, professional: 1000, enterprise: 2500 };
    const maxMap: Record<string, number> = { basic: 10, professional: 50, enterprise: 9999 };
    createMutation.mutate({ data: {
      companyId: Number(values.companyId), plan: values.plan,
      startDate: new Date().toISOString().split("T")[0],
    }});
  };

  const list = (subscriptions as any)?.data || [];
  const companyList = (companies as any)?.data || [];
  const selectedPlan = watch("plan") || "professional";
  const activeCount = list.filter((s: any) => s.status === "active").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Subscriptions</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{activeCount} active subscription{activeCount !== 1 ? "s" : ""}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
              <Plus className="h-3.5 w-3.5" /> New Subscription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm">Create Subscription</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Company *</Label>
                <Select onValueChange={v => setValue("companyId", v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select company" /></SelectTrigger>
                  <SelectContent>
                    {companyList.map((c: any) => (
                      <SelectItem key={c.id} value={String(c.id)} className="text-xs">{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Plan *</Label>
                <div className="grid gap-2">
                  {["basic","professional","enterprise"].map(plan => (
                    <button key={plan} type="button" onClick={() => setValue("plan", plan)}
                      className={`rounded-xl border-2 p-3 text-left transition-all ${selectedPlan === plan ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30" : "border-border hover:border-border/80 bg-white/2"}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-foreground">{PLAN_LABELS[plan]}</span>
                        <span className="text-xs font-bold text-blue-400">{PLAN_PRICES[plan]}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />{PLAN_FEATURES[plan].drivers}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" size="sm" className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating…" : "Create Subscription"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Plan cards overview */}
      <div className="grid gap-3 sm:grid-cols-3">
        {["basic","professional","enterprise"].map(plan => {
          const count = list.filter((s: any) => s.plan === plan && s.status === "active").length;
          const cfg   = PLAN_CFG[plan];
          return (
            <div key={plan} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-2">
                <Badge className={`text-[10px] border ${cfg.cls}`}>{PLAN_LABELS[plan]}</Badge>
                <span className="text-xs font-bold text-muted-foreground">{PLAN_PRICES[plan]}</span>
              </div>
              <p className="text-xl font-black text-foreground">{count}</p>
              <p className="text-[11px] text-muted-foreground">active subscription{count !== 1 ? "s" : ""}</p>
              <div className="mt-2.5 space-y-1">
                {PLAN_FEATURES[plan].features.slice(0, 3).map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <CheckCircle className="h-2.5 w-2.5 text-emerald-400 shrink-0" />{f}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subscriptions list */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-28 w-full bg-white/5" />)}</div>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-border bg-card flex flex-col items-center justify-center py-12">
          <CreditCard className="h-8 w-8 text-white/10 mb-2" />
          <p className="text-xs text-muted-foreground mb-3">No subscriptions yet</p>
          <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-sm shadow-blue-500/20" onClick={() => setOpen(true)}>
            Add First Subscription
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s: any) => {
            const pc = PLAN_CFG[s.plan] || PLAN_CFG.basic;
            const sc = STATUS_CFG[s.status] || { label: s.status, cls: "bg-white/5 text-white/40 border-white/10" };
            return (
              <div key={s.id} className={`rounded-xl border border-border bg-card p-4 ${s.status !== "active" ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                      <Badge className={`text-[10px] border ${pc.cls}`}>{PLAN_LABELS[s.plan] || s.plan}</Badge>
                      <Badge className={`text-[10px] border ${sc.cls}`}>{sc.label}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-foreground/80">{s.companyName || `Company #${s.companyId}`}</p>
                  </div>
                  <p className="text-sm font-black text-emerald-400 shrink-0">{PLAN_PRICES[s.plan] || `$${s.monthlyRate}/mo`}</p>
                </div>
                <div className="space-y-1.5 mb-3">
                  {s.nextBillingDate && s.status === "active" && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <CreditCard className="h-3 w-3 shrink-0" />
                      Next billing: {new Date(s.nextBillingDate).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Users className="h-3 w-3 shrink-0" />
                    {s.maxDrivers && s.maxDrivers === 9999 ? "Unlimited" : s.maxDrivers} drivers
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Truck className="h-3 w-3 shrink-0" />
                    {s.maxVehicles && s.maxVehicles === 9999 ? "Unlimited" : s.maxVehicles} vehicles
                  </div>
                  {s.startDate && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60">
                      Started: {new Date(s.startDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                {s.status === "active" && (
                  <Button variant="outline" size="sm"
                    className="w-full h-7 text-[11px] text-red-400/70 border-red-500/20 hover:bg-red-500/8 hover:text-red-400 gap-1"
                    onClick={() => { if (window.confirm(`Cancel subscription for "${s.companyName || "this company"}"?`)) { setCancelingId(s.id); cancelMutation.mutate({ id: s.id }); } }}
                    disabled={cancelMutation.isPending && cancelingId === s.id}>
                    <XCircle className="h-3 w-3" />
                    {cancelMutation.isPending && cancelingId === s.id ? "Cancelling…" : "Cancel Subscription"}
                  </Button>
                )}
                {s.status === "cancelled" && (
                  <div className="flex items-center gap-1.5 text-[11px] text-red-400/60 justify-center py-1">
                    <AlertTriangle className="h-3 w-3" />Subscription cancelled
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
