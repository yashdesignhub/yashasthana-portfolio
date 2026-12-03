export interface XpToastMessage {
  id: number;
  title: string;
  body: string;
}

interface XpBalloonToastProps {
  toast: XpToastMessage | null;
  onClose: () => void;
}

export function XpBalloonToast({ toast, onClose }: XpBalloonToastProps) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className="xp-tray-toast"
      role="status"
      aria-live="polite"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="xp-tray-toast__head">
        <span className="xp-tray-toast__info" aria-hidden="true">
          i
        </span>
        <strong className="xp-tray-toast__title">{toast.title}</strong>
        <button
          type="button"
          className="xp-tray-toast__close"
          aria-label="Close notification"
          onClick={onClose}
        >
          ✕
        </button>
      </div>
      <p className="xp-tray-toast__body">{toast.body}</p>
    </div>
  );
}
