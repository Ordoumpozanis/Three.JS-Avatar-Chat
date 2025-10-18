// src/components/AudioUnlock.jsx
import { useChatStore } from "../store/chatStore";
export default function AudioUnlock() {
  const unlockAudio = useChatStore((s) => s.unlockAudio);
  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={unlockAudio}
        className="rounded bg-black/70 text-white px-3 py-2 text-sm"
      >
        Enable audio
      </button>
    </div>
  );
}
