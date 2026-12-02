
import { useState } from "react";
import { X, Save } from "lucide-react";
import { apiRequest } from "../services/api";

function EditProjectModal({
  project,
  onClose,
  onUpdated
}) {
  const [name, setName] = useState(project.name || "");
  const [type, setType] = useState(project.type || "outro");
  const [description, setDescription] = useState(
    project.description || ""
  );
  const [budget, setBudget] = useState(
    String(project.budget ?? "")
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await apiRequest(`/api/projects/${project.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name,
          type,
          description,
          budget: Number(budget)
        })
      });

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

            <h2>Editar planejamento</h2>
            <p>Atualize as informações do seu projeto.</p>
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
          <label htmlFor="edit-project-name">
            Nome do planejamento
          </label>

          <input
            id="edit-project-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="edit-project-type">
            Tipo de planejamento
          </label>

          <select
            id="edit-project-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            required
          >
            <option value="imovel">Imóvel</option>
            <option value="viagem">Viagem</option>
            <option value="carro">Carro</option>
            <option value="outro">Outro</option>
          </select>

          <label htmlFor="edit-project-description">
            Descrição
          </label>

          <textarea
            id="edit-project-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />

          <label htmlFor="edit-project-budget">
            Orçamento (R$)
          </label>

          <input
            id="edit-project-budget"
            type="number"
            min="0"
            step="0.01"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            required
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

export default EditProjectModal;
