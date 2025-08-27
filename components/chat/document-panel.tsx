"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SelectionMenu } from "@/components/chat/selection-menu";
import { useSharedChatContext } from "../chat-provider";

import { useChat } from "@ai-sdk/react";

export function DocumentPanel() {
  const { openedDocumentId, chat } = useSharedChatContext();
  const { messages, sendMessage } = useChat({
    chat,
  });

  const openedDocPart = useMemo(() => {
    if (!openedDocumentId) return null;

    const parts = messages
      .flatMap((m) => m.parts ?? [])
      .filter(
        (p) =>
          p && p.type === "data-createDocument" && p.id === openedDocumentId
      );

    const part = parts[parts.length - 1];

    if (!part) return null;

    if (part.type !== "data-createDocument") return null;

    return part;
  }, [messages, openedDocumentId]);

  const [selectionMenu, setSelectionMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    selectedText: "",
    inputValue: "",
  });
  const documentRef = useRef<HTMLDivElement>(null);

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim() && documentRef.current) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      setSelectionMenu({
        visible: true,
        x: rect.left + rect.width / 2,
        y: rect.top - 60,
        selectedText: selection.toString(),
        inputValue: "",
      });
    } else {
      setSelectionMenu((prev) => ({ ...prev, visible: false }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectionMenu.visible &&
        !(event.target as Element).closest(".selection-menu")
      ) {
        setSelectionMenu((prev) => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectionMenu.visible]);

  const sendSuggestion = (suggestion: string) => {
    sendMessage({
      text: suggestion,
    });
  };

  const handleApply = () => {
    sendMessage({
      text: `Here is the selected text: ${selectionMenu.selectedText}. Here is the user's input: ${selectionMenu.inputValue}`,
    });
    setSelectionMenu((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="flex-1 flex flex-col relative">
      {!openedDocumentId ? (
        <div className="flex-1 grid place-items-center p-8">
          <div className="text-center max-w-md mx-auto">
            {/* Icon */}
            <div className="mx-auto mb-4 h-12 w-12 rounded-xl border border-[#e5e5e5]/15 bg-transparent flex items-center justify-center">
              <svg
                className="h-6 w-6 text-[#e5e5e5]/60"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M8 4h5l5 5v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 4v4a1 1 0 0 0 1 1h4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Text */}
            <h2 className="text-[#e5e5e5] text-lg font-medium">
              No document open
            </h2>
            <p className="text-[#e5e5e5]/70 text-sm mt-1">
              Create a new document from your prompt or select one from the
              list.
            </p>

            {/* Suggestions */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {[
                "Draft a project brief",
                "Turn notes into a doc",
                "Write a blog outline",
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendSuggestion(s)}
                  className="rounded-full border border-[#e5e5e5]/15 px-3 py-1 text-xs text-[#e5e5e5]/80 hover:border-[#e5e5e5]/30 hover:text-[#e5e5e5] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="p-4 border-b border-[#3a3a3a]">
            <h2 className="text-lg font-medium text-[#e5e5e5] flex items-center gap-2">
              {openedDocPart?.data.title || "Untitled"}
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e5e5e5]/5 px-2 py-0.5 text-[11px] text-[#e5e5e5]/70">
                <span className="relative inline-flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#e5e5e5]/40 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#e5e5e5]" />
                </span>
                {openedDocPart?.data.status
                  ? openedDocPart.data.status.charAt(0).toUpperCase() +
                    openedDocPart.data.status.slice(1)
                  : null}
              </span>
            </h2>
          </div>

          {/* Canvas/Editor */}
          <div className="flex-1 p-8 overflow-auto">
            <div className="max-w-2xl mx-auto">
              <div
                ref={documentRef}
                onMouseUp={handleTextSelection}
                className="text-[#e5e5e5] leading-relaxed space-y-4 font-mono text-base select-text"
              >
                {openedDocPart?.data.content ? (
                  <pre className="whitespace-pre-wrap text-[#e5e5e5]">
                    {openedDocPart.data.content}
                  </pre>
                ) : (
                  <p className="text-[#e5e5e5]/70">Waiting for content…</p>
                )}
              </div>
            </div>
          </div>

          <SelectionMenu
            visible={selectionMenu.visible}
            x={selectionMenu.x}
            y={selectionMenu.y}
            selectedText={selectionMenu.selectedText}
            inputValue={selectionMenu.inputValue}
            onChange={(val) =>
              setSelectionMenu((prev) => ({ ...prev, inputValue: val }))
            }
            onApply={() => {
              handleApply();
            }}
            onCancel={() =>
              setSelectionMenu((prev) => ({ ...prev, visible: false }))
            }
          />
        </>
      )}
    </div>
  );
}
