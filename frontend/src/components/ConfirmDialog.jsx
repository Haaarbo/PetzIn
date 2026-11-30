import { useEffect, useRef } from 'react';
import Button from './Button.jsx';

export default function ConfirmDialog({ request, onAnswer }) {
  const dialogRef = useRef(null);
  const open = request !== null;
  const { title, message, confirmLabel = 'Confirmar', cancelLabel = 'Voltar', variant = 'primary' } = request ?? {};

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={(event) => {
        event.preventDefault();
        onAnswer(false);
      }}
      onClose={() => onAnswer(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) onAnswer(false);
      }}
    >
      <div className="dialog__body">
        <h2 className="dialog__title" id="confirm-title">
          {title}
        </h2>
        <p className="dialog__message" id="confirm-message">
          {message}
        </p>
        <div className="dialog__actions">
          <Button variant="secondary" onClick={() => onAnswer(false)}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={() => onAnswer(true)}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
