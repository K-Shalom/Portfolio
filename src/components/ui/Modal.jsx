import { useId } from "react";
import { useDialog } from "../../hooks/useDialog";

export default function Modal({ title, children, onClose, className = "" }) {
  const dialog = useDialog();
  const titleId = useId();
  return (
    <dialog
      ref={dialog}
      className={`project-dialog ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-heading">
          <h2 id={titleId}>{title}</h2>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close project details"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
