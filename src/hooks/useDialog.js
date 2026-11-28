import { useEffect, useRef } from "react";
export function useDialog(isOpen = true) {
  const dialog = useRef(null);
  useEffect(() => {
    if (!isOpen || !dialog.current) return;
    const element = dialog.current;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus();
    };
  }, [isOpen]);
  return dialog;
}
