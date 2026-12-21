'use client';

import { useRef, useState, useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function useEnquiryReady() {
  // Keep server-rendered forms disabled until their client-only submit handlers are attached.
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function useLocalEnquiryCopy(summary: string | null) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState<{ text: string; message: string } | null>(null);

  async function copy() {
    if (!summary?.trim()) return;
    try {
      await navigator.clipboard.writeText(summary);
      setResult({ text: summary, message: 'Copied to clipboard. Nothing has been sent.' });
    } catch {
      if (field.current?.value !== summary) return;
      field.current.focus();
      field.current.select();
      setResult({ text: summary, message: 'Clipboard access is unavailable. The summary is selected for manual copying.' });
    }
  }

  return { field, copy, clearCopyStatus: () => setResult(null), copyStatus: result?.text === summary ? result.message : '' };
}
