"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store-context";

export function ToastNotice() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div className="az-toast" role="status" aria-live="polite">
      <CheckCircle2 size={16} color="#a9cf8b" />
      <span>{toastMessage}</span>
    </div>
  );
}
