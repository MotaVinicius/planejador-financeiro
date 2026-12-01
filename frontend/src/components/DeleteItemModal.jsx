
import { useState } from "react";
import { X, Trash2, LoaderCircle, AlertTriangle } from "lucide-react";

function DeleteItemModal({ item, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);

    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={loading ? undefined : onClose}>
      <section
        className="project-modal delete-item-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="modal-icon delete-modal-icon">
              <Trash2 size={22} />
            </div>

            <h2>Excluir item</h2>
            <p>Você está prestes a excluir esta despesa.</p>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="delete-item-warning">
          <AlertTriangle size={19} />
          <div>
            <strong>{item.name}</strong>
            <p>
              Essa ação é permanente e não poderá ser desfeita.
            </p>
          </div>
        </div>

        <div className="modal-actions">
          <button
            className="secondary-button"
            type="button"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </button>

          <button
            className="delete-confirm-button"
            type="button"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="delete-spinner" />
                Excluindo...
              </>
            ) : (
              <>
                <Trash2 size={17} />
                Excluir item
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteItemModal;
