
import { useState } from "react";
import { X, Layers3 } from "lucide-react";
import { apiRequest } from "../services/api";

function NewGroupModal({ projectId, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await apiRequest(
        `/api/projects/${projectId}/expense-groups`,
        {
          method: "POST",
          body: JSON.stringify({
            name,
            description
          })
        }
      );

      await onCreated();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="project-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="modal-icon">
              <Layers3 size={22} />
            </div>

            <h2>Novo grupo de despesas</h2>
            <p>Organize os custos deste planejamento.</p>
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

        <form onSubmit={handleSubmit}>
          <label htmlFor="group-name">Nome do grupo</label>

          <input
            id="group-name"
            type="text"
            placeholder="Ex.: Móveis da cozinha"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="group-description">Descrição</label>

          <textarea
            id="group-description"
            placeholder="Descreva quais despesas serão organizadas neste grupo..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />

          {error && <p className="login-error">{error}</p>}

          <div className="modal-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={onClose}
            >
              Cancelar
            </button>

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              <Layers3 size={17} />
              {loading ? "Salvando..." : "Criar grupo"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default NewGroupModal;
