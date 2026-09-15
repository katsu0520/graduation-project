"use client";

import { type ReactNode } from "react";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  submitLabel?: string;
  onSubmit?: () => void;
};

function Modal({
  title,
  onClose,
  children,
  submitLabel,
  onSubmit,
}: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-lg bg-white p-6">
        <div className="flex justify-between border-b pb-4">
          <div>{title}</div>
          <button type="button" onClick={onClose} aria-label="閉じる">
            x
          </button>
        </div>
        <div className="py-4">{children}</div>
        <div className="flex justify-end gap-3 border-t pt-4">
          <button
            className="rounded border px-4 py-2"
            type="button"
            onClick={onClose}
          >
            閉じる
          </button>
          {submitLabel && (
            <button
              className="rounded bg-blue-700 px-4 py-2 text-white"
              type="button"
              onClick={onSubmit}
            >
              {submitLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;
