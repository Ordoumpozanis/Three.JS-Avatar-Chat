import { useEffect, useState } from "react";
import { useChatStore } from "../store/chatStore";

export default function SettingsModal() {
  const {
    settingsOpen,
    closeSettings,
    saveSettings,
    openrouterKey,
    elevenKey,
    openrouterModel,
    ready,
  } = useChatStore();
  const [okey, setOkey] = useState(openrouterKey || "");
  const [ekey, setEkey] = useState(elevenKey || "");
  const [model, setModel] = useState(
    openrouterModel || "openai/gpt-oss-20b:free"
  );

  useEffect(() => {
    if (settingsOpen) {
      setOkey(openrouterKey || "");
      setEkey(elevenKey || "");
      setModel(openrouterModel || "openai/gpt-oss-20b:free");
    }
  }, [settingsOpen, openrouterKey, elevenKey, openrouterModel]);

  if (!settingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => ready && closeSettings()}
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">API Settings</h2>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              OpenRouter API Key
            </label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2"
              type="password"
              value={okey}
              onChange={(e) => setOkey(e.target.value)}
              placeholder="sk-or-..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Chat Model</label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="openai/gpt-oss-20b:free"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              ElevenLabs API Key
            </label>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2"
              type="password"
              value={ekey}
              onChange={(e) => setEkey(e.target.value)}
              placeholder="xi-..."
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            className="px-4 py-2 rounded border border-gray-300"
            onClick={() => ready && closeSettings()}
            type="button"
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-indigo-600 text-white"
            onClick={() =>
              saveSettings({
                openrouterKey: okey,
                elevenKey: ekey,
                openrouterModel: model,
              })
            }
            type="button"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
