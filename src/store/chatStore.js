import { create } from "zustand";
import { lipsyncManager } from "../App";

const OPENROUTER_SITE_URL =
  import.meta.env.VITE_SITE_URL || window.location.origin;
const OPENROUTER_SITE_NAME =
  import.meta.env.VITE_SITE_NAME || "Lipsync Chat Demo";

const ELEVEN_VOICE_ID =
  import.meta.env.VITE_ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
const ELEVEN_MODEL_ID = "eleven_multilingual_v2";
const ELEVEN_OUTPUT_FORMAT = "mp3_44100_128";

function resumeAnyAudioContext() {
  const ctxs = [
    lipsyncManager?.audioContext,
    lipsyncManager?.context,
    lipsyncManager?.ctx,
  ].filter(Boolean);
  return Promise.all(
    ctxs.map(async (c) => {
      try {
        if (c.state === "suspended") await c.resume();
      } catch {}
    })
  );
}

function logAudioEvents(a) {
  const log = (ev) => {
    const err = a.error
      ? { code: a.error.code, message: a.error.message }
      : null;
    console.log(`[audio:${ev.type}]`, {
      currentTime: a.currentTime,
      readyState: a.readyState,
      networkState: a.networkState,
      src: a.currentSrc,
      volume: a.volume,
      muted: a.muted,
      error: err,
    });
  };
  [
    "loadstart",
    "loadedmetadata",
    "loadeddata",
    "canplay",
    "canplaythrough",
    "play",
    "playing",
    "pause",
    "ended",
    "stalled",
    "suspend",
    "waiting",
    "timeupdate",
    "error",
    "progress",
    "seeking",
    "seeked",
  ].forEach((e) => a.addEventListener(e, log));
}

export const useChatStore = create((set, get) => ({
  // session keys (memory only)
  openrouterKey: "",
  elevenKey: "",
  openrouterModel: "openai/gpt-oss-20b:free",
  ready: false,

  setKeys({ openrouterKey, elevenKey, openrouterModel }) {
    set({
      openrouterKey: (openrouterKey || "").trim(),
      elevenKey: (elevenKey || "").trim(),
      openrouterModel: (openrouterModel || "openai/gpt-oss-20b:free").trim(),
      ready: Boolean(openrouterKey && elevenKey),
    });
  },

  // chat state
  messages: [],
  isLoading: false,
  error: null,

  // audio element
  audioRef: null,
  setAudioRef: (el) => set({ audioRef: el }),

  async unlockAudio() {
    const a = get().audioRef;
    if (!a) return;
    await resumeAnyAudioContext();
    try {
      a.volume = 1;
      a.muted = false;
      await a.play().catch(() => {});
      a.pause();
      a.currentTime = 0;
    } catch {}
  },

  async sendMessage(text) {
    if (!text?.trim()) return;

    const { ready, openrouterKey, elevenKey, openrouterModel, messages } =
      get();
    if (!ready) {
      set({ error: "Set API keys first." });
      return;
    }

    const nextMessages = [...messages, { role: "user", content: text.trim() }];
    set({ messages: nextMessages, isLoading: true, error: null });

    // LLM
    let assistantText = "";
    console.groupCollapsed("[LLM] OpenRouter");
    try {
      const body = {
        model: openrouterModel,
        messages: nextMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      };
      console.log("Request body:", body);
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openrouterKey}`,
          "HTTP-Referer": OPENROUTER_SITE_URL,
          "X-Title": OPENROUTER_SITE_NAME,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      console.log("HTTP", res.status, res.statusText);
      const data = await res.json();
      console.log("Response JSON:", data);
      assistantText = data?.choices?.[0]?.message?.content || "";
      if (!assistantText) throw new Error("Empty assistant response");
    } catch (e) {
      console.error("OpenRouter failure:", e);
      console.groupEnd();
      set({
        isLoading: false,
        error: `OpenRouter error: ${String(e.message || e)}`,
      });
      return;
    }
    console.groupEnd();

    const withAssistant = [
      ...nextMessages,
      { role: "assistant", content: assistantText },
    ];
    set({ messages: withAssistant });

    // TTS
    console.groupCollapsed("[TTS] ElevenLabs");
    const audio = get().audioRef;
    try {
      if (!audio) throw new Error("No <audio> element");
      logAudioEvents(audio);

      audio.crossOrigin = "anonymous";
      audio.preload = "auto";
      audio.playsInline = true;
      audio.controls = true;
      audio.muted = false;
      audio.volume = 1;

      const url = `https://api.elevenlabs.io/v1/text-to-speech/${ELEVEN_VOICE_ID}/stream?optimize_streaming_latency=0&output_format=${encodeURIComponent(
        ELEVEN_OUTPUT_FORMAT
      )}`;
      const t0 = performance.now();
      const tRes = await fetch(url, {
        method: "POST",
        headers: {
          "xi-api-key": elevenKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          model_id: ELEVEN_MODEL_ID,
          text: assistantText,
        }),
      });
      const t1 = performance.now();
      console.log(
        "TTS HTTP",
        tRes.status,
        tRes.statusText,
        "time ms:",
        Math.round(t1 - t0)
      );
      if (!tRes.ok) {
        const errText = await tRes.text().catch(() => "");
        throw new Error(`ElevenLabs ${tRes.status}: ${errText}`);
      }
      const blob = await tRes.blob();
      console.log("Blob size:", blob.size, "type:", blob.type);
      if (blob.size < 1024)
        throw new Error(`TTS blob too small (${blob.size} bytes)`);

      audio.pause();
      audio.removeAttribute("src");
      audio.load();

      const blobUrl = URL.createObjectURL(
        blob.type
          ? blob
          : new Blob([await blob.arrayBuffer()], { type: "audio/mpeg" })
      );
      console.log("Blob URL:", blobUrl);

      audio.src = blobUrl;
      audio.load();

      await resumeAnyAudioContext();
      try {
        lipsyncManager.connectAudio(audio);
      } catch (e) {
        console.error("lipsync connect failed:", e);
      }

      await audio.play();
      console.log("audio.play() OK");
    } catch (e) {
      console.error("TTS pipeline error:", e);
      set({ isLoading: false, error: `TTS error: ${String(e.message || e)}` });
      console.groupEnd();
      return;
    }
    console.groupEnd();

    set({ isLoading: false });
  },
}));
