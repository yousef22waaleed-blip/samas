import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { clock, expected, getFlights, statusOf, type Flight } from "@/data/flights";
import { cn } from "@/lib/utils";

type Msg = { id: number; from: "bot" | "me"; text: string; rtl?: boolean };

export const OPEN_ASSISTANT = "samas:open-assistant";
export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT, { detail: question }));
}

const SUGGESTIONS = ["When does the London flight leave?", "Can I take a power bank?", "My bag is overweight", "شنطتي ضاعت"];

const isArabic = (s: string) => /[؀-ۿ]/.test(s);
const has = (q: string, words: string[]) => words.some((w) => q.includes(w));

function describeFlight(f: Flight, ar: boolean) {
  const s = statusOf(f);
  const t = clock(expected(f));
  if (ar) {
    const dir = f.direction === "departure" ? `المتجهة إلى ${f.cityAr}` : `القادمة من ${f.cityAr}`;
    const extra = f.direction === "departure" ? `من بوابة ${f.gate}، صالة ${f.terminal}` : `الحقائب على السير رقم ${f.belt}`;
    return `رحلة ${f.code} ${dir}: الموعد ${t}، الحالة "${s}". ${extra}.`;
  }
  const dir = f.direction === "departure" ? `to ${f.city} leaves at ${t}` : `from ${f.city} lands at ${t}`;
  const extra = f.direction === "departure" ? `Gate ${f.gate}, terminal ${f.terminal}` : `Bags on belt ${f.belt}`;
  return `${f.code} ${dir}. Status: ${s}. ${extra}.`;
}

