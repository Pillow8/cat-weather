import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface GlassSheetProps {
  label: string;
  trigger: HTMLButtonElement;
  fallbackTrigger?: HTMLButtonElement | null;
  onClose: () => void;
  children: ReactNode;
}

export function GlassSheet({ label, trigger, fallbackTrigger = null, onClose, children }: GlassSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const { body, documentElement } = document;
    const bodyOverflow = body.style.overflow;
    const rootOverflow = documentElement.style.overflow;
    body.style.overflow = documentElement.style.overflow = 'hidden';
    // The native modal provides focus containment, background inertness and Escape.
    dialog.showModal();
    return () => {
      dialog.close();
      body.style.overflow = bodyOverflow;
      documentElement.style.overflow = rootOverflow;
      // Restore focus after commit; fall back to persistent header trigger if opener unmounted.
      queueMicrotask(() => {
        const target = trigger.isConnected
          ? trigger
          : fallbackTrigger?.isConnected
            ? fallbackTrigger
            : null;
        target?.focus({ preventScroll: true });
      });
    };
  }, [trigger, fallbackTrigger]);

  return createPortal(
    <dialog
      ref={ref}
      className="glass-sheet"
      aria-label={label}
      aria-modal="true"
      onKeyDown={(event) => {
        // A nonempty search field can otherwise consume Escape to clear its value.
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="glass-sheet__panel">{children}</div>
    </dialog>,
    document.body,
  );
}
