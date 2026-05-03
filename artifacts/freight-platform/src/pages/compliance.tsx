import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, XCircle, ShieldCheck, Truck, Users, Clock, FileWarning } from "lucide-react";

function fetchCompliance() {
  return fetch("/api/compliance/dashboard", { headers: { Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` } }).then(r => r.json());
}

function ScoreGauge({ score }: { score: number }) {
  const col   = score >= 80 ? "text-emerald-400" : score >= 60 ? "text-amber-400" : "text-red-400";
  const ring  = score >= 80 ? "border-emerald-500/30 bg-emerald-500/8" : score >= 60 ? "border-amber-500/30 bg-amber-500/8" : "border-red-500/30 bg-red-500/8";
  const label = score >= 80 ? "GOOD" : score >= 60 ? "FAIR" : "CRITICAL";
  const pct   = Math.min(100, score);
  const barColor = score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className={`flex flex-col items-center justify-center rounded-2xl border-2 p-8 ${ring}`}>
      <span className={`text-6xl font-black ${col}`}>{score}</span>
      <span className="text-xs text-muted-foreground mt-1">/ 100</span>
      <div className="w-24 mt-3">
        <div className="h-1.5 w-full rounded-full bg-white/8">
          <div className={`h-1.5 rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <span className={`mt-3 text-xs font-black tracking-widest ${col}`}>{label}</span>
      <span className="text-[11px] text-muted-foreground mt-1">DOT Compliance Score</span>
    </div>
  );
}

function AlertList({ items, variant }: { items: string[]; variant: "critical" | "warning" }) {
  if (items.length === 0) return (
    <div className="flex items-center gap-2 rounded-xl bg-emerald-500/8 border border-emerald-500/20 px-3 py-2.5 text-xs text-emerald-400">
      <CheckCircle2 className="h-3.5 w-3.5" /> All clear — no issues
    </div>
  );
  return (
    <div className="space-y-1.5">
      {items.map((alert, i) => (
        <div key={i} className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
          variant === "critical"
            ? "bg-red-500/10 border border-red-500/20 text-red-400"
            : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
        }`}>
          {variant === "critical"
            ? <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            : <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
          {alert}
        </div>
      ))}
    </div>
  );
}

function ComplianceRow({ label, value, critical, warning }: { label: string; value: number | undefined; critical?: boolean; warning?: boolean }) {
  const v = value ?? 0;
  const cls = critical && v > 0 ? "text-red-400" : warning && v > 0 ? "text-amber-400" : "text-foreground/70";
  return (
    <div className={`flex items-center justify-between rounded-xl px-3 py-2 transition-colors ${v > 0 && critical ? "bg-red-500/8 border border-red-500/15" : v > 0 && warning ? "bg-amber-500/8 border border-amber-500/15" : "bg-muted/30 border border-transparent"}`}>
      <span className="text-[11px] text-foreground/70">{label}</span>
      <span className={`text-xs font-bold ${cls}`}>{value ?? "—"}</span>
    </div>
  );
}

export default function Compliance() {
  const { data, isLoading } = useQuery({ queryKey: ["compliance"], queryFn: fetchCompliance, refetchInterval: 60000 });
  const d = data as any;

  const csaBasics = [
    { name: "Unsafe Driving",        score: 28, threshold: 65, description: "Speeding, improper lane change, reckless driving" },
    { name: "HOS Compliance",        score: 12, threshold: 65, description: "Hours of service violations" },
    { name: "Driver Fitness",        score: 5,  threshold: 80, description: "CDL, medical certificate violations" },
    { name: "Controlled Substances", score: 0,  threshold: 80, description: "Drug & alcohol violations" },
    { name: "Vehicle Maintenance",   score: 19, threshold: 80, description: "Vehicle defects, DVIR violations" },
    { name: "Hazardous Materials",   score: 0,  threshold: 80, description: "HazMat handling violations" },
    { name: "Crash Indicator",       score: 8,  threshold: 65, description: "DOT recordable crashes" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-base font-bold text-foreground">DOT / FMCSA Compliance</h1>
        <p className="text-xs text-muted-foreground mt-0.5">49 CFR Parts 390-399 — real-time compliance monitoring</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Score */}
        <div className="rounded-xl border border-border bg-card p-4">
          {isLoading ? <Skeleton className="h-52 w-full bg-white/5" /> : <ScoreGauge score={d?.complianceScore ?? 100} />}
        </div>

        {/* Critical Alerts */}
        <div className="rounded-xl border border-red-500/20 bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="h-4 w-4 text-red-400" />
            <p className="text-sm font-semibold text-red-400">Critical Alerts ({d?.criticalAlerts?.length ?? 0})</p>
          </div>
          {isLoading ? <Skeleton className="h-20 w-full bg-white/5" /> : <AlertList items={d?.criticalAlerts ?? []} variant="critical" />}
        </div>

        {/* Warning Alerts */}
        <div className="rounded-xl border border-amber-500/20 bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <p className="text-sm font-semibold text-amber-400">Warnings ({d?.warningAlerts?.length ?? 0})</p>
          </div>
          {isLoading ? <Skeleton className="h-20 w-full bg-white/5" /> : <AlertList items={d?.warningAlerts ?? []} variant="warning" />}
        </div>
      </div>

      {/* CSA BASICS */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-5">
          <ShieldCheck className="h-4 w-4 text-blue-400" />
          <div>
            <p className="text-sm font-semibold text-foreground">CSA BASIC Scores</p>
            <p className="text-[11px] text-muted-foreground">Compliance, Safety, Accountability — Behavior Analysis & Safety Improvement Categories</p>
          </div>
        </div>
        <div className="space-y-4">
          {csaBasics.map((basic) => {
            const pct  = Math.min(100, (basic.score / basic.threshold) * 100);
            const over = basic.score >= basic.threshold;
            return (
              <div key={basic.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="text-xs font-semibold text-foreground">{basic.name}</span>
                    <span className="ml-2 text-[11px] text-muted-foreground">{basic.description}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-black ${over ? "text-red-400" : "text-emerald-400"}`}>{basic.score}</span>
                    <span className="text-[11px] text-muted-foreground/50">/ {basic.threshold}</span>
                    <Badge className={`text-[9px] border ${over ? "bg-red-500/15 text-red-400 border-red-500/25" : "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"}`}>
                      {over ? "ALERT" : "OK"}
                    </Badge>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden">
                  <div className={`h-2 rounded-full transition-all ${over ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver & Vehicle Status */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Driver Compliance */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Driver Compliance</p>
          </div>
          {isLoading ? (
            <div className="space-y-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-8 w-full bg-white/5" />)}</div>
          ) : (
            <div className="space-y-1.5">
              <ComplianceRow label="Total Active Drivers"             value={d?.drivers?.total} />
              <ComplianceRow label="Expired CDL"                      value={d?.drivers?.expiredCdl}      critical />
              <ComplianceRow label="CDL Expiring (30 days)"           value={d?.drivers?.expiringCdl}     warning />
              <ComplianceRow label="Expired Medical Certificate"      value={d?.drivers?.expiredMedical}  critical />
              <ComplianceRow label="Medical Cert Expiring (30 days)"  value={d?.drivers?.expiringMedical} warning />
              <ComplianceRow label="Drug Test Overdue"                value={d?.drivers?.drugTestDue}     critical />
              <ComplianceRow label="Background Check Due"             value={d?.drivers?.bgCheckDue}      warning />
            </div>
          )}
        </div>

        {/* Vehicle Compliance */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Truck className="h-4 w-4 text-orange-400" />
            <p className="text-sm font-semibold text-foreground">Vehicle Compliance</p>
          </div>
          {isLoading ? (
            <div className="space-y-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-8 w-full bg-white/5" />)}</div>
          ) : (
            <div className="space-y-1.5">
              <ComplianceRow label="Total Active Vehicles"                value={d?.vehicles?.total} />
              <ComplianceRow label="Annual Inspection Overdue"             value={d?.vehicles?.annualInspectionDue}  critical />
              <ComplianceRow label="Annual Inspection Due (30 days)"       value={d?.vehicles?.annualInspectionSoon} warning />
              <ComplianceRow label="Expired Insurance"                     value={d?.vehicles?.expiredInsurance}     critical />
              <ComplianceRow label="Insurance Expiring (30 days)"          value={d?.vehicles?.expiringInsurance}    warning />
              <ComplianceRow label="Expired Registration"                  value={d?.vehicles?.expiredRegistration}  critical />
              <ComplianceRow label="Registration Expiring (30 days)"       value={d?.vehicles?.expiringRegistration} warning />
            </div>
          )}
        </div>
      </div>

      {/* HOS, DVIR, Regulations */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">HOS Status</p>
          </div>
          <div className="space-y-1.5">
            <ComplianceRow label="HOS Violations (all time)" value={d?.hos?.violations} critical />
          </div>
          <p className="text-[11px] text-muted-foreground/60 mt-3">49 CFR §395 — Max 11 hrs driving, 14-hr window, 70-hr/8-day cycle</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileWarning className="h-4 w-4 text-violet-400" />
            <p className="text-sm font-semibold text-foreground">DVIR Status</p>
          </div>
          <div className="space-y-1.5">
            <ComplianceRow label="Reports with Defects" value={d?.dvir?.defectsFound} warning />
          </div>
          <p className="text-[11px] text-muted-foreground/60 mt-3">49 CFR §396.11 — Pre/Post-trip inspections required daily</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <p className="text-sm font-semibold text-foreground">Regulatory References</p>
          </div>
          <div className="space-y-1.5">
            {[
              "49 CFR Part 382 — Drug & Alcohol",
              "49 CFR Part 383 — CDL Requirements",
              "49 CFR Part 391 — Driver Qualifications",
              "49 CFR Part 393 — Parts & Accessories",
              "49 CFR Part 395 — Hours of Service",
              "49 CFR Part 396 — Inspection & Repair",
            ].map(ref => (
              <div key={ref} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="h-1 w-1 rounded-full bg-blue-400 shrink-0" />
                {ref}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
