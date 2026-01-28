"use client";
import { useState } from "react";

type Track = {
  id: string;
  prompt: string;
  mood: string;
  duration: number;
  fileUrl: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [mood, setMood] = useState("chill");
  const [duration, setDuration] = useState(5);
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [history, setHistory] = useState<Track[]>([]);

  const loadingMessages = [
    "Analyzing prompt…",
    "Composing music…",
    "Rendering audio…",
  ];

  async function generateMusic() {
    if (!prompt.trim()) return;

    setLoading(true);
    setAudioUrl("");

    let index = 0;
    setLoadingText(loadingMessages[index]);

    const interval = setInterval(() => {
      index = (index + 1) % loadingMessages.length;
      setLoadingText(loadingMessages[index]);
    }, 2000);

    try {
      const res = await fetch("http://127.0.0.1:5000/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${mood} ${prompt}`,
          duration,
        }),
      });

      const data = await res.json();
      const fileUrl = `http://127.0.0.1:5000/files/${data.file}`;

      setAudioUrl(fileUrl);

      const newTrack: Track = {
        id: Date.now().toString(),
        prompt,
        mood,
        duration,
        fileUrl,
      };

      setHistory((prev) => [newTrack, ...prev].slice(0, 5));
    } catch {
      alert("Failed to generate music");
    } finally {
      clearInterval(interval);
      setLoading(false);
      setLoadingText("");
    }
  }

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-2xl shadow-xl p-6 space-y-6">
        <h1 className="text-2xl font-bold text-white text-center">
          🎧 BeatForge AI
        </h1>

        <p className="text-sm text-zinc-400 text-center">
          Generate AI-powered music from a simple prompt
        </p>

        {/* Prompt */}
        <input
          className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="e.g. chill lofi background music"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        {/* Mood */}
        <select
          className="w-full px-4 py-3 rounded-lg bg-zinc-800 text-white"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
        >
          <option value="chill">Chill</option>
          <option value="cinematic">Cinematic</option>
          <option value="uplifting">Uplifting</option>
          <option value="dark">Dark</option>
          <option value="lofi">Lo-fi</option>
        </select>

        {/* Duration */}
        <div className="text-sm text-zinc-400">
          Duration: {duration}s
          <input
            type="range"
            min="5"
            max="8"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>

        {/* Generate Button */}
        <button
          onClick={generateMusic}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold transition ${
            loading
              ? "bg-zinc-700 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700"
          } text-white`}
        >
          {loading ? loadingText : "Generate Music"}
        </button>

        {/* Current Audio */}
        {audioUrl && (
          <audio controls className="w-full pt-2">
            <source src={audioUrl} type="audio/wav" />
          </audio>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="pt-4 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-300">
              Recent Generations
            </h2>

            {history.map((track) => (
              <div
                key={track.id}
                className="bg-zinc-800 rounded-lg p-3 text-sm text-zinc-300 space-y-2"
              >
                <div>
                  <span className="font-medium text-white">Prompt:</span>{" "}
                  {track.prompt}
                </div>

                <div className="flex justify-between items-center">
                  <audio controls className="w-full mr-2">
                    <source src={track.fileUrl} type="audio/wav" />
                  </audio>

                  <a
                    href={track.fileUrl}
                    download
                    className="ml-2 text-purple-400 hover:text-purple-300 text-xs"
                  >
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}


