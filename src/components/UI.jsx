import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { Experience } from "./Experience";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";

export const UI = () => {
  return (
    <section className="h-full w-full grid grid-cols-1 lg:grid-cols-10">
      {/* Left 70%: chat */}
      <div className="min-h-0 lg:col-span-7 flex flex-col">
        <div className="p-6 flex-1 min-h-0 overflow-y-auto">
          <ChatMessages />
        </div>
        <ChatInput />
      </div>

      {/* Right 30%: avatar */}
      <div className="min-h-0 lg:col-span-3 bg-gradient-to-b from-pink-400 to-pink-200">
        <Canvas shadows camera={{ position: [12, 8, 26], fov: 30 }}>
          <Suspense>
            <Experience />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
};
