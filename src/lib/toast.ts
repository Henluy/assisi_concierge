"use client";

import { toast as sonnerToast } from "sonner";

interface ConfirmOptions {
  confirmLabel?: string;
  cancelLabel?: string;
  /** "destructive" colours the confirm button red. */
  tone?: "default" | "destructive";
}

/**
 * Centralised toast helpers used in place of native alert()/confirm().
 * Wraps Sonner so the rest of the app stays library-agnostic.
 */
export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, { description }),

  error: (message: string, description?: string) =>
    sonnerToast.error(message, { description }),

  info: (message: string, description?: string) =>
    sonnerToast(message, { description }),

  warning: (message: string, description?: string) =>
    sonnerToast.warning(message, { description }),

  /**
   * Confirmation toast — resolves to true if the user clicks the confirm action,
   * false on cancel or auto-dismiss.
   */
  confirm: (
    message: string,
    options: ConfirmOptions = {},
  ): Promise<boolean> => {
    const {
      confirmLabel = "OK",
      cancelLabel = "Cancel",
      tone = "default",
    } = options;
    return new Promise<boolean>((resolve) => {
      const id = sonnerToast(message, {
        duration: 10_000,
        action: {
          label: confirmLabel,
          onClick: () => {
            resolve(true);
            sonnerToast.dismiss(id);
          },
        },
        cancel: {
          label: cancelLabel,
          onClick: () => {
            resolve(false);
            sonnerToast.dismiss(id);
          },
        },
        onAutoClose: () => resolve(false),
        onDismiss: () => resolve(false),
        classNames: {
          actionButton:
            tone === "destructive"
              ? "!bg-red-600 hover:!bg-red-700"
              : undefined,
        },
      });
    });
  },
};
