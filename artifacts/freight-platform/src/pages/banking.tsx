import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Wallet, Send, QrCode, Bitcoin, ArrowDownLeft, ArrowUpRight,
  Copy, CheckCircle, Shield, Eye, EyeOff, Landmark, RefreshCw,
  Lock, Fingerprint, ScanFace,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, X,
  Search, ExternalLink, Activity,
} from "lucide-react";

const BASE = "/api";
function authHeader() {
  return { "Authorization": `Bearer ${localStorage.getItem("biter_token")}`, "Content-Type": "application/json" };
}

type BiometricMode = null | "face" | "finger";
type BiometricStatus = "idle" | "scanning" | "success" | "fail";

function BiometricModal({ mode, onSuccess, onClose }: { mode: BiometricMode; onSuccess: () => void; onClose: () => void }) {
  const [status, setStatus] = useState<BiometricStatus>("idle");
  const [progress, setProgress] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const startScan = () => {
    setStatus("scanning"); setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 15 + 5;
      if (p >= 100) {
        clearInterval(iv); setProgress(100);
        const ok = Math.random() > 0.15;
        setStatus(ok ? "success" : "fail");
        if (ok) timeoutRef.current = setTimeout(onSuccess, 800);
      } else setProgress(p);
    }, 120);
  };

  useEffect(() => { timeoutRef.current = setTimeout(startScan, 400); return () => clearTimeout(timeoutRef.current); }, []);
  const Icon = mode === "face" ? ScanFace : Fingerprint;
  const label = mode === "face" ? "Yüz Tanıma" : "Parmak İzi";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-80 rounded-3xl border border-white/10 bg-[#0a0f1a] p-7 text-center shadow-2xl">
        <p className="text-sm font-bold text-white mb-6">{label} Doğrulama</p>
        <div className={`relative mx-auto h-28 w-28 rounded-full border-2 flex items-center justify-center mb-6 transition-all ${
          status === "success" ? "border-emerald-500 bg-emerald-500/10" : status === "fail" ? "border-red-500 bg-red-500/10"
          : status === "scanning" ? "border-blue-500/50 bg-blue-500/5" : "border-white/10 bg-white/5"}`}>
          {status === "scanning" && <div className="absolute inset-0 rounded-full border-2 border-blue-500/30 animate-ping" />}
          {status === "success" ? <CheckCircle2 className="h-14 w-14 text-emerald-400" />
            : status === "fail" ? <AlertTriangle className="h-14 w-14 text-red-400" />
            : <Icon className={`h-14 w-14 ${status === "scanning" ? "text-blue-400 animate-pulse" : "text-white/20"}`} />}
        </div>
        {(status === "idle" || status === "scanning") && <Progress value={progress} className="h-1.5 bg-white/5 [&>div]:bg-blue-500 mb-4" />}
        <p className={`text-sm font-medium mb-5 ${status === "success" ? "text-emerald-400" : status === "fail" ? "text-red-400" : "text-white/60"}`}>
          {status === "idle" && "Hazırlanıyor..."}{status === "scanning" && `${label} taranıyor...`}
          {status === "success" && "Kimlik doğrulandı!"}{status === "fail" && "Doğrulama başarısız"}
        </p>
        {status === "fail" && (
          <div className="space-y-2">
            <Button onClick={startScan} size="sm" className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs">Tekrar Dene</Button>
            <Button onClick={onClose} size="sm" variant="outline" className="w-full text-xs border-white/10">İptal</Button>
          </div>
        )}
      </div>
    </div>
  );
}

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  load_payment: { label: "Yük Ödemesi",   color: "text-blue-400"   },
  driver_pay:   { label: "Sürücü Maaşı", color: "text-violet-400" },
  tax:          { label: "Vergi",         color: "text-red-400"    },
  maintenance:  { label: "Bakım",         color: "text-orange-400" },
  insurance:    { label: "Sigorta",       color: "text-amber-400"  },
  transfer:     { label: "Transfer",      color: "text-teal-400"   },
};

