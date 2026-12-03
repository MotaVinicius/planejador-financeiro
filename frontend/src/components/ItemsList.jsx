
import {
  Package,
  CalendarDays,
  Pencil,
  Trash2,
  LoaderCircle,
  ShoppingBag
} from "lucide-react";

function ItemsList({
  items,
  formatCurrency,
  loading,
  onEditItem,
  onDeleteItem,
  deletingItemId,
  onManageLinks,
  onTogglePurchased
}) {
  function getStatus(status) {
    const statuses = {
      pending: { label: "Pendente", className: "pending" },
      in_progress: { label: "Em andamento", className: "in-progress" },
      completed: { label: "Comprado", className: "completed" }
    };

    return statuses[status] || statuses.pending;
  }

  if (loading) {
    return (
      <div className="items-loading">
        <LoaderCircle size={18} />
        Carregando itens...
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="items-empty">
        <Package size={20} />
        <span>Nenhum item cadastrado neste grupo.</span>
      </div>
    );
  }

  return (
    <div className="items-list">
      {items.map((item) => {
        const status = getStatus(item.status);
        const isPurchased = item.status === "completed";

        return (
          <div className="expense-item" key={item.id}>
            <input
              className="item-purchased-checkbox"
              type="checkbox"
              checked={isPurchased}
              onChange={() => onTogglePurchased(item)}
              aria-label={`Marcar ${item.name} como comprado`}
              title="Marcar como comprado"
            />

            <div className={`expense-item-icon ${isPurchased ? "purchased" : ""}`}>
              <Package size={18} />
            </div>

            <div className="expense-item-info">
              <strong>{item.name}</strong>
              <span>
                {item.category} · Quantidade: {item.quantity}
              </span>

              {item.due_date && (
                <small>
                  <CalendarDays size={13} />
                  {new Date(
                    `${item.due_date.slice(0, 10)}T00:00:00`
                  ).toLocaleDateString("pt-BR")}
                </small>
              )}
            </div>

            <div className="expense-item-values">
              <strong>
                {formatCurrency(Number(item.total_estimated))}
              </strong>
              <span>Estimado</span>
              <small>
                Realizado: {formatCurrency(Number(item.total_actual))}
              </small>
            </div>

            <span className={`item-status ${status.className}`}>
              {status.label}
            </span>

            <button
              className="icon-button"
              type="button"
              onClick={() => onManageLinks(item)}
              title={`Opções de compra de ${item.name}`}
              aria-label={`Opções de compra de ${item.name}`}
            >
              <ShoppingBag size={16} />
            </button>

            <button
              className="icon-button item-edit-button"
              type="button"
              onClick={() => onEditItem(item)}
              title={`Editar ${item.name}`}
              aria-label={`Editar ${item.name}`}
            >
              <Pencil size={16} />
            </button>

            <button
              className="icon-button item-delete-button"
              type="button"
              onClick={() => onDeleteItem(item)}
              disabled={deletingItemId === item.id}
              title={`Excluir ${item.name}`}
              aria-label={`Excluir ${item.name}`}
            >
              {deletingItemId === item.id ? (
                <LoaderCircle size={16} />
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ItemsList;
