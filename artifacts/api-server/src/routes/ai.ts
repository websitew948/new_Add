import { Router } from "express";
import { db } from "@workspace/db";
import { aiChatMessagesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
const openai: any = null;

const router = Router();

const SYSTEM_PROMPT = `You are FreightLink AI, the intelligent assistant for FreightLink - a SaaS platform for freight transportation management in Houston, Texas.

You help truck owners, cargo shippers, and drivers with:
- Managing loads and shipments
- Tracking vehicles and drivers in real-time
- Managing fleet (trucks, trailers)
- Driver management (licenses, biometrics)
- Subscription and billing questions
- Platform features and how to use them
- DOT compliance and regulations
- Route optimization advice for the Houston area
- Texas freight market insights

You have deep knowledge of:
- Trucking industry regulations (DOT, FMCSA)
- Houston and Texas logistics/freight markets
- Broker vs direct shipping economics
- CDL license classes and requirements
- Hazmat regulations
- ELD (Electronic Logging Device) requirements

Always respond in the same language the user writes in (English, Turkish, Spanish, etc.).
Be professional but friendly. Focus on being genuinely helpful for freight operations.
Never use emojis. Keep responses concise and actionable.`;

router.post("/chat", async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    const convId = conversationId || `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    let history: Array<{ role: "user" | "assistant"; content: string }> = [];
    if (conversationId) {
      const prevMessages = await db.select().from(aiChatMessagesTable)
        .where(eq(aiChatMessagesTable.conversationId, convId))
        .orderBy(aiChatMessagesTable.createdAt)
        .limit(20);
      history = prevMessages.map(m => ({ role: m.role as "user" | "assistant", content: m.content }));
    }

    await db.insert(aiChatMessagesTable).values({
      conversationId: convId,
      role: "user",
      content: message,
    });

    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history,
      { role: "user", content: message },
    ];

    let aiText = "";
    try {
      if (openai) {
        const completion = await openai.chat.completions.create({
          model: "gpt-5-mini",
          max_completion_tokens: 1024,
          messages,
        });
        aiText = completion.choices?.[0]?.message?.content || "I'm here to help with your freight operations.";
      } else {
        aiText = generateFallbackResponse(message);
      }
    } catch {
      aiText = generateFallbackResponse(message);
    }

    await db.insert(aiChatMessagesTable).values({
      conversationId: convId,
      role: "assistant",
      content: aiText,
    });

    return res.json({
      message: aiText,
      conversationId: convId,
      action: null,
      actionData: {},
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "AI service error" });
  }
});

function generateFallbackResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("load") || lower.includes("shipment") || lower.includes("yük") || lower.includes("sevkiyat")) {
    return "Yük ve sevkiyat yönetiminde yardımcı olabilirim. Yükler bölümünden yeni yük oluşturabilir, sürücü ve araç atayabilir, gerçek zamanlı takip edebilirsiniz.";
  }
  if (lower.includes("driver") || lower.includes("sürücü")) {
    return "Sürücü yönetimi; lisans, sağlık kartı, biyometrik veri (yüz tanıma ve parmak izi) ve uyumluluk durumunu kapsar. Sürücüler bölümünden yeni sürücü ekleyebilirsiniz.";
  }
  if (lower.includes("track") || lower.includes("location") || lower.includes("konum") || lower.includes("takip")) {
    return "Gerçek zamanlı takip tüm araçlarınız için mevcuttur. Araç bazında, sürücü telefon numarasıyla veya tüm aktif araçları harita üzerinde görebilirsiniz.";
  }
  if (lower.includes("subscription") || lower.includes("billing") || lower.includes("price") || lower.includes("fiyat") || lower.includes("üyelik") || lower.includes("abonelik")) {
    return "FreightLink üç abonelik paketi sunar: Basic (500$/ay, 10'a kadar sürücü/araç), Professional (1.000$/ay, 50'ye kadar, AI ve biyometrik dahil), Enterprise (2.500$/ay, sınırsız). Tüm paketlerde sınırsız yük taşıma var - komisyon yok!";
  }
  if (lower.includes("houston") || lower.includes("texas")) {
    return "Houston, ABD'nin en büyük yük pazarlarından biridir. Port of Houston, IAH ve Hobby havalimanları ile I-10, I-45 ve Beltway boyunca yoğun aktivite vardır. FreightLink, Houston bölgesi kamyon sahiplerini doğrudan gönderilerle buluşturarak %15-25 komisyon tasarrufu sağlar.";
  }
  if (lower.includes("hello") || lower.includes("merhaba") || lower.includes("hi") || lower.includes("selam")) {
    return "Merhaba! FreightLink AI asistanıyım. Yük yönetimi, sürücü takibi, filo yönetimi ve Houston yük piyasası hakkında yardımcı olabilirim. Size nasıl yardımcı olabilirim?";
  }
  return "FreightLink AI asistanı olarak yük yönetimi, sürücü takibi, filo yönetimi ve uyumluluk konularında yardımcı olabilirim. Ne öğrenmek istersiniz?";
}

router.get("/history", async (req, res) => {
  try {
    const conversationId = req.query.conversationId as string | undefined;
    const limit = parseInt(String(req.query.limit || "50"));
    
    const messages = conversationId
      ? await db.select().from(aiChatMessagesTable).where(eq(aiChatMessagesTable.conversationId, conversationId)).orderBy(aiChatMessagesTable.createdAt).limit(limit)
      : await db.select().from(aiChatMessagesTable).orderBy(desc(aiChatMessagesTable.createdAt)).limit(limit);
    
    return res.json(messages.map(m => ({ ...m, createdAt: m.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
