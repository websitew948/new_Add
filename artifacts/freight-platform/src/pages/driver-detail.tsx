import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDriver, useUpdateDriverBiometrics, getGetDriverQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Fingerprint, Scan, CheckCircle, XCircle, Phone, Mail, MapPin, Calendar, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  on_duty:     { label: "On Duty",     cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  off_duty:    { label: "Off Duty",    cls: "bg-white/5 text-white/40 border-white/10"                 },
  in_transit:  { label: "In Transit",  cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"          },
  sleeper:     { label: "Sleeper",     cls: "bg-violet-500/15 text-violet-400 border-violet-500/25"    },
  unavailable: { label: "Unavailable", cls: "bg-red-500/15 text-red-400 border-red-500/25"             },
};

export default function DriverDetail() {
  const { id }   = useParams<{ id: string }>();
  const qc        = useQueryClient();
  const { toast } = useToast();
  const driverId  = Number(id);

  const { data: driver, isLoading } = useGetDriver(driverId, { query: { enabled: !!driverId, queryKey: getGetDriverQueryKey(driverId) } });

  const biometricsMutation = useUpdateDriverBiometrics({
    mutation: {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetDriverQueryKey(driverId) }); toast({ title: "Biometrics updated" }); },
      onError: (err: any) => toast({ title: "Failed to update biometrics", description: err?.message, variant: "destructive" }),
    },
  });

  if (isLoading) return (
    <div className="space-y-4 max-w-2xl">
      <Skeleton className="h-8 w-48 bg-white/5" />
      <Skeleton className="h-40 w-full bg-white/5" />
      <Skeleton className="h-32 w-full bg-white/5" />
    </div>
  );

  if (!driver) return (
    <div className="flex flex-col items-center justify-center py-16">
      <p className="text-sm text-muted-foreground">Driver not found</p>
      <Button asChild variant="outline" size="sm" className="mt-3 text-xs border-border">
        <Link href="/drivers">Back to Drivers</Link>
      </Button>
    </div>
  );

  const d   = driver as any;
  const cfg = STATUS_CFG[d.status] || { label: d.status, cls: "bg-white/5 text-white/40 border-white/10" };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
          <Link href="/drivers"><ArrowLeft className="h-3.5 w-3.5" /> Back</Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-base font-bold text-foreground">{d.firstName} {d.lastName}</h1>
          <p className="text-xs text-muted-foreground">Driver ID #{d.id}</p>
        </div>
        <Badge className={`text-[11px] border ${cfg.cls}`}>{cfg.label}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Contact */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Phone className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Contact</p>
          </div>
          <div className="space-y-2">
            {d.phone && (
              <div className="flex items-center gap-2 text-xs text-foreground/70">
                <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />{d.phone}
              </div>
            )}
            {d.email && (
              <div className="flex items-center gap-2 text-xs text-foreground/70">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />{d.email}
              </div>
            )}
            {d.address && (
              <div className="flex items-center gap-2 text-xs text-foreground/70">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />{d.address}
              </div>
            )}
            {d.dateOfBirth && (
              <div className="flex items-center gap-2 text-xs text-foreground/70">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />DOB: {new Date(d.dateOfBirth).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>

        {/* CDL License */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <p className="text-sm font-semibold text-foreground">CDL License</p>
          </div>
          <div className="space-y-2">
            {[
              ["Number",       d.licenseNumber],
              ["Class",        d.licenseClass ? `Class ${d.licenseClass}` : null],
              ["State",        d.licenseState],
              ["Expires",      d.licenseExpiry ? new Date(d.licenseExpiry).toLocaleDateString() : null],
              ["Medical Card", d.medicalCardExpiry ? new Date(d.medicalCardExpiry).toLocaleDateString() : null],
            ].map(([k, val]) => val ? (
              <div key={k as string} className="flex justify-between text-xs">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono text-foreground/80">{val}</span>
              </div>
            ) : null)}
          </div>
        </div>
      </div>

      {/* Biometric Verification */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Fingerprint className="h-4 w-4 text-violet-400" />
          <p className="text-sm font-semibold text-foreground">Biometric Verification</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Face ID",     icon: Scan,         field: "hasFaceId",    has: d.hasFaceId    },
            { label: "Fingerprint", icon: Fingerprint,  field: "hasFingerprint",has: d.hasFingerprint},
          ].map(b => (
            <div key={b.field} className={`rounded-xl border p-4 text-center transition-colors ${b.has ? "border-emerald-500/25 bg-emerald-500/5" : "border-border bg-muted/20"}`}>
              <b.icon className={`mx-auto h-8 w-8 mb-2 ${b.has ? "text-emerald-400" : "text-white/15"}`} />
              <p className="text-xs font-semibold text-foreground">{b.label}</p>
              <p className={`text-[11px] mt-0.5 ${b.has ? "text-emerald-400" : "text-muted-foreground/60"}`}>
                {b.has ? "Registered" : "Not registered"}
              </p>
              <Button size="sm"
                className={`mt-3 h-6 text-[11px] px-3 ${b.has ? "border border-border bg-transparent text-muted-foreground hover:text-foreground" : "bg-blue-500 hover:bg-blue-600 text-white"}`}
                onClick={() => biometricsMutation.mutate({ id: driverId, data: { [b.field]: !b.has } as any })}
                disabled={biometricsMutation.isPending}>
                {b.has ? "Remove" : "Register"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground mb-4">Certifications & Endorsements</p>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "HazMat Certified", has: d.hazmatCertified },
            { label: "TWIC Card",        has: d.twicCard        },
          ].map(cert => (
            <div key={cert.label} className="flex items-center gap-2 text-xs">
              {cert.has
                ? <CheckCircle className="h-4 w-4 text-emerald-400" />
                : <XCircle className="h-4 w-4 text-white/15" />
              }
              <span className={cert.has ? "text-foreground/80" : "text-muted-foreground/50"}>{cert.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
