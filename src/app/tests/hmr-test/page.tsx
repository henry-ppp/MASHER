"use client";

import { useState, useEffect } from "react";

/**
 * Simple diagnostic page that re-renders once a second.
 * Edit any text below, hit Save, and the browser should update instantly
 * if HMR is working through Docker.
 */
export default function HotReloadTestPage() {
  const [tick, setTick] = useState(Date.now());

  // Update clock every second so you always know the page is live-rendering
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 1_000);
    return () => clearInterval(id);
  }, []);

  return (
    <main style={{ fontFamily: "system-ui,sans-serif", padding: "2rem" }}>
      <h1>🔄 Hot-Reload Test Page</h1>

      <p>
        • **Step 1:** Open <code>/hmr-test</code> in your browser.
        <br />• **Step 2:** Edit <code>app/hmr-test/page.tsx</code> and save.
        <br />• <strong>The change should appear instantly</strong>—no manual
        refresh.
      </p>

      <p>
        Current time:&nbsp;
        <strong>{new Date(tick).toLocaleTimeString()}</strong>
      </p>

      <div
        style={{
          marginTop: "2rem",
          padding: "1rem",
          border: "1px dashed #bbb",
          borderRadius: 8,
        }}
      >
        <h2>Try me</h2>
        <p>
          Change this text, saaaaave, and watch the page hot-reload. If it works,
          our polling fix is doing its jooooob. 🎉
        </p>
      </div>
    </main>
  );
}
