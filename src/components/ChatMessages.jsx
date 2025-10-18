import { useEffect, useRef } from "react";
import { useChatStore } from "../store/chatStore";

export const ChatMessages = () => {
  const { messages } = useChatStore();
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-left">Chat</h2>
      <div className="h-[520px] overflow-y-auto rounded-lg border border-gray-200 bg-white p-4">
        {messages.length === 0 && (
          <p className="text-gray-500">Start the conversation.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className="mb-3">
            <div className="text-xs uppercase tracking-wide text-gray-400">
              {m.role}
            </div>
            <div className="whitespace-pre-wrap">{m.content}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};
