"use client";

import { useEffect, useRef, useState } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useScene } from "@/components/layout/PortfolioShell";
import { getChatReply } from "@/data/chat";

export default function AskSection({
  heading,
  lead,
  assistantName,
  assistantSubtitle,
  greeting,
  placeholder,
  starterChips,
}) {
  const [messages, setMessages] = useState(() => [
    { role: "bot", text: greeting },
  ]);
  const [inputValue, setInputValue] = useState("");
  const logRef = useRef(null);
  const replyTimerRef = useRef(0);
  const { talk } = useScene();

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return () => window.clearTimeout(replyTimerRef.current);
  }, []);

  const submitQuestion = (rawQuestion) => {
    const question = rawQuestion.trim();
    if (!question) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    talk(1600);

    window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: getChatReply(question) },
      ]);
    }, 700);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuestion(inputValue);
    setInputValue("");
  };

  const handleReset = () => {
    window.clearTimeout(replyTimerRef.current);
    setMessages([{ role: "bot", text: greeting }]);
  };

  return (
    <section className="section-band ask-section" id="ask" data-sec="navy">
      <div className="ui-wrap ask-grid">
        <div className="ask-intro">
          <SectionHeading>{heading}</SectionHeading>
          <p className="ui-lead">{lead}</p>
          <div className="ui-form-anchor" data-form="orb" />
        </div>

        <div className="ask-chat">
          <div className="ask-chat-head">
            <div>
              <strong>{assistantName}</strong>
              <span>{assistantSubtitle}</span>
            </div>
            <button
              className="ui-icon-btn"
              type="button"
              aria-label="Start the chat again"
              onClick={handleReset}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>

          <div
            className="ask-log"
            ref={logRef}
            data-lenis-prevent="1"
            aria-live="polite"
          >
            {messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}`}
                className={
                  msg.role === "user" ? "ask-msg ask-msg--user" : "ask-msg"
                }
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="ask-chips">
            {starterChips.map((chip) => (
              <button
                key={chip}
                className="ui-chip"
                type="button"
                onClick={() => submitQuestion(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <form className="ask-form" onSubmit={handleSubmit}>
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <input
              id="ask-input"
              name="q"
              type="text"
              autoComplete="off"
              className="ask-input"
              placeholder={placeholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button className="ui-btn" type="submit" aria-label="Send question">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20V4M5 11l7-7 7 7" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