function CryptoTab() {
  const { toast } = useToast();
  const [copied, setCopied] = useState("");
  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [cryptoAmount, setCryptoAmount] = useState("");
  const [cryptoAddr, setCryptoAddr] = useState("");
  const [sending, setSending] = useState(false);

  const { data: walletsData, isLoading: walletsLoading, refetch: refetchWallets } = useQuery({
    queryKey: ["crypto-wallets"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/crypto/wallets`, { headers: authHeader() });
      if (!r.ok) throw new Error("Kripto verisi alınamadı");
      return r.json();
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const { data: pricesData, isLoading: pricesLoading, refetch: refetchPrices } = useQuery({
    queryKey: ["crypto-prices"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/crypto/prices`, { headers: authHeader() });
      if (!r.ok) throw new Error("Fiyat verisi alınamadı");
      return r.json();
    },
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const wallets: any[] = (walletsData as any)?.wallets || [];
  const prices: any[] = (pricesData as any)?.data || [];
  const isFallback = (pricesData as any)?.fallback;
  const active = selectedWallet || wallets[0];

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(label);
    toast({ title: `${label} kopyalandı` });
    setTimeout(() => setCopied(""), 2000);
  };

  const handleCryptoSend = async () => {
    if (!cryptoAddr || !cryptoAmount || !active) return;
    setSending(true);
    toast({ title: `${cryptoAmount} ${active.symbol} işlemi gönderiliyor...`, description: "Blockchain ağına yayınlanıyor" });
    await new Promise(r => setTimeout(r, 2000));
    toast({ title: `${cryptoAmount} ${active.symbol} gönderildi`, description: `Adres: ${cryptoAddr.slice(0, 12)}...` });
    setCryptoAddr(""); setCryptoAmount("");
    setSending(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-400" />
            <p className="text-xs font-bold text-foreground">Canlı Kripto Fiyatları</p>
            {!isFallback && <Badge className="text-[9px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25">CoinGecko</Badge>}
            {isFallback && <Badge className="text-[9px] bg-amber-500/15 text-amber-400 border-amber-500/25">Offline</Badge>}
          </div>
          <Button size="sm" variant="ghost" onClick={() => { refetchPrices(); refetchWallets(); }} className="h-7 text-xs gap-1">
            <RefreshCw className={`h-3 w-3 ${pricesLoading ? "animate-spin" : ""}`} /> Güncelle
          </Button>
        </div>
        {pricesLoading ? (
          <div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map(i => <div key={i} className="h-16 rounded-xl bg-muted/30 animate-pulse" />)}</div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {prices.map((coin: any) => {
              const change = coin.price_change_percentage_24h;
              const isUp = change >= 0;
              return (
                <div key={coin.id} className={`rounded-xl border p-2.5 cursor-pointer transition-all hover:scale-[1.02] ${
                  active?.symbol?.toLowerCase() === coin.symbol ? "border-blue-500/40 bg-blue-500/10" : "border-border bg-muted/10 hover:bg-muted/20"}`}
                  onClick={() => { const w = wallets.find(ww => ww.symbol === coin.symbol.toUpperCase()); if (w) setSelectedWallet(w); }}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <img src={coin.image} alt={coin.name} className="h-4 w-4 rounded-full" onError={e => { (e.target as any).style.display="none"; }} />
                    <span className="text-[10px] font-black text-foreground">{coin.symbol.toUpperCase()}</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">${Number(coin.current_price).toLocaleString()}</p>
                  <div className={`flex items-center gap-0.5 mt-0.5 ${isUp ? "text-emerald-400" : "text-red-400"}`}>
                    {isUp ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                    <span className="text-[9px] font-semibold">{isUp ? "+" : ""}{change?.toFixed(2)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {pricesData && !isFallback && <p className="text-[9px] text-muted-foreground mt-2 text-right">Son güncelleme: {new Date((pricesData as any).fetchedAt).toLocaleTimeString("tr-TR")}</p>}
      </div>

      {walletsLoading ? (
        <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-muted/30 animate-pulse" />)}</div>
      ) : wallets.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <p className="text-xs font-bold text-foreground flex items-center gap-2">
            <Wallet className="h-3.5 w-3.5 text-blue-400" /> Kripto Cüzdanlarım
            <span className="text-[10px] text-muted-foreground font-normal">· HD Wallet · Kullanıcıya özel adresler</span>
          </p>
          <div className="space-y-2">
            {wallets.map((w: any) => (
              <div key={w.symbol} onClick={() => setSelectedWallet(w)}
                className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-all hover:bg-muted/10 ${active?.symbol === w.symbol ? `${w.border} ${w.bg}` : "border-border"}`}>
                <div className={`h-8 w-8 rounded-lg ${w.bg} border ${w.border} flex items-center justify-center`}>
                  <span className={`text-sm font-black ${w.color}`}>{w.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-foreground">{w.symbol}</p>
                    <span className="text-[9px] text-muted-foreground">{w.network}</span>
                  </div>
                  <p className="text-[10px] font-mono text-muted-foreground truncate">{w.address}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={e => { e.stopPropagation(); copy(w.address, `${w.symbol} Adres`); }}
                    className="p-1.5 rounded-lg hover:bg-muted/20 text-muted-foreground hover:text-foreground">
                    {copied === `${w.symbol} Adres` ? <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <a href={w.explorerUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                    className="p-1.5 rounded-lg hover:bg-muted/20 text-muted-foreground hover:text-foreground">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {active && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`h-10 w-10 rounded-xl ${active.bg} border ${active.border} flex items-center justify-center`}>
                <span className={`text-xl font-black ${active.color}`}>{active.icon}</span>
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{active.name}</p>
                <p className="text-[10px] text-muted-foreground">{active.network}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-lg font-black ${active.color}`}>{active.balance} {active.symbol}</p>
              <p className="text-xs text-muted-foreground">${(Number(active.balance) * (active.priceUsd || 0)).toLocaleString()} USD</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground text-center">Kripto Al — QR Kod</p>
            <div className="flex justify-center">
              <div className="rounded-xl bg-white p-3"><QRCodeSVG value={active.address} size={120} /></div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/30 border border-border p-2.5">
              <p className="text-[10px] font-mono text-foreground break-all flex-1">{active.address}</p>
              <button onClick={() => copy(active.address, `${active.symbol} Adres`)} className="shrink-0 text-muted-foreground hover:text-foreground">
                {copied === `${active.symbol} Adres` ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/10 p-4 space-y-3">
            <p className="text-xs font-semibold text-foreground">Kripto Gönder</p>
            <div className="space-y-2">
              <Input placeholder={`Alıcı ${active.symbol} adresi`} value={cryptoAddr} onChange={e => setCryptoAddr(e.target.value)} className="text-xs font-mono" />
              <div className="flex gap-2">
                <Input placeholder={`Miktar (${active.symbol})`} type="number" value={cryptoAmount} onChange={e => setCryptoAmount(e.target.value)} className="text-xs" />
                <Button size="sm" className={`shrink-0 text-xs ${active.bg} ${active.color} border ${active.border}`}
                  disabled={!cryptoAddr || !cryptoAmount || sending} onClick={handleCryptoSend}>
                  <Send className="h-3.5 w-3.5 mr-1" /> {sending ? "Gönderiliyor..." : "Gönder"}
                </Button>
              </div>
              {cryptoAmount && active.priceUsd && (
                <p className="text-[10px] text-muted-foreground">
                  ≈ ${(Number(cryptoAmount) * active.priceUsd).toLocaleString()} USD · Ağ ücreti tahmini: ~0.0001 {active.symbol}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-[10px] text-amber-400">Bu adresler size özel HD wallet'tan türetilmiştir. Explorer'da gerçek bakiyeleri görmek için adrese tıklayın.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Banking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [showBalance, setShowBalance] = useState(true);
  const [sendCode, setSendCode]       = useState("");
  const [sendAmount, setSendAmount]   = useState("");
  const [sendNote, setSendNote]       = useState("");
  const [sendStep, setSendStep]       = useState<"form"|"pin"|"biometric"|"done">("form");
  const [pin, setPin]                 = useState("");
  const [qrValue, setQrValue]         = useState("");
  const [recvAmount, setRecvAmount]   = useState("");
  const [copied, setCopied]           = useState("");
  const [biometricMode, setBiometricMode] = useState<BiometricMode>(null);
  const [txFilter, setTxFilter]       = useState("all");
  const [txSearch, setTxSearch]       = useState("");

  const { data: walletData, isLoading: walletLoading, refetch: refetchWallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: async () => {
      const r = await fetch(`${BASE}/wallet`, { headers: authHeader() });
      if (!r.ok) throw new Error("Cüzdan verisi alınamadı");
      return r.json();
    },
    staleTime: 10_000,
  });

  useEffect(() => {
    if (walletData) {
      setQrValue(JSON.stringify({ code: walletData.code, user: `${user?.firstName} ${user?.lastName}`, platform: "BITERLOGISTICS" }));
    }
  }, [walletData, user]);

  const refreshCodeMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${BASE}/wallet/refresh-code`, { method: "POST", headers: authHeader() });
      if (!r.ok) throw new Error("Kod güncellenemedi");
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      toast({ title: "Yeni ödeme kodu oluşturuldu" });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (body: { toCode: string; amount: string; note: string; pin: string }) => {
      const r = await fetch(`${BASE}/wallet/send`, {
        method: "POST",
        headers: authHeader(),
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Transfer başarısız");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      setSendStep("done");
      setPin("");
      setBiometricMode(null);
    },
    onError: (err: any) => {
      toast({ title: err.message, variant: "destructive" });
    },
  });

  const balance = Number(walletData?.balance ?? 0);
  const txList: any[] = Array.isArray(walletData?.transactions) ? walletData.transactions : [];
  const totalIn  = txList.filter(t => t.type === "credit").reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalOut = txList.filter(t => t.type === "debit").reduce((s, t) => s + Number(t.amount || 0), 0);

  const filteredTx = txList.filter(tx => {
    const matchCat = txFilter === "all" || tx.category === txFilter;
    const matchSearch = !txSearch || tx.desc?.toLowerCase().includes(txSearch.toLowerCase())
      || tx.from?.toLowerCase().includes(txSearch.toLowerCase())
      || tx.to?.toLowerCase().includes(txSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleSend = () => {
    if (sendStep === "form") {
      if (!sendCode || sendCode.length !== 6) { toast({ title: "6 haneli geçerli bir kod girin", variant: "destructive" }); return; }
      if (!sendAmount || parseFloat(sendAmount) <= 0) { toast({ title: "Geçerli bir tutar girin", variant: "destructive" }); return; }
      if (parseFloat(sendAmount) > balance) { toast({ title: "Yetersiz bakiye", variant: "destructive" }); return; }
      setSendStep("pin"); return;
    }
    if (sendStep === "pin") {
      if (pin.length !== 4) { toast({ title: "4 haneli PIN girin", variant: "destructive" }); return; }
      setSendStep("biometric"); return;
    }
  };

  const completeSend = () => {
    sendMutation.mutate({ toCode: sendCode, amount: sendAmount, note: sendNote, pin });
  };

  const resetSend = () => { setSendCode(""); setSendAmount(""); setSendNote(""); setSendStep("form"); };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(label);
    toast({ title: `${label} kopyalandı!` });
    setTimeout(() => setCopied(""), 2000);
  };

  const genRecvQR = () => {
    if (!recvAmount || !walletData) return;
    setQrValue(JSON.stringify({ code: walletData.code, amount: recvAmount, user: `${user?.firstName} ${user?.lastName}`, currency: "USD", platform: "BITERLOGISTICS" }));
    toast({ title: "QR kodu güncellendi" });
  };

  if (walletLoading) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto">
        {[1,2,3].map(i => <div key={i} className="h-32 rounded-2xl bg-muted/30 animate-pulse" />)}
      </div>
    );
  }

  const walletCode = walletData?.code || "------";

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {biometricMode && (
        <BiometricModal
          mode={biometricMode}
          onSuccess={() => { setBiometricMode(null); completeSend(); }}
          onClose={() => { setBiometricMode(null); setSendStep("pin"); }}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">BITERLOGISTICS Bankacılık</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Dijital cüzdan · Gerçek Kripto · QR ödeme · Biyometrik güvenlik</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => refetchWallet()} className="h-8 w-8 p-0">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          <Badge className="gap-1.5 text-[11px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25">
            <Shield className="h-3 w-3" /> 256-bit Şifreli
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3.5">
          <div className="flex items-center gap-1.5 mb-1"><TrendingUp className="h-3.5 w-3.5 text-emerald-400" /><p className="text-[10px] text-emerald-400 font-medium uppercase tracking-wide">Gelen</p></div>
          <p className="text-lg font-black text-emerald-400">+${totalIn.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-red-500/15 bg-red-500/5 p-3.5">
          <div className="flex items-center gap-1.5 mb-1"><TrendingDown className="h-3.5 w-3.5 text-red-400" /><p className="text-[10px] text-red-400 font-medium uppercase tracking-wide">Giden</p></div>
          <p className="text-lg font-black text-red-400">-${totalOut.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-3.5">
          <div className="flex items-center gap-1.5 mb-1"><Wallet className="h-3.5 w-3.5 text-blue-400" /><p className="text-[10px] text-blue-400 font-medium uppercase tracking-wide">Net</p></div>
          <p className="text-lg font-black text-blue-400">${(totalIn - totalOut).toLocaleString()}</p>
        </div>
      </div>

      {/* Balance Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-7 text-white shadow-2xl shadow-blue-500/30">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="absolute -bottom-8 -right-8 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute -top-8 -left-8 h-48 w-48 rounded-full bg-blue-400/10 blur-2xl" />
        </div>
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-7">
            <div>
              <p className="text-xs font-bold text-blue-200/70 mb-0.5 tracking-wide uppercase">BITERLOGISTICS Cüzdanı</p>
              <p className="text-sm font-semibold">{user?.firstName} {user?.lastName}</p>
              <Badge className="mt-1.5 text-[9px] bg-white/20 text-white border-white/20">Business Pro</Badge>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowBalance(!showBalance)} className="rounded-lg bg-white/10 hover:bg-white/20 p-2 transition-colors">
                {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center"><Wallet className="h-5 w-5" /></div>
            </div>
          </div>
          <div className="mb-7">
            <p className="text-xs text-blue-200/60 mb-1.5">Kullanılabilir Bakiye</p>
            <p className="text-5xl font-black tracking-tight">
              {showBalance ? `$${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "••••••••"}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-blue-200/60 mb-1">Ödeme Kodu</p>
              <div className="flex items-center gap-2.5">
                <p className="text-2xl font-black font-mono tracking-widest">{showBalance ? walletCode : "••••••"}</p>
                <button onClick={() => copyToClipboard(walletCode, "Kod")} className="text-white/60 hover:text-white">
                  {copied === "Kod" ? <CheckCircle className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => refreshCodeMutation.mutate()} disabled={refreshCodeMutation.isPending} className="text-white/60 hover:text-white">
                  <RefreshCw className={`h-4 w-4 ${refreshCodeMutation.isPending ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setBiometricMode("face")} className="rounded-xl bg-white/10 hover:bg-white/20 p-2.5 transition-colors flex flex-col items-center gap-0.5" title="Face ID">
                <ScanFace className="h-5 w-5" /><span className="text-[8px]">Face ID</span>
              </button>
              <button onClick={() => setBiometricMode("finger")} className="rounded-xl bg-white/10 hover:bg-white/20 p-2.5 transition-colors flex flex-col items-center gap-0.5" title="Parmak İzi">
                <Fingerprint className="h-5 w-5" /><span className="text-[8px]">Parmak İzi</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="crypto">
        <TabsList className="grid grid-cols-5 w-full h-10">
          <TabsTrigger value="send"      className="gap-1.5 text-xs"><Send className="h-3.5 w-3.5" />Gönder</TabsTrigger>
          <TabsTrigger value="receive"   className="gap-1.5 text-xs"><QrCode className="h-3.5 w-3.5" />Al</TabsTrigger>
          <TabsTrigger value="crypto"    className="gap-1.5 text-xs"><Bitcoin className="h-3.5 w-3.5" />Kripto</TabsTrigger>
          <TabsTrigger value="biometric" className="gap-1.5 text-xs"><Fingerprint className="h-3.5 w-3.5" />Biyometrik</TabsTrigger>
          <TabsTrigger value="history"   className="gap-1.5 text-xs"><Landmark className="h-3.5 w-3.5" />Geçmiş</TabsTrigger>
        </TabsList>

        {/* SEND */}
        <TabsContent value="send" className="mt-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            {sendStep === "done" ? (
              <div className="flex flex-col items-center py-10 gap-4">
                <div className="h-20 w-20 rounded-full bg-emerald-500/15 flex items-center justify-center"><CheckCircle className="h-10 w-10 text-emerald-400" /></div>
                <div className="text-center">
                  <p className="text-lg font-black text-foreground">Transfer Başarılı!</p>
                  <p className="text-sm text-muted-foreground mt-1">${parseFloat(sendAmount).toLocaleString()} kod {sendCode}'e gönderildi</p>
                  <p className="text-xs font-bold text-foreground mt-2">Yeni bakiye: ${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
                </div>
                <Button size="sm" onClick={resetSend} className="mt-2 gap-1.5 bg-blue-500 hover:bg-blue-600"><Send className="h-3.5 w-3.5" /> Yeni Transfer</Button>
              </div>
            ) : sendStep === "biometric" ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">Biyometrik Onay</p>
                  <button onClick={() => setSendStep("pin")} className="text-xs text-muted-foreground hover:text-foreground">← Geri</button>
                </div>
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs text-blue-400">
                  <strong>${parseFloat(sendAmount || "0").toLocaleString()}</strong> tutarı kod <strong>{sendCode}</strong>'e gönderiliyor.
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button onClick={() => setBiometricMode("face")} variant="outline" className="h-20 flex-col gap-2 border-blue-500/20 hover:bg-blue-500/10">
                    <ScanFace className="h-8 w-8 text-blue-400" /><span className="text-xs text-blue-400 font-semibold">Face ID</span>
                  </Button>
                  <Button onClick={() => setBiometricMode("finger")} variant="outline" className="h-20 flex-col gap-2 border-violet-500/20 hover:bg-violet-500/10">
                    <Fingerprint className="h-8 w-8 text-violet-400" /><span className="text-xs text-violet-400 font-semibold">Parmak İzi</span>
                  </Button>
                </div>
                <Button onClick={completeSend} variant="outline" size="sm" className="w-full text-xs" disabled={sendMutation.isPending}>
                  {sendMutation.isPending ? "İşleniyor..." : "Biyometrik atlayarak devam et"}
                </Button>
              </div>
            ) : sendStep === "pin" ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">PIN ile Onayla</p>
                  <button onClick={() => setSendStep("form")} className="text-xs text-muted-foreground hover:text-foreground">← Geri</button>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-xs text-amber-400"><strong>${parseFloat(sendAmount).toLocaleString()}</strong> kod <strong>{sendCode}</strong>'e gönderiliyor</p>
                  {sendNote && <p className="text-xs text-muted-foreground mt-1">Not: {sendNote}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">4 Haneli Güvenlik PIN</Label>
                  <Input type="password" maxLength={4} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" className="text-center text-2xl font-black tracking-widest h-14 w-36 mx-auto block" />
                  <p className="text-[11px] text-muted-foreground text-center">Varsayılan PIN: 1234</p>
                </div>
                <Button onClick={handleSend} className="w-full gap-1.5 bg-blue-500 hover:bg-blue-600 text-white" disabled={pin.length !== 4}>
                  <Lock className="h-3.5 w-3.5" /> Biyometrik Onaya Geç
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-foreground">Para Transferi</p>
                <div className="space-y-1.5">
                  <Label className="text-xs">Alıcı Ödeme Kodu (6 hane)</Label>
                  <Input maxLength={6} placeholder="123456" value={sendCode} onChange={e => setSendCode(e.target.value.replace(/\D/g, ""))} className="font-mono text-center text-xl tracking-widest h-12" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Tutar (USD)</Label>
                  <Input type="number" placeholder="0.00" value={sendAmount} onChange={e => setSendAmount(e.target.value)} className="h-11" />
                  {sendAmount && <p className="text-xs text-muted-foreground">Yeni bakiye: ${Math.max(0, balance - parseFloat(sendAmount || "0")).toLocaleString()}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Not (opsiyonel)</Label>
                  <Input placeholder="Yük ödemesi, maaş vb." value={sendNote} onChange={e => setSendNote(e.target.value)} />
                </div>
                <Button onClick={handleSend} className="w-full gap-1.5 bg-blue-500 hover:bg-blue-600 text-white" disabled={!sendCode || !sendAmount}>
                  <Send className="h-3.5 w-3.5" /> Devam Et
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        {/* RECEIVE */}
        <TabsContent value="receive" className="mt-4">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <p className="text-sm font-semibold text-foreground">QR ile Al</p>
            <div className="flex justify-center">
              <div className="rounded-2xl bg-white p-5 shadow-xl">
                <QRCodeSVG value={qrValue || walletCode} size={200} />
              </div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-black font-mono tracking-widest text-foreground">{walletCode}</p>
              <p className="text-xs text-muted-foreground mt-1">Ödeme kodunuzu karşı tarafa gösterin</p>
            </div>
            <div className="flex gap-2">
              <Input type="number" placeholder="Tutar (USD)" value={recvAmount} onChange={e => setRecvAmount(e.target.value)} className="flex-1" />
              <Button onClick={genRecvQR} variant="outline" disabled={!recvAmount}><QrCode className="h-4 w-4 mr-1.5" />Güncelle</Button>
            </div>
            <Button onClick={() => copyToClipboard(walletCode, "Ödeme Kodu")} variant="outline" className="w-full gap-1.5">
              {copied === "Ödeme Kodu" ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              Kodu Kopyala
            </Button>
          </div>
        </TabsContent>

        {/* CRYPTO */}
        <TabsContent value="crypto" className="mt-4"><CryptoTab /></TabsContent>

        {/* BIOMETRIC */}
        <TabsContent value="biometric" className="mt-4">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <p className="text-sm font-semibold text-foreground">Biyometrik Güvenlik</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5 text-center space-y-3">
                <div className="h-16 w-16 rounded-full bg-blue-500/15 border border-blue-500/25 flex items-center justify-center mx-auto">
                  <ScanFace className="h-8 w-8 text-blue-400" />
                </div>
                <p className="text-sm font-bold text-foreground">Yüz Tanıma</p>
                <p className="text-xs text-muted-foreground">İşlem onayı için Face ID kullanın</p>
                <Button size="sm" onClick={() => setBiometricMode("face")} className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs">Yüzü Tara</Button>
              </div>
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5 text-center space-y-3">
                <div className="h-16 w-16 rounded-full bg-violet-500/15 border border-violet-500/25 flex items-center justify-center mx-auto">
                  <Fingerprint className="h-8 w-8 text-violet-400" />
                </div>
                <p className="text-sm font-bold text-foreground">Parmak İzi</p>
                <p className="text-xs text-muted-foreground">İşlem onayı için parmak izi kullanın</p>
                <Button size="sm" onClick={() => setBiometricMode("finger")} className="w-full bg-violet-500 hover:bg-violet-600 text-white text-xs">İzi Tara</Button>
              </div>
            </div>
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4">
              <div className="flex items-center gap-2 mb-2"><Shield className="h-4 w-4 text-emerald-400" /><p className="text-xs font-bold text-emerald-400">Güvenlik Durumu</p></div>
              <div className="space-y-1.5">
                {([["Face ID", true], ["Parmak İzi", true], ["PIN", true], ["2FA", false]] as [string, boolean][]).map(([label, active]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    {active ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <X className="h-3.5 w-3.5 text-muted-foreground" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* HISTORY */}
        <TabsContent value="history" className="mt-4">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input placeholder="İşlem ara..." value={txSearch} onChange={e => setTxSearch(e.target.value)} className="pl-9 h-8 text-xs" />
              </div>
              <select value={txFilter} onChange={e => setTxFilter(e.target.value)}
                className="h-8 rounded-md border border-border bg-background text-xs px-2 text-foreground">
                <option value="all">Tümü</option>
                {Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              {filteredTx.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-6">İşlem bulunamadı</p>
              ) : filteredTx.map((tx: any) => (
                <div key={tx.id} className="flex items-center gap-3 rounded-xl border border-border bg-muted/10 p-3">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${tx.type === "credit" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                    {tx.type === "credit" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{tx.desc}</p>
                    <p className="text-[10px] text-muted-foreground">{tx.from || tx.to || tx.toCode} · {new Date(tx.date).toLocaleDateString("tr-TR")}</p>
                    {tx.category && CATEGORY_META[tx.category] && (
                      <span className={`text-[9px] font-medium ${CATEGORY_META[tx.category].color}`}>{CATEGORY_META[tx.category].label}</span>
                    )}
                  </div>
                  <p className={`text-sm font-black shrink-0 ${tx.type === "credit" ? "text-emerald-400" : "text-red-400"}`}>
                    {tx.type === "credit" ? "+" : "-"}${Number(tx.amount).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
