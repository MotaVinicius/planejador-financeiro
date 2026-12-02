
import { Trash2, X, AlertTriangle } from "lucide-react";

function DeleteGroupModal({
  group,
  onClose,
  onConfirm,
  loading
}) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="project-modal delete-item-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="delete-modal-icon">
              <AlertTriangle size={24} />
            </div>

            <h2>Excluir grupo</h2>
            <p>
              Tem certeza de que deseja excluir este grupo?
            </p>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="delete-item-warning">
          <strong>{group.name}</strong>

          <p>
            Todos os itens e links de compra associados a este
            grupo também serão excluídos permanentemente.
            Essa ação não poderá ser desfeita.
          </p>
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
            onClick={onConfirm}
            disabled={loading}
          >
            <Trash2 size={17} />
            {loading ? "Excluindo..." : "Excluir grupo"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteGroupModal;
