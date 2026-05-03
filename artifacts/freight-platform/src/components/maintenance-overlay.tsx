import { useEffect, useState } from "react";
import { Wrench, RefreshCw, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

interface MaintenanceState {
  enabled: boolean;
  message: string;
  eta: string;
  startedAt: string | null;
}

export function MaintenanceOverlay() {
  const { user, token } = useAuth();
  const [state, setState] = useState<MaintenanceState | null>(null);
  const [checking, setChecking] = useState(true);
  const [dots, setDots] = useState(".");

  useEffect(() => {
    let iv: ReturnType<typeof setInterval>;

    const check = async () => {
      try {
        const resp = await fetch("/api/system/maintenance");
        const data = await resp.json();
        setState(data);
      } catch {
        // network error — don't block the app
        setState({ enabled: false, message: "", eta: "", startedAt: null });
      } finally {
        setChecking(false);
      }
    };

    check();
    // re-check every 60s
    iv = setInterval(check, 60_000);
    return () => clearInterval(iv);
  }, []);

  // animated dots
  useEffect(() => {
    if (!state?.enabled) return;
    const iv = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 600);
    return () => clearInterval(iv);
  }, [state?.enabled]);

  if (checking || !state?.enabled) return null;
  // Admins bypass — also never block login/register/landing so admin can still log in
  if (user?.role === "admin") return null;
  const path = window.location.pathname;
  if (path === "/" || path === "/login" || path === "/register") return null;

  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#05080f] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-blue-600/8 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.012]" style={{
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }} />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-lg px-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-500/40">
            <Wrench className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-black tracking-tight">BITERLOGISTICS</span>
        </div>

        {/* Animated icon */}
        <div className="relative mb-8">
          <div className="h-28 w-28 rounded-full border-2 border-blue-500/20 flex items-center justify-center">
            <div className="h-20 w-20 rounded-full border border-blue-500/30 flex items-center justify-center">
              <Wrench className="h-10 w-10 text-blue-400 animate-spin" style={{ animationDuration: "3s" }} />
            </div>
          </div>
          <div className="absolute inset-0 rounded-full border border-blue-500/15 animate-ping" />
        </div>

        <h1 className="text-3xl font-black mb-3 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
          Bakım Modunda
        </h1>
        <p className="text-base text-white/60 mb-2 leading-relaxed">
          {state.message || "Sistem bakımı devam ediyor. Kısa süre içinde geri döneceğiz."}
        </p>
        {state.eta && (
          <div className="flex items-center gap-2 text-sm text-blue-400 mb-6">
            <Clock className="h-4 w-4" />
            Tahmini bitiş: <strong>{state.eta}</strong>
          </div>
        )}
        {state.startedAt && (
          <p className="text-xs text-white/25 mb-8">
            Başlangıç: {new Date(state.startedAt).toLocaleString("tr-TR")}
          </p>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-blue-500/15 bg-blue-500/5 px-5 py-3 text-sm text-blue-400">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: "2s" }} />
          Kontrol ediliyor{dots}
        </div>

        <Button
          onClick={() => window.location.reload()}
          variant="outline"
          size="sm"
          className="mt-6 text-xs border-white/10 hover:border-white/30 text-white/50 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Yenile
        </Button>
      </div>
    </div>
  );
}
