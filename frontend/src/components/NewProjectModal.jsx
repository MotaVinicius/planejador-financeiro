
import { useState } from "react";
import { X, FolderPlus } from "lucide-react";
import { apiRequest } from "../services/api";

function NewProjectModal({ onClose, onCreated }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("imovel");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const createdProject = await apiRequest("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name,
          type,
          description,
          budget: Number(budget)
        })
      });

      await onCreated(createdProject);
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
              <FolderPlus size={22} />
            </div>

            <h2>Novo planejamento</h2>
            <p>Organize um novo objetivo financeiro.</p>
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
          <label htmlFor="project-name">Nome do planejamento</label>
          <input
            id="project-name"
            type="text"
            placeholder="Ex.: Reforma da casa"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="project-type">Tipo de planejamento</label>
          <select
            id="project-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            required
          >
            <option value="imovel">Imóvel</option>
            <option value="viagem">Viagem</option>
            <option value="carro">Carro</option>
            <option value="outro">Outro</option>
          </select>

          <label htmlFor="project-description">Descrição</label>
          <textarea
            id="project-description"
            placeholder="Descreva o objetivo deste planejamento..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />

          <label htmlFor="project-budget">Orçamento inicial (R$)</label>
          <input
            id="project-budget"
            type="number"
            placeholder="Ex.: 15000"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            min="0"
            step="0.01"
            required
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
              <FolderPlus size={17} />
              {loading ? "Salvando..." : "Criar planejamento"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default NewProjectModal;
