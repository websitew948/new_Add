import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Shield, Lock, CheckCircle2, Clock, AlertTriangle, X, Plus, DollarSign,
  ArrowRight, Eye, RefreshCw, Unlock, HandshakeIcon, Ban, Scale
} from "lucide-react";

const BASE = "/api";

function authHeader() {
  return { "Authorization": `Bearer ${localStorage.getItem("biter_token")}`, "Content-Type": "application/json" };
}

async function apiFetch(path: string, opts: RequestInit = {}) {
  const r = await fetch(`${BASE}${path}`, { ...opts, headers: { ...authHeader(), ...(opts.headers || {}) } });
  const json = await r.json();
  if (!r.ok) throw new Error(json.error || "İstek başarısız");
  return json;
}

const STATUS_CFG: Record<string, { label: string; color: string; icon: any; bg: string; border: string }> = {
  pending:         { label: "Bekliyor",         color: "text-amber-400",   icon: Clock,         bg: "bg-amber-500/10",   border: "border-amber-500/25"   },
  claimed:         { label: "Talep Edildi",      color: "text-blue-400",    icon: Eye,           bg: "bg-blue-500/10",    border: "border-blue-500/25"    },
  awaiting_release:{ label: "Onay Bekleniyor",   color: "text-violet-400",  icon: HandshakeIcon, bg: "bg-violet-500/10",  border: "border-violet-500/25"  },
  released:        { label: "Serbest Bırakıldı", color: "text-emerald-400", icon: CheckCircle2,  bg: "bg-emerald-500/10", border: "border-emerald-500/25" },
  disputed:        { label: "İtirazlı",          color: "text-red-400",     icon: Scale,         bg: "bg-red-500/10",     border: "border-red-500/25"     },
  cancelled:       { label: "İptal Edildi",      color: "text-gray-400",    icon: X,             bg: "bg-gray-500/10",    border: "border-gray-500/20"    },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
      <Icon className="h-3 w-3" />{cfg.label}
    </span>
  );
}

