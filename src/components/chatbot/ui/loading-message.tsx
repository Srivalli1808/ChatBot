"use client";

import { useEffect, useState } from "react";

const messages = [
  "Please wait...",
  "Thinking about your question 🤔",
  "Getting your answer ready…",
  "Processing… hang tight!",
  "Just a moment, almost there!",
];

export default function LoadingMessage() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-sm rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 bg-white shadow">
      {messages[index]}
    </div>
  );
}
