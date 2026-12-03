
import { useState } from "react";
import { X, ShoppingBag, Check } from "lucide-react";
import { apiRequest } from "../services/api";

function PurchaseItemModal({
  projectId,
  groupId,
  item,
  onClose,
  onPurchased
}) {
  const [actualUnitValue, setActualUnitValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const value = Number(actualUnitValue);

    if (actualUnitValue.trim() === "" || !Number.isFinite(value) || value < 0) {
      setError("Informe um valor válido para o item.");
      return;
    }

    setLoading(true);

    try {
      await apiRequest(
        `/api/projects/${projectId}/expense-groups/${groupId}/items/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            actual_unit_value: value,
            status: "completed"
          })
        }
      );

      await onPurchased();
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
              <ShoppingBag size={22} />
            </div>

            <h2>Registrar compra</h2>
            <p>Informe quanto você pagou por este item.</p>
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
          <div className="purchase-item-info">
            <strong>{item.name}</strong>
            <span>Quantidade: {item.quantity}</span>
          </div>

          <label htmlFor="purchase-item-value">
            Valor pago por unidade (R$)
          </label>
          <input
            id="purchase-item-value"
            type="number"
            min="0"
            step="0.01"
            value={actualUnitValue}
            onChange={(event) => setActualUnitValue(event.target.value)}
            placeholder="Ex.: 450,00"
            required
            autoFocus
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
              <Check size={17} />
              {loading ? "Registrando..." : "Confirmar compra"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default PurchaseItemModal;
