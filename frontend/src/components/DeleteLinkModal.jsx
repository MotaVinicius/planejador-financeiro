
import { Trash2, X, AlertTriangle } from "lucide-react";

function DeleteLinkModal({
  link,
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

            <h2>Excluir opção</h2>
            <p>
              Tem certeza de que deseja excluir esta opção de compra?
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
          <strong>{link.name}</strong>

          <p>
            Esta opção será removida permanentemente.
            {link.is_preferred &&
              " Como ela é a preferida, outra opção disponível poderá ser selecionada automaticamente."}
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
            {loading ? "Excluindo..." : "Excluir opção"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteLinkModal;
