
import { useState } from "react";
import { X, Save } from "lucide-react";
import { apiRequest } from "../services/api";

function EditItemModal({ projectId, groupId, item, onClose, onUpdated }) {
  const [name, setName] = useState(item.name || "");
  const [category, setCategory] = useState(item.category || "");
  const [description, setDescription] = useState(item.description || "");
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [estimatedUnitValue, setEstimatedUnitValue] = useState(
    String(item.estimated_unit_value)
  );
  const [actualUnitValue, setActualUnitValue] = useState(
    String(item.actual_unit_value)
  );
  const [status, setStatus] = useState(item.status || "pending");
  const [dueDate, setDueDate] = useState(
    item.due_date ? item.due_date.slice(0, 10) : ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiRequest(
        `/api/projects/${projectId}/expense-groups/${groupId}/items/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name,
            category,
            description: description || null,
            quantity: Number(quantity),
            estimated_unit_value: Number(estimatedUnitValue),
            actual_unit_value: Number(actualUnitValue),
            status,
            due_date: dueDate || null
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
        className="project-modal item-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="modal-icon">
              <Save size={22} />
            </div>

            <h2>Editar item</h2>
            <p>Atualize as informações desta despesa.</p>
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
          <label htmlFor="edit-item-name">Nome do item</label>
          <input
            id="edit-item-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="edit-item-category">Categoria</label>
          <input
            id="edit-item-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="edit-item-description">Descrição</label>
          <textarea
            id="edit-item-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
          />

          <div className="item-form-grid">
            <div>
              <label htmlFor="edit-item-quantity">Quantidade</label>
              <input
                id="edit-item-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="edit-item-status">Status</label>
              <select
                id="edit-item-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="pending">Pendente</option>
                <option value="in_progress">Em andamento</option>
                <option value="completed">Concluído</option>
              </select>
            </div>

            <div>
              <label htmlFor="edit-item-estimated">
                Valor estimado unitário (R$)
              </label>
              <input
                id="edit-item-estimated"
                type="number"
                min="0"
                step="0.01"
                value={estimatedUnitValue}
                onChange={(event) => setEstimatedUnitValue(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="edit-item-actual">
                Valor realizado unitário (R$)
              </label>
              <input
                id="edit-item-actual"
                type="number"
                min="0"
                step="0.01"
                value={actualUnitValue}
                onChange={(event) => setActualUnitValue(event.target.value)}
                required
              />
            </div>
          </div>

          <label htmlFor="edit-item-due-date">Data prevista (opcional)</label>
          <input
            id="edit-item-due-date"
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
              <Save size={17} />
              {loading ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditItemModal;
