
import { useState } from "react";
import { X, Save } from "lucide-react";
import { apiRequest } from "../services/api";

function EditGroupModal({
  projectId,
  group,
  onClose,
  onUpdated
}) {
  const [name, setName] = useState(group.name || "");
  const [description, setDescription] = useState(
    group.description || ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await apiRequest(
        `/api/projects/${projectId}/expense-groups/${group.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name,
            description
          })
        }
      );

      await onUpdated();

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
              <Save size={22} />
            </div>

            <h2>Editar grupo</h2>
            <p>Atualize as informações deste grupo de despesas.</p>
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
          <label htmlFor="edit-group-name">
            Nome do grupo
          </label>

          <input
            id="edit-group-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="edit-group-description">
            Descrição
          </label>

          <textarea
            id="edit-group-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />

          {error && (
            <p className="login-error">{error}</p>
          )}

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
              <Save size={17} />
              {loading ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditGroupModal;
