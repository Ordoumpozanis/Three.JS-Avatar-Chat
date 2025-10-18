import { useState } from "react";
import { useChatStore } from "../store/chatStore";

export default function KeySetup() {
  const setKeys = useChatStore((s) => s.setKeys);

  const [openrouterKey, setOR] = useState("");
  const [elevenKey, setXI] = useState("");
  const [model, setModel] = useState("openai/gpt-oss-20b:free");

  const submit = (e) => {
    e.preventDefault();
    setKeys({ openrouterKey, elevenKey, openrouterModel: model });
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-pink-400 to-pink-200 flex items-center justify-center p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl space-y-4"
      >
        <h1 className="text-xl font-semibold">Set API keys</h1>

        <div>
          <label className="block text-sm font-medium mb-1">
            OpenRouter API Key
          </label>
          <input
            className="w-full rounded border px-3 py-2"
            type="password"
            placeholder="sk-or-..."
            value={openrouterKey}
            onChange={(e) => setOR(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Chat Model</label>
          <input
            className="w-full rounded border px-3 py-2"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            ElevenLabs API Key
          </label>
          <input
            className="w-full rounded border px-3 py-2"
            type="password"
            placeholder="xi-..."
            value={elevenKey}
            onChange={(e) => setXI(e.target.value)}
            required
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full rounded bg-indigo-600 text-white px-4 py-2"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
