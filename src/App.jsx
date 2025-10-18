import { useEffect, useRef } from "react";
import { UI } from "./components/UI";
import KeySetup from "./components/KeySetup";
import { useChatStore } from "./store/chatStore";
import { Lipsync } from "wawa-lipsync";

export const lipsyncManager = new Lipsync({});

function App() {
  const ready = useChatStore((s) => s.ready);
  const setAudioRef = useChatStore((s) => s.setAudioRef);
  const audioRef = useRef(null);

  useEffect(() => {
    if (ready && audioRef.current) setAudioRef(audioRef.current);
  }, [ready, setAudioRef]);

  if (!ready) return <KeySetup />;

  return (
    <>
      <audio
        ref={audioRef}
        id="tts-audio"
        preload="auto"
        playsInline
        className="hidden"
      />
      <UI />
    </>
  );
}

export default App;
