import { useState, useRef, useEffect } from "react";

function App() {
  const [prompt, setPrompt] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const sendMessage = async () => {
    if (!prompt.trim()) return;

    const newChat = [...chat, { role: "user", content: prompt }];
    setChat(newChat);
    setPrompt("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      setChat([
        ...newChat,
        { role: "ai", content: data.response || "⚠️ No response." },
      ]);
    } catch (err) {
      setChat([
        ...newChat,
        { role: "ai", content: "❌ Server error." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-950 px-4 py-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-purple-400 mb-6 text-center">🧠 AI Coding Assistant</h1>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto mb-4 p-4 rounded-lg bg-gray-900 shadow-md">
          {chat.map((msg, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg max-w-[85%] whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-purple-600 text-white self-end ml-auto"
                  : "bg-gray-700 text-white self-start mr-auto"
              }`}
            >
              {msg.content}
            </div>
          ))}
          {loading && (
            <div className="text-sm text-gray-400 italic">AI is thinking...</div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex flex-col gap-2">
          <textarea
            className="w-full p-3 rounded-md bg-gray-800 text-white resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={3}
            value={prompt}
            placeholder="Ask your coding question..."
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-md text-white font-semibold disabled:opacity-50"
          >
            {loading ? "Thinking..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