/** A local rules engine standing in for the AI model, answering from the airport's own data. */
export function answer(raw: string): string {
  const ar = isArabic(raw);
  const q = raw.toLowerCase();

  const flights = getFlights();
  const byCode = flights.filter((f) => q.replace(/\s/g, "").includes(f.code.toLowerCase().replace(/\s/g, "")));
  const byCity = flights.filter(
    (f) => q.includes(f.city.toLowerCase().split(" ")[0]) || q.includes(f.iata.toLowerCase() + " ") || raw.includes(f.cityAr)
  );
  const match = byCode.length ? byCode : byCity;
  if (match.length) {
    const wantsArrival = has(q, ["arriv", "land", "from", "وصول", "توصل", "جاية", "قادمة"]);
    const list = match.filter((f) => (wantsArrival ? f.direction === "arrival" : f.direction === "departure"));
    const use = (list.length ? list : match).slice(0, 3);
    return use.map((f) => describeFlight(f, ar)).join("\n");
  }

  if (has(q, ["knife", "scissor", "gun", "weapon", "blade", "سكين", "مقص", "سلاح", "مطوة"]))
    return ar
      ? "السكاكين والأدوات الحادة ممنوعة في شنطة اليد. جهاز الأشعة المقطعية (CT) بيكتشفها تلقائيًا ويحوّل الشنطة لمسار فحص إضافي. لو حطيتها في الشنطة الكبيرة (المشحونة) مسموح بيها."
      : "Knives and blades over 6 cm are not allowed in your cabin bag. The CT scanner detects them automatically and diverts the tray for a second scan. Packed in checked luggage, a kitchen knife is allowed.";

  if (has(q, ["power bank", "powerbank", "battery", "باور", "بطارية"]))
    return ar
      ? "الباور بانك مسموح في شنطة اليد بس، لحد 100 وات/ساعة. ممنوع في الشنطة المشحونة، والسيستم هيرفض الشنطة لو لقاه جواها."
      : "Power banks go in your cabin bag only, up to 100 Wh. They are not allowed in checked luggage, and the bag-drop scanner will return the bag to you if it finds one.";

  if (has(q, ["liquid", "water", "perfume", "ml", "سوائل", "مية", "برفان", "عطر"]))
    return ar
      ? "السوائل في شنطة اليد: كل عبوة 100 مل كحد أقصى، وكلهم في كيس شفاف واحد حجمه لتر. الماسح الضوئي بيقيس الحجم تلقائيًا."
      : "Liquids in your cabin bag: 100 ml per container at most, all in one clear 1-litre bag. The scanner measures container size automatically.";

  if (has(q, ["overweight", "weight", "kg", "heavy", "allowance", "وزن", "تقيلة", "كيلو", "زيادة"]))
    return ar
      ? "الوزن المسموح للشنطة المشحونة 23 كجم على الدرجة الاقتصادية. لو الشنطة زيادة، ماكينة تسليم الحقائب هتديك اختيارين: تدفع الزيادة بالكارت على الشاشة، أو تروح منطقة إعادة الترتيب وتشيل حاجات. مفيش موظف ولا دفع كاش."
      : "Checked bags are 23 kg in economy. If yours is heavier, the bag-drop machine offers two options: pay the excess by card on screen, or step to the repack zone and take items out. No counter, no cash.";

  if (has(q, ["lost", "missing", "where is my bag", "track", "ضاعت", "ضايعة", "فين شنطتي", "مفقود"])) {
    const tag = raw.match(/\d{6,}/)?.[0];
    if (tag)
      return ar
        ? `الشنطة رقم ${tag}: آخر قراءة RFID من سير الفرز 3 من 4 دقايق، ومتجهة للطيارة. هنبعتلك إشعار أول ما تتحمّل.`
        : `Bag ${tag}: last RFID read on sorting belt 3, four minutes ago, on its way to the aircraft. You'll get a notification when it is loaded.`;
    return ar
      ? "كل شنطة عليها تاج RFID بيتقري في كل مرحلة. ابعتلي رقم التاج (الرقم اللي على الإيصال، 10 أرقام) وأقولك هي فين دلوقتي."
      : "Every bag carries an RFID tag that is read at each stage. Send me the tag number from your receipt (10 digits) and I'll tell you where it is now.";
  }

  if (has(q, ["passport", "face", "identity", "e-gate", "egate", "جواز", "باسبور", "وش", "بصمة", "هوية"]))
    return ar
      ? "مراقبة الجوازات أوتوماتيك: بتحط الجواز على القارئ، الكاميرا بتطابق وشك مع صورة الشريحة في أقل من ثانيتين. لو المطابقة فشلت، بتعيد مرة، ولو فشلت تاني بيتفتح اتصال فيديو مع مركز العمليات."
      : "Passport control is automatic: place your passport on the reader and the camera matches your face to the chip photo in under 2 seconds. If the match fails you get a second try, then a video call with the remote operations centre.";

  if (has(q, ["check-in", "check in", "checkin", "boarding pass", "تشيك", "كارت الصعود", "بوردنج"]))
    return ar
      ? "التشيك إن من أي كشك ذاتي أو من الموبايل: ادخل رقم الحجز، امسح الجواز، وخد كارت الصعود. بيفتح قبل الرحلة بـ 3 ساعات ويقفل قبلها بساعة."
      : "Check in at any self-service kiosk or on your phone: enter your booking reference, scan your passport, and your boarding pass is issued. It opens 3 hours before departure and closes 60 minutes before.";

  if (has(q, ["gate", "بوابة", "جيت"]))
    return ar
      ? "قولي رقم رحلتك أو المدينة اللي مسافر لها، وأقولك البوابة والميعاد."
      : "Tell me your flight number or where you're flying, and I'll give you the gate and time.";

  if (has(q, ["human", "staff", "person", "agent", "help", "موظف", "حد", "مساعدة", "بني ادم"]))
    return ar
      ? "مفيش كاونترات في المطار. لو احتجت مساعدة، دوس على زر المساعدة في أي كشك أو بوابة، وهيتفتح اتصال فيديو مع مركز العمليات. كل مكالمة متسجلة."
      : "There are no counters in this airport. Press Help on any kiosk or gate to start a video call with the remote operations centre. Every call is recorded.";

  if (has(q, ["wifi", "wi-fi", "واي فاي", "انترنت"]))
    return ar ? "الواي فاي مجاني: اختار شبكة SAMAS-Free وادخل رقم كارت الصعود." : "Wi-Fi is free: join SAMAS-Free and enter your boarding pass number.";

  if (/\b(hi|hello|hey)\b/.test(q) || has(q, ["اهلا", "أهلا", "السلام", "ازيك", "هاي"]))
    return ar
      ? "أهلًا! أنا مساعد المطار. اسألني عن رحلتك، البوابة، الشنط، أو إيه المسموح في التفتيش."
      : "Hi! I'm the airport assistant. Ask me about your flight, your gate, your bags, or what you can take through security.";

  return ar
    ? "مش متأكد إني فهمت. جرّب تسأل عن رحلة (مثلًا: رحلة لندن)، وزن الشنطة، السوائل، أو الجوازات."
    : "I didn't catch that. Try asking about a flight (\"flight to London\"), bag weight, liquids, or passport control.";
}

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, from: "bot", text: "Hi, I'm the airport assistant. Ask about your flight, gate, bags or security, in English or Arabic." },
  ]);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { id: nextId.current++, from: "me", text: t, rtl: isArabic(t) }]);
    setInput("");
    setTyping(true);
    window.setTimeout(() => {
      const reply = answer(t);
      setMsgs((m) => [...m, { id: nextId.current++, from: "bot", text: reply, rtl: isArabic(reply) }]);
      setTyping(false);
    }, 650);
  };

  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) ask(q);
    };
    window.addEventListener(OPEN_ASSISTANT, onOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT, onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (open) field.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Airport assistant"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-4 bottom-24 z-[60] flex h-[min(620px,calc(100svh-8rem))] w-[min(400px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-haze/25 bg-deep text-paper shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]"
          >
            <header className="flex items-center gap-3 border-b border-haze/20 px-5 py-4">
              <span className="grid size-10 place-items-center rounded-full bg-ice text-night">
                <Bot className="size-5" aria-hidden />
              </span>
              <div className="flex-1">
                <h2 className="font-semibold leading-tight">Airport assistant</h2>
                <p className="flex items-center gap-1.5 text-[13px] text-ice/80">
                  <span className="size-2 rounded-full bg-go" aria-hidden /> Online, answers in English or Arabic
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full text-haze hover:bg-night/40 hover:text-paper" aria-label="Close assistant">
                <X className="size-5" />
              </button>
            </header>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m) => (
                <p
                  key={m.id}
                  dir={m.rtl ? "rtl" : "ltr"}
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
                    m.from === "me" ? "ml-auto rounded-br-md bg-ice text-night" : "rounded-bl-md bg-night/60 text-paper"
                  )}
                >
                  {m.text}
                </p>
              ))}
              {typing && (
                <p className="flex w-16 gap-1 rounded-2xl rounded-bl-md bg-night/60 px-4 py-3.5" aria-label="Assistant is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 animate-pulse rounded-full bg-haze" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </p>
              )}
            </div>

            {msgs.length < 3 && (
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} dir={isArabic(s) ? "rtl" : "ltr"} className="rounded-full border border-haze/30 px-3 py-1.5 text-[13px] text-ice transition-colors hover:bg-ice hover:text-night">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={submit} className="flex items-center gap-2 border-t border-haze/20 p-3">
              <label htmlFor="assistant-input" className="sr-only">Your question</label>
              <input
                id="assistant-input"
                ref={field}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                dir="auto"
                placeholder="Ask about a flight, bag or gate"
                autoComplete="off"
                className="h-11 flex-1 rounded-full bg-night/60 px-4 text-[15px] text-paper placeholder:text-haze focus:outline-none focus-visible:ring-2 focus-visible:ring-ice"
              />
              <button type="submit" disabled={!input.trim()} className="grid size-11 place-items-center rounded-full bg-ice text-night transition-opacity disabled:opacity-40" aria-label="Send">
                <Send className="size-5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close airport assistant" : "Open airport assistant"}
        title={open ? "Close assistant" : "Ask the airport"}
        className="fixed right-4 bottom-4 z-[60] grid size-14 place-items-center rounded-full bg-ice text-night shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5 active:scale-95"
      >
        {open ? <X className="size-6" aria-hidden /> : <Bot className="size-6" aria-hidden />}
      </button>
    </>
  );
}
