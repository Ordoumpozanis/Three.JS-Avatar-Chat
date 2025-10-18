import { useRef } from "react";
import { useChatStore } from "../store/chatStore";

export const ChatInput = () => {
  const inputRef = useRef(null);
  const { sendMessage, isLoading, error, ready } = useChatStore();

  const onSubmit = async (e) => {
    e.preventDefault();
    const val = inputRef.current.value;
    inputRef.current.value = "";
    await sendMessage(val);
  };

  return (
    <div className="w-full bg-white border-t border-gray-200 p-3">
      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <input
          ref={inputRef}
          className="flex-1 rounded border border-gray-300 px-3 py-2 outline-none focus:ring"
          placeholder={
            ready ? "Type and press Enter…" : "Add API keys to enable chat"
          }
          disabled={isLoading || !ready}
        />
        <button
          type="submit"
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={isLoading || !ready}
        >
          Send
        </button>
      </form>
      {error && <div className="mt-2 text-sm text-red-600">{error}</div>}
    </div>
  );
};
