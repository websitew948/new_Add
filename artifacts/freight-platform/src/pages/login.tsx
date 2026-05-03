import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, AlertCircle, ArrowRight, Lock, Shield, Globe, Activity, Zap, Star } from "lucide-react";

const schema = z.object({
  email:    z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(1, "Şifre gereklidir"),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const login = useMutation({
    mutationFn: async (values: FormData) => {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || data?.error || "E-posta veya şifre hatalı");
      return data;
    },
    onSuccess: (data: any) => {
      setAuth(data.token, data.user);
      setLocation("/dashboard");
    },
    onError: (err: any) => setError(err?.message || "E-posta veya şifre hatalı"),
  });

  const onSubmit = (values: FormData) => {
    setError(null);
    login.mutate(values);
  };

  const fillDemo = () => {
    setValue("email", "admin@biterlogistics.com");
    setValue("password", "password");
  };

  return (
    <div className="flex min-h-screen bg-[#040610]">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col w-[420px] shrink-0 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.06) 40%, rgba(59,130,246,0.05) 100%)" }} />
        <div className="absolute inset-0 dot-grid opacity-50" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)" }} />

        <div className="relative z-10 flex flex-col h-full p-10">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 mb-16">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 4px 20px rgba(99,102,241,0.5)" }}>
              <Truck className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-white tracking-wider">BITERLOGISTICS</p>
              <p className="text-[9px] text-white/30 tracking-widest uppercase mt-0.5">Global Freight Platform</p>
            </div>
          </Link>

          {/* Hero text */}
          <div className="mb-10">
            <h2 className="text-3xl font-black text-white leading-tight mb-3">
              Dünyayı Taşıyan<br />
              <span className="gradient-text">Lojistik OS</span>
            </h2>
            <p className="text-sm text-white/40 leading-relaxed">
              Dispatch, uyumluluk, bankacılık ve kripto ödemeler — tüm operasyonunuz tek panelde.
            </p>
          </div>

          {/* Trust badges */}
          <div className="space-y-3 mb-10">
            {[
              { icon: Shield,   text: "SOC 2 Type II Uyumlu",    color: "text-indigo-400", bg: "bg-indigo-500/10" },
              { icon: Globe,    text: "150+ ülkede aktif",        color: "text-emerald-400", bg: "bg-emerald-500/10" },
              { icon: Activity, text: "%99.9 uptime garantisi",   color: "text-blue-400",   bg: "bg-blue-500/10"   },
              { icon: Zap,      text: "Anlık bildirimler & AI",   color: "text-amber-400",  bg: "bg-amber-500/10"  },
            ].map(({ icon: Icon, text, color, bg }) => (
              <div key={text} className="flex items-center gap-3">
                <div className={`h-7 w-7 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`h-3.5 w-3.5 ${color}`} />
                </div>
                <span className="text-xs text-white/50">{text}</span>
              </div>
            ))}
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 mt-auto">
            {[
              { v: "12,400+", l: "Aktif Taşıyıcı" },
              { v: "$4.8B+",  l: "Taşınan Yük"    },
              { v: "98.7%",   l: "Zamanında"       },
              { v: "$0",      l: "Broker Ücreti"   },
            ].map(s => (
              <div key={s.l} className="glass-card rounded-xl p-3.5 border border-white/5">
                <p className="text-lg font-black gradient-text-blue">{s.v}</p>
                <p className="text-[10px] text-white/30 mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center px-5 py-12 relative">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 70% 40%, rgba(99,102,241,0.04) 0%, transparent 60%)" }} />
        <div className="relative z-10 w-full max-w-sm">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              <Truck className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-black text-white">Giriş Yap</h1>
            <p className="text-sm text-white/40 mt-1">Hesabınıza güvenli erişim sağlayın</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/8 px-4 py-3 text-xs text-red-400 mb-5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-white/50">E-posta</Label>
              <Input
                {...register("email")}
                type="email"
                placeholder="siz@sirket.com"
                className="h-11 text-sm text-white placeholder:text-white/20 rounded-xl"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              />
              {errors.email && <p className="text-[11px] text-red-400">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-white/50">Şifre</Label>
              <Input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                className="h-11 text-sm text-white placeholder:text-white/20 rounded-xl"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              />
              {errors.password && <p className="text-[11px] text-red-400">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="w-full h-11 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 btn-primary disabled:opacity-50"
            >
              {login.isPending
                ? <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Giriş yapılıyor…</span>
                : <><Lock className="h-3.5 w-3.5" />Güvenli Giriş</>}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5 space-y-4">
            <p className="text-center text-[11px] text-white/30">
              Hesabınız yok mu?{" "}
              <Link href="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold">
                Üyelik Oluştur →
              </Link>
            </p>

            <button
              onClick={fillDemo}
              className="w-full rounded-xl border border-indigo-500/20 p-4 text-left hover:border-indigo-500/35 transition-all"
              style={{ background: "rgba(99,102,241,0.06)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Star className="h-3.5 w-3.5 text-indigo-400" />
                <p className="text-[11px] font-bold text-indigo-300">Demo Hesabı — Tıkla, Otomatik Doldur</p>
              </div>
              <div className="font-mono text-[11px] text-white/40 space-y-0.5">
                <p>admin@biterlogistics.com</p>
                <p>password</p>
              </div>
            </button>
          </div>

          <p className="mt-6 text-center text-[11px] text-white/15">
            <Link href="/" className="hover:text-white/40 transition-colors">← Ana Sayfaya Dön</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
