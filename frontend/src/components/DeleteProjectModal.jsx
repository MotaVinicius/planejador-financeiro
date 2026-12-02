
import { Trash2, X, AlertTriangle } from "lucide-react";

function DeleteProjectModal({
  project,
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

            <h2>Excluir planejamento</h2>
            <p>
              Tem certeza de que deseja excluir este planejamento?
            </p>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <div className="delete-item-warning">
          <strong>{project.name}</strong>

          <p>
            Todos os grupos, itens e links de compra associados
            a este planejamento também serão excluídos
            permanentemente.
          </p>

          <p>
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
            {loading ? "Excluindo..." : "Excluir planejamento"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteProjectModal;
