import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Check, ImageUp, LoaderCircle, RotateCcw, ShieldCheck, TriangleAlert, UserRound } from "lucide-react";
import { THRESHOLD, describeFace, faceDistance, loadFaceModels, loadImage, type FaceResult } from "@/lib/face-match";
import { cn } from "@/lib/utils";

type Phase = "idle" | "running" | "passed" | "exception";

type Side = {
  src: string | null;
  img: HTMLImageElement | null;
  face: FaceResult | null;
  status: "empty" | "detecting" | "ready" | "noface" | "error";
};
const EMPTY: Side = { src: null, img: null, face: null, status: "empty" };

type Cam = "off" | "starting" | "on" | "denied" | "unavailable";

const SAMPLE_A = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=640&q=80&auto=format&fit=crop";
const SAMPLE_B = "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=640&q=80&auto=format&fit=crop";

/** Passport control: upload the passport photo, capture the face, and compare them on-device. */
export function PassportCheck({ phase, run }: { phase: Phase; run: (failAt?: number | null) => void }) {
  const [passport, setPassport] = useState<Side>(EMPTY);
  const [live, setLive] = useState<Side>(EMPTY);
  const [cam, setCam] = useState<Cam>("off");
  const [model, setModel] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ distance: number; match: boolean } | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  // start fetching the model as soon as the step opens, so it's ready by the time both photos are in
  useEffect(() => {
    loadFaceModels().then(() => setModel("ready"), () => setModel("error"));
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  /** Puts an image on one side and finds the face in it. */
  const place = async (which: "passport" | "live", src: string) => {
    const set = which === "passport" ? setPassport : setLive;
    setResult(null);
    set({ src, img: null, face: null, status: "detecting" });
    try {
      const img = await loadImage(src);
      const face = await describeFace(img);
      setModel("ready");
      set({ src, img, face, status: face ? "ready" : "noface" });
    } catch {
      set({ src, img: null, face: null, status: "error" });
    }
  };

  const fromFile = (which: "passport" | "live") => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) place(which, URL.createObjectURL(file));
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setCam("unavailable");
    setCam("starting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 } }, audio: false });
      stream.current = s;
      setCam("on");
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = s;
          video.current.play().catch(() => {});
        }
      });
    } catch (err) {
      const name = (err as DOMException)?.name;
      setCam(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable");
    }
  };

  const capture = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    stopCamera();
    setCam("off");
    place("live", c.toDataURL("image/jpeg", 0.92));
  };

  /** Demo without a camera: the same face re-framed (flipped, cropped, relit) or a different person. */
  const loadSample = async (same: boolean) => {
    stopCamera();
    setCam("off");
    await place("passport", SAMPLE_A);
    if (!same) return place("live", SAMPLE_B);
    try {
      const img = await loadImage(SAMPLE_A);
      const c = document.createElement("canvas");
      const crop = 0.82;
      const sw = img.naturalWidth * crop;
      const sh = img.naturalHeight * crop;
      c.width = Math.round(sw);
      c.height = Math.round(sh);
      const ctx = c.getContext("2d")!;
      ctx.filter = "brightness(1.12) contrast(0.92)";
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * 0.35, sw, sh, 0, 0, c.width, c.height);
      place("live", c.toDataURL("image/jpeg", 0.9));
    } catch {
      setLive({ ...EMPTY, status: "error" });
    }
  };

  const compare = async () => {
    if (!passport.face || !live.face) return;
    setBusy(true);
    const distance = await faceDistance(passport.face.descriptor, live.face.descriptor);
    const match = distance < THRESHOLD;
    setResult({ distance, match });
    setBusy(false);
    run(match ? null : 1); // check 2, "Match live face to passport photo", fails on a mismatch
  };

  const resetAll = () => {
    stopCamera();
    setCam("off");
    setPassport(EMPTY);
    setLive(EMPTY);
    setResult(null);
  };

  const ready = passport.status === "ready" && live.status === "ready";
  const working = busy || phase === "running" || passport.status === "detecting" || live.status === "detecting";

  return (
    <div className="rounded-2xl border border-haze/20 bg-deep/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-paper">Passport photo and face match</h3>
          <p className="mt-1 text-[15px] text-ice/80">Upload the photo page of your passport, then look at the camera.</p>
        </div>
        {(passport.src || live.src) && (
          <button type="button" onClick={resetAll} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm text-haze hover:text-paper">
            <RotateCcw className="size-4" aria-hidden /> Clear
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {/* 1 · passport photo */}
        <section aria-label="Passport photo" className="flex flex-col rounded-xl bg-night p-3">
          <p className="mb-2 text-sm font-semibold text-haze">1. Passport photo</p>
          {passport.src ? (
            <Preview side={passport} label="Passport photo" />
          ) : (
            <label className="grid flex-1 cursor-pointer place-items-center gap-2 rounded-lg border-2 border-dashed border-haze/35 px-3 py-8 text-center transition-colors hover:border-ice hover:bg-ice/5">
              <ImageUp className="size-8 text-haze" aria-hidden />
              <span className="font-medium text-paper">Upload passport photo</span>
              <span className="text-sm text-haze">JPG or PNG of the photo page</span>
              <input type="file" accept="image/*" className="sr-only" onChange={fromFile("passport")} />
            </label>
          )}
          <SideStatus side={passport} what="passport photo" />
          {passport.src && (
            <label className="mt-2 cursor-pointer self-start text-sm font-medium text-ice underline-offset-4 hover:underline">
              Choose another photo
              <input type="file" accept="image/*" className="sr-only" onChange={fromFile("passport")} />
            </label>
          )}
        </section>

        {/* 2 · live face */}
        <section aria-label="Your face" className="flex flex-col rounded-xl bg-night p-3">
          <p className="mb-2 text-sm font-semibold text-haze">2. Your face</p>
          {live.src ? (
            <Preview side={live} label="Captured face" />
          ) : cam === "on" || cam === "starting" ? (
            <div className="relative overflow-hidden rounded-lg bg-black">
              <video ref={video} playsInline muted className="block aspect-[4/3] w-full -scale-x-100 object-cover" aria-label="Camera preview" />
              <div aria-hidden className="pointer-events-none absolute inset-[18%_26%] rounded-[45%] border-2 border-dashed border-white/70" />
              <button
                type="button"
                onClick={capture}
                disabled={cam !== "on"}
                className="absolute bottom-3 left-1/2 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#021024] disabled:opacity-50"
              >
                <Camera className="size-4" aria-hidden /> {cam === "on" ? "Capture" : "Starting camera…"}
              </button>
            </div>
          ) : (
            <div className="grid flex-1 place-items-center gap-3 rounded-lg border-2 border-dashed border-haze/35 px-3 py-6 text-center">
              <UserRound className="size-8 text-haze" aria-hidden />
              <button type="button" onClick={startCamera} className="inline-flex h-11 items-center gap-2 rounded-full bg-ice px-5 font-semibold text-night">
                <Camera className="size-4" aria-hidden /> Turn on camera
              </button>
              <label className="cursor-pointer text-sm font-medium text-ice underline-offset-4 hover:underline">
                Upload a selfie instead
                <input type="file" accept="image/*" capture="user" className="sr-only" onChange={fromFile("live")} />
              </label>
            </div>
          )}
          {cam === "denied" && <p className="mt-2 text-sm text-signal">Camera access was blocked. Allow it from the address bar, or upload a selfie instead.</p>}
          {cam === "unavailable" && <p className="mt-2 text-sm text-signal">No camera found on this device. Upload a selfie instead.</p>}
          <SideStatus side={live} what="photo" />
          {live.src && (
            <button type="button" onClick={() => { setLive(EMPTY); setResult(null); }} className="mt-2 self-start text-sm font-medium text-ice underline-offset-4 hover:underline">
              Retake
            </button>
          )}
        </section>
      </div>

      {result && phase !== "running" && <Verdict {...result} />}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={compare}
          disabled={!ready || working}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-ice px-6 font-semibold text-night transition-[transform,opacity] hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
        >
          {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
          {working ? "Checking…" : result ? "Compare again" : "Compare faces"}
        </button>
        <p className="text-sm text-haze" aria-live="polite">
          {model === "loading" ? "Loading the face model, first time only…" : model === "error" ? "The face model didn't load. Reload the page and try again." : !ready ? "Add both photos to compare." : ""}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-haze/15 pt-4 text-sm">
        <span className="text-haze">No camera? Try sample photos:</span>
        <button type="button" onClick={() => loadSample(true)} disabled={working} className="h-9 rounded-full border border-haze/35 px-3 text-ice hover:border-ice disabled:opacity-50">Same person</button>
        <button type="button" onClick={() => loadSample(false)} disabled={working} className="h-9 rounded-full border border-haze/35 px-3 text-ice hover:border-signal hover:text-signal disabled:opacity-50">Different person</button>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-haze">
        Photos stay on this device. The face model runs in your browser and nothing is uploaded.
      </p>
    </div>
  );
}

function Preview({ side, label }: { side: Side; label: string }) {
  const b = side.face?.box;
  return (
    <div className="relative mx-auto w-fit overflow-hidden rounded-lg">
      <img src={side.src!} alt={label} className="block max-h-56 w-auto" />
      {side.status === "detecting" && (
        <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 animate-[scan_1.2s_ease-in-out_infinite_alternate] bg-gradient-to-b from-transparent to-ice/40" />
      )}
      {b && (
        <span
          aria-hidden
          className="absolute rounded-md border-2 border-go shadow-[0_0_0_9999px_rgba(2,16,36,0.25)]"
          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
        />
      )}
    </div>
  );
}

function SideStatus({ side, what }: { side: Side; what: string }) {
  if (side.status === "detecting") return <p className="mt-2 flex items-center gap-1.5 text-sm text-haze"><LoaderCircle className="size-3.5 animate-spin" aria-hidden /> Finding the face…</p>;
  if (side.status === "ready")
    return (
      <p className="mt-2 flex items-center gap-1.5 text-sm text-go">
        <Check className="size-4" aria-hidden /> Face found{side.face && side.face.faces > 1 ? `, using the largest of ${side.face.faces}` : ""}
      </p>
    );
  if (side.status === "noface") return <p className="mt-2 text-sm text-signal">No face found in this {what}. Use a clear, front-facing photo with good light.</p>;
  if (side.status === "error") return <p className="mt-2 text-sm text-signal">This image couldn't be read. Try a JPG or PNG.</p>;
  return null;
}

function Verdict({ distance, match }: { distance: number; match: boolean }) {
  const pct = Math.min(100, (distance / 1) * 100);
  return (
    <div className={cn("mt-4 rounded-xl border p-4", match ? "border-go/45 bg-go/10" : "border-signal/50 bg-signal/10")} aria-live="polite">
      <p className={cn("flex items-center gap-2 text-lg font-bold", match ? "text-go" : "text-signal")}>
        {match ? <Check className="size-5" aria-hidden /> : <TriangleAlert className="size-5" aria-hidden />}
        {match ? "Faces match" : "Faces don't match"}
      </p>
      <p className="mt-1 text-[15px] text-ice/90">
        Face distance <strong className="tabular text-paper">{distance.toFixed(2)}</strong>. The same person scores below {THRESHOLD.toFixed(2)}.
      </p>
      <div className="relative mt-3 h-2 rounded-full bg-night" aria-hidden>
        <div className={cn("h-full rounded-full", match ? "bg-go" : "bg-signal")} style={{ width: `${pct}%` }} />
        <span className="absolute -top-1 h-4 w-0.5 rounded bg-paper" style={{ left: `${THRESHOLD * 100}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-[13px] text-haze"><span>Same person</span><span>Different people</span></div>
    </div>
  );
}