function EscrowCard({ escrow, userId, onAction }: { escrow: any; userId: number; onAction: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const isSender = escrow.senderId === userId;
  const isReceiver = escrow.receiverId === userId;
  const myConfirmed = isSender ? escrow.senderConfirmed : escrow.receiverConfirmed;
  const cfg = STATUS_CFG[escrow.status] || STATUS_CFG.pending;
  const Icon = cfg.icon;

  const doAction = async (path: string, body?: any) => {
    try {
      await apiFetch(path, { method: "POST", body: JSON.stringify(body || {}) });
      qc.invalidateQueries({ queryKey: ["escrow"] });
      toast({ title: "İşlem başarılı" });
    } catch (err: any) {
      toast({ title: err.message, variant: "destructive" });
    }
  };

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-card p-5 space-y-4`}>
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-mono text-muted-foreground">{escrow.id}</span>
          </div>
          <p className="text-sm font-semibold text-foreground">{escrow.description}</p>
        </div>
        <StatusBadge status={escrow.status} />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-3`}>
          <p className="text-xs text-muted-foreground mb-0.5">Tutar</p>
          <p className={`text-xl font-black ${cfg.color}`}>${Number(escrow.amount).toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground mb-0.5">Gönderen</p>
          <p className="text-xs font-semibold text-foreground truncate">{escrow.senderName}</p>
          {escrow.senderConfirmed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 mx-auto mt-1" />}
        </div>
        <div className="rounded-xl border border-border bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground mb-0.5">Alıcı</p>
          <p className="text-xs font-semibold text-foreground truncate">{escrow.receiverName || "Bekleniyor"}</p>
          {escrow.receiverConfirmed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 mx-auto mt-1" />}
        </div>
      </div>

      {escrow.status === "released" && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <p className="text-xs text-emerald-400">Ödeme başarıyla serbest bırakıldı — {new Date(escrow.releasedAt).toLocaleString("tr-TR")}</p>
        </div>
      )}

      {escrow.status === "disputed" && (
        <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/25 p-3">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
          <p className="text-xs text-red-400">İtiraz: {escrow.disputeReason}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {escrow.status === "pending" && !isReceiver && !escrow.receiverId && (
          <Button size="sm" variant="outline" className="text-xs border-red-500/30 text-red-400 hover:bg-red-500/10"
            onClick={() => doAction(`/escrow/${escrow.id}/cancel`)}>
            <Ban className="h-3.5 w-3.5 mr-1" /> İptal Et
          </Button>
        )}
        {["claimed", "awaiting_release"].includes(escrow.status) && (isSender || isReceiver) && !myConfirmed && (
          <Button size="sm" className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white"
            onClick={() => doAction(`/escrow/${escrow.id}/confirm`)}>
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Onayla & Serbest Bırak
          </Button>
        )}
        {["claimed", "awaiting_release"].includes(escrow.status) && (isSender || isReceiver) && (
          <Button size="sm" variant="outline" className="text-xs border-red-500/30 text-red-400 hover:bg-red-500/10"
            onClick={() => {
              const reason = prompt("İtiraz nedeninizi yazın:");
              if (reason) doAction(`/escrow/${escrow.id}/dispute`, { reason });
            }}>
            <Scale className="h-3.5 w-3.5 mr-1" /> İtiraz Et
          </Button>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground">
        Oluşturuldu: {new Date(escrow.createdAt).toLocaleString("tr-TR")} · Son: {new Date(escrow.expiresAt).toLocaleString("tr-TR")}
      </p>
    </div>
  );
}

function CreateEscrowModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({ amount: "", receiverCode: "", description: "", loadId: "", expiresInHours: "72" });
  const [created, setCreated] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: async () => apiFetch("/escrow/create", { method: "POST", body: JSON.stringify({
      ...form, amount: Number(form.amount), expiresInHours: Number(form.expiresInHours),
    })}),
    onSuccess: (data) => {
      setCreated(data);
      qc.invalidateQueries({ queryKey: ["escrow"] });
    },
    onError: (err: any) => toast({ title: err.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={() => { onClose(); setCreated(null); setForm({ amount: "", receiverCode: "", description: "", loadId: "", expiresInHours: "72" }); }}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <Lock className="h-4 w-4 text-blue-400" /> Yeni Escrow Oluştur
          </DialogTitle>
        </DialogHeader>

        {created ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-emerald-400">Escrow Oluşturuldu!</p>
              <p className="text-xs text-muted-foreground mt-1">ID: <span className="font-mono text-foreground">{created.id}</span></p>
            </div>
            <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 p-4 space-y-2">
              <p className="text-xs text-muted-foreground">Alıcı Kodu (alıcıya iletin):</p>
              <p className="text-2xl font-black font-mono text-blue-400 text-center tracking-widest">{created.receiverCode}</p>
              <p className="text-xs text-center text-muted-foreground">Bu kodu alıcıyla güvenli bir şekilde paylaşın</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Tutar:</span><span className="font-bold text-foreground">${Number(created.amount).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Son:</span><span className="text-foreground">{new Date(created.expiresAt).toLocaleString("tr-TR")}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Açıklama:</span><span className="text-foreground">{created.description}</span></div>
            </div>
            <Button onClick={() => { onClose(); setCreated(null); }} className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs">Kapat</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 p-3 text-xs text-blue-400">
              Escrow sistemi, ödemeyi güvende tutar. Her iki taraf da onaylayınca para serbest bırakılır.
            </div>
            <div className="space-y-3">
              <div><Label className="text-xs">Tutar (USD)</Label>
                <Input type="number" min="1" placeholder="10000" value={form.amount}
                  onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className="mt-1 text-sm" /></div>
              <div><Label className="text-xs">Alıcı Kodu (6 haneli)</Label>
                <Input type="text" maxLength={6} placeholder="123456" value={form.receiverCode}
                  onChange={e => setForm(p => ({ ...p, receiverCode: e.target.value.replace(/\D/g, "") }))} className="mt-1 text-sm font-mono" /></div>
              <div><Label className="text-xs">Açıklama</Label>
                <Input placeholder="Yük ödemesi - BL-2025-0042" value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="mt-1 text-sm" /></div>
              <div><Label className="text-xs">Geçerlilik (Saat)</Label>
                <Input type="number" min="1" max="720" value={form.expiresInHours}
                  onChange={e => setForm(p => ({ ...p, expiresInHours: e.target.value }))} className="mt-1 text-sm" /></div>
            </div>
            <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold"
              onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.amount || !form.receiverCode || !form.description}>
              {mutation.isPending ? "Oluşturuluyor..." : <><Lock className="h-4 w-4 mr-2" />Güvenli Escrow Oluştur</>}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ClaimModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [escrowId, setEscrowId] = useState("");
  const [code, setCode] = useState("");

  const mutation = useMutation({
    mutationFn: async () => apiFetch(`/escrow/${escrowId.trim()}/claim`, { method: "POST", body: JSON.stringify({ code }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["escrow"] }); toast({ title: "Escrow başarıyla talep edildi!" }); onClose(); setEscrowId(""); setCode(""); },
    onError: (err: any) => toast({ title: err.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={() => { onClose(); setEscrowId(""); setCode(""); }}>
      <DialogContent className="max-w-sm bg-card border-border">
        <DialogHeader><DialogTitle className="text-sm font-bold flex items-center gap-2">
          <Unlock className="h-4 w-4 text-emerald-400" /> Escrow Talep Et
        </DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label className="text-xs">Escrow ID</Label>
            <Input placeholder="ESC-1234567890-0000" value={escrowId}
              onChange={e => setEscrowId(e.target.value)} className="mt-1 text-sm font-mono" /></div>
          <div><Label className="text-xs">Alıcı Kodu</Label>
            <Input type="text" maxLength={6} placeholder="123456" value={code}
              onChange={e => setCode(e.target.value.replace(/\D/g, ""))} className="mt-1 text-sm font-mono text-center text-lg tracking-widest" /></div>
          <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-sm"
            onClick={() => mutation.mutate()} disabled={mutation.isPending || !escrowId || code.length !== 6}>
            {mutation.isPending ? "Talep ediliyor..." : <><Unlock className="h-4 w-4 mr-2" />Talep Et</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Escrow() {
  const { user } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["escrow"],
    queryFn: () => apiFetch("/escrow"),
    refetchInterval: 15000,
  });

  const { data: stats } = useQuery({
    queryKey: ["escrow-stats"],
    queryFn: () => apiFetch("/escrow/stats"),
    enabled: (user as any)?.role === "admin",
  });

  const escrows: any[] = (data as any)?.data || [];
  const pending = escrows.filter(e => e.status === "pending");
  const active = escrows.filter(e => ["claimed","awaiting_release"].includes(e.status));
  const closed = escrows.filter(e => ["released","cancelled","disputed"].includes(e.status));

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <CreateEscrowModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ClaimModal open={claimOpen} onClose={() => setClaimOpen(false)} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground flex items-center gap-2">
            <Lock className="h-5 w-5 text-blue-400" /> Escrow Sistemi
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">İki taraflı güvenli ödeme · Her iki taraf onaylayınca serbest bırakılır</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => refetch()} className="text-xs gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" /> Yenile
          </Button>
          <Button size="sm" variant="outline" onClick={() => setClaimOpen(true)} className="text-xs gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
            <Unlock className="h-3.5 w-3.5" /> Talep Et
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)} className="text-xs gap-1.5 bg-blue-500 hover:bg-blue-600 text-white">
            <Plus className="h-3.5 w-3.5" /> Yeni Escrow
          </Button>
        </div>
      </div>

      {(user as any)?.role === "admin" && stats && (
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Toplam", value: (stats as any).total, color: "text-foreground" },
            { label: "Bekliyor", value: (stats as any).pending, color: "text-amber-400" },
            { label: "Serbest", value: (stats as any).released, color: "text-emerald-400" },
            { label: "İtirazlı", value: (stats as any).disputed, color: "text-red-400" },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center">
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-400 mt-0.5 shrink-0" />
          <div className="text-xs text-blue-400 space-y-1">
            <p className="font-semibold">Escrow nasıl çalışır?</p>
            <p><strong>1.</strong> Gönderen escrow oluşturur ve alıcıyla 6 haneli kodu paylaşır.</p>
            <p><strong>2.</strong> Alıcı escrow ID ve kodu ile talebi onaylar.</p>
            <p><strong>3.</strong> Her iki taraf da "Onayla" butonuna bastığında para serbest bırakılır.</p>
            <p><strong>4.</strong> Anlaşmazlık durumunda admin devreye girer ve kararı uygular.</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="grid grid-cols-3 w-full h-9">
          <TabsTrigger value="active" className="text-xs">Aktif ({active.length})</TabsTrigger>
          <TabsTrigger value="pending" className="text-xs">Bekliyor ({pending.length})</TabsTrigger>
          <TabsTrigger value="closed" className="text-xs">Kapandı ({closed.length})</TabsTrigger>
        </TabsList>

        {isLoading && (
          <div className="flex justify-center py-12"><div className="h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
        )}

        {[
          { key: "active", items: active },
          { key: "pending", items: pending },
          { key: "closed", items: closed },
        ].map(({ key, items }) => (
          <TabsContent key={key} value={key} className="mt-4 space-y-3">
            {items.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-muted-foreground">
                <Lock className="h-8 w-8 mb-3 opacity-30" />
                <p className="text-sm">Bu kategoride escrow bulunamadı</p>
              </div>
            ) : items.map((e: any) => (
              <EscrowCard key={e.id} escrow={e} userId={(user as any)?.id} onAction={() => qc.invalidateQueries({ queryKey: ["escrow"] })} />
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
