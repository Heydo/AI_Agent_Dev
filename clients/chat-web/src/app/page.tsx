"use client";
import { useState } from "react";
import type { RequirementResult } from "@autix/contracts";

export default function Home() {
  const [input, setInput] = useState("用户注册时必须绑定手机号，密码至少8位");
  const [result, setResult] = useState<RequirementResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    try {
      // 未配置 NEXT_PUBLIC_API_BASE_URL 时，按页面当前 hostname 拼 API 地址，
      // 这样 localhost / 127.0.0.1 / 局域网 IP 打开都能请求到同一台机器
      const apiBase =
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        `${window.location.protocol}//${window.location.hostname}:4001`;
      const res = await fetch(`${apiBase}/requirement/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 720 }}>
      <h1>Requirement Extract Demo</h1>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={8}
        style={{ width: "100%" }}
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{ marginTop: 12 }}
      >
        {loading ? "提取中…" : "提取"}
      </button>

      {error && (
        <p style={{ marginTop: 12, color: "crimson" }}>请求失败：{error}</p>
      )}

      <pre style={{ marginTop: 16 }}>{JSON.stringify(result, null, 2)}</pre>
    </main>
  );
}
