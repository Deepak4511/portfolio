"use client";

import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { mountPortfolioScene } from "@/lib/scene/createScene";

const SceneContext = createContext({
  talk: () => {},
  fly: () => {},
  go: () => {},
});

export function useScene() {
  return useContext(SceneContext);
}

export default function PortfolioShell({ levels, children }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const scene = mountPortfolioScene(rootRef.current, canvasRef.current, {
      levels,
      portraitUrl: "/data/portrait.bin",
    });
    sceneRef.current = scene;

    return () => {
      scene?.destroy();
      sceneRef.current = null;
    };
  }, [levels]);

  const api = useMemo(
    () => ({
      talk: (duration) => sceneRef.current?.talk(duration),
      fly: () => sceneRef.current?.fly(),
      go: (selector) => sceneRef.current?.go(selector),
    }),
    []
  );

  return (
    <SceneContext.Provider value={api}>
      <div className="page-root" id="top" ref={rootRef}>
        <canvas className="gl-canvas" ref={canvasRef} aria-hidden="true" />
        {children}
      </div>
    </SceneContext.Provider>
  );
}
