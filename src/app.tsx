// src/app.tsx
import { useState, type FormEvent } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage: Message = { role: "user", content: input };
    setMessages((old) => [...old, newMessage]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: newMessage.content }),
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
      setMessages((old) => [
        ...old,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
      setLoading(false);
      return;
    }

    const data = (await res.json()) as { reply: string };
    setMessages((old) => [
      ...old,
      { role: "assistant", content: data.reply as string },
    ]);
    setLoading(false);
  };

  return (
    <div className="app">
      <h1>TripSage 🌍</h1>
      <div className="chat-window">
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            <strong>{m.role === "user" ? "You" : "TripSage"}</strong>
            <p>{m.content}</p>
          </div>
        ))}
        {loading && <div className="message assistant">Thinking…</div>}
      </div>
      <form onSubmit={sendMessage} className="input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for trip ideas, budgets, etc..."
        />
        <button type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
