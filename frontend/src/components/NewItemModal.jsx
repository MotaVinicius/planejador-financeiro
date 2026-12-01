
import { useState } from "react";
import { X, PackagePlus } from "lucide-react";
import { apiRequest } from "../services/api";

function NewItemModal({ projectId, groupId, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [estimatedUnitValue, setEstimatedUnitValue] = useState("0");
  const [actualUnitValue, setActualUnitValue] = useState("0");
  const [status, setStatus] = useState("pending");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await apiRequest(
        `/api/projects/${projectId}/expense-groups/${groupId}/items`,
        {
          method: "POST",
          body: JSON.stringify({
            name,
            category,
            description,
            quantity: Number(quantity),
            estimated_unit_value: Number(estimatedUnitValue),
            actual_unit_value: Number(actualUnitValue),
            status,
            due_date: dueDate || null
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
        className="project-modal item-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="modal-icon">
              <PackagePlus size={22} />
            </div>

            <h2>Novo item de despesa</h2>
            <p>Cadastre um item dentro do grupo selecionado.</p>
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
          <label htmlFor="item-name">Nome do item</label>
          <input
            id="item-name"
            type="text"
            placeholder="Ex.: Cadeira"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="item-category">Categoria</label>
          <input
            id="item-category"
            type="text"
            placeholder="Ex.: Móveis"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="item-description">Descrição</label>
          <textarea
            id="item-description"
            placeholder="Detalhes sobre este item..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
          />

          <div className="item-form-grid">
            <div>
              <label htmlFor="item-quantity">Quantidade</label>
              <input
                id="item-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="item-status">Status</label>
              <select
                id="item-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="pending">Pendente</option>
                <option value="in_progress">Em andamento</option>
                <option value="completed">Concluído</option>
              </select>
            </div>

            <div>
              <label htmlFor="item-estimated">Valor estimado unitário (R$)</label>
              <input
                id="item-estimated"
                type="number"
                min="0"
                step="0.01"
                value={estimatedUnitValue}
                onChange={(event) => setEstimatedUnitValue(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="item-actual">Valor realizado unitário (R$)</label>
              <input
                id="item-actual"
                type="number"
                min="0"
                step="0.01"
                value={actualUnitValue}
                onChange={(event) => setActualUnitValue(event.target.value)}
                required
              />
            </div>
          </div>

          <label htmlFor="item-due-date">Data prevista (opcional)</label>
          <input
            id="item-due-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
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
              <PackagePlus size={17} />
              {loading ? "Salvando..." : "Cadastrar item"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default NewItemModal;
