"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Check, Download, Monitor, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

export interface InstallAppButtonProps {
  compact?: boolean;
  className?: string;
}

export function InstallAppButton({ compact = false, className = "" }: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as { standalone?: boolean }).standalone);

    if (isStandalone) {
      setInstalled(true);
    }

    const handleBeforeInstallPrompt = (event: BeforeInstallPromptEvent) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
      setShowInstructions(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showInstructions) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowInstructions(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowInstructions(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [showInstructions]);

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setDeferredPrompt(null);
          setInstalled(true);
        }
      } catch {
        setShowInstructions((prev) => !prev);
      }
      return;
    }

    setShowInstructions((prev) => !prev);
  };

  const buttonClasses = compact
    ? "min-h-[44px] px-4 py-2 text-[13px] font-medium rounded-full"
    : "min-h-[44px] px-5 py-2.5 text-[14px] font-medium rounded-full";

  return (
    <div ref={containerRef} className={`relative inline-flex flex-col items-start ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={deferredPrompt ? undefined : showInstructions}
        aria-controls={deferredPrompt ? undefined : panelId}
        className={`inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[transform,background-color,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8] cursor-pointer ${buttonClasses} ${
          installed
            ? "bg-[var(--dl-surface,#ffffff)] text-[var(--dl-ink,#0e1530)] border border-[var(--dl-line,#e4e7f1)] hover:bg-[var(--dl-surface-2,#f7f8fc)]"
            : "bg-[var(--dl-primary,#3451e8)] text-white shadow-[0_1px_2px_rgba(14,21,48,0.08)] hover:bg-[var(--dl-primary-2,#2238c2)]"
        }`}
      >
        {installed ? (
          <>
            <Check className="h-4 w-4 shrink-0 text-[var(--dl-mint,#0e9f6e)]" aria-hidden="true" />
            <span>Installed</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Install on Chrome</span>
          </>
        )}
      </button>

      {showInstructions && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Install Planner instructions"
          className="fixed inset-x-4 bottom-4 z-50 sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[320px] rounded-[18px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-4 text-[var(--dl-ink,#0e1530)] shadow-[0_12px_32px_-12px_rgba(14,21,48,0.18)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[14px] font-medium text-[var(--dl-ink,#0e1530)]">
                {installed ? "Planner is installed" : "Add Planner to your device"}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--dl-ink-2,#4a5272)]">
                {installed
                  ? "Open it from your apps or follow these steps on another device."
                  : "If the browser prompt did not open, install manually:"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              aria-label="Close install instructions"
              className="inline-flex h-11 w-11 -mr-2 -mt-2 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-2,#4a5272)] hover:bg-[var(--dl-surface-2,#f7f8fc)] hover:text-[var(--dl-ink,#0e1530)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-start gap-3 rounded-xl border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-3">
              <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dl-primary,#3451e8)]" aria-hidden="true" />
              <div className="text-[13px] leading-snug">
                <p className="font-medium text-[var(--dl-ink,#0e1530)]">Chrome</p>
                <p className="mt-0.5 text-[var(--dl-ink-2,#4a5272)]">
                  Menu ⋮ → Install app
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-3">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dl-primary,#3451e8)]" aria-hidden="true" />
              <div className="text-[13px] leading-snug">
                <p className="font-medium text-[var(--dl-ink,#0e1530)]">iPhone Safari</p>
                <p className="mt-0.5 text-[var(--dl-ink-2,#4a5272)]">
                  Share → Add to Home Screen
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
