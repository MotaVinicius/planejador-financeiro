
import {
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  House,
  ChevronDown
} from "lucide-react";

import ItemsList from "./ItemsList";

function GroupsPanel({
  groups,
  formatCurrency,
  onAddGroup,
  onAddItem,
  expandedGroupId,
  onToggleGroup,
  itemsByGroup,
  itemsLoading,
  itemsErrors,
  onEditItem,
  onDeleteItem,
  deletingItemId
}) {
  return (
    <div className="panel groups-panel">
      <div className="panel-heading">
        <div>
          <h3>Grupos de despesas</h3>
          <p>Organize os custos por categoria</p>
        </div>

        <button className="text-button">
          Ver todos <ArrowUpRight size={15} />
        </button>
      </div>

      {groups.map((group) => {
        const isExpanded = expandedGroupId === group.id;

        return (
          <div className="group-card" key={group.id}>
            <div className="group-item">
              <button
                className="group-expand-button"
                onClick={() => onToggleGroup(group.id)}
                aria-expanded={isExpanded}
                title={isExpanded ? "Recolher grupo" : "Expandir grupo"}
              >
                <div className="group-icon">
                  <House size={19} />
                </div>

                <div className="group-info">
                  <strong>{group.name}</strong>
                  <span>{group.items} itens cadastrados</span>
                </div>

                <ChevronDown
                  className={`group-chevron ${isExpanded ? "expanded" : ""}`}
                  size={18}
                />
              </button>

              <div className="group-total">
                <strong>{formatCurrency(group.estimated)}</strong>
                <span>Estimado</span>
              </div>

              <button
                className="icon-button"
                aria-label="Opções do grupo"
                type="button"
              >
                <MoreHorizontal size={19} />
              </button>

              <button
                className="add-item-button"
                onClick={() => onAddItem(group)}
                title={`Adicionar item em ${group.name}`}
                type="button"
              >
                <Plus size={15} />
                <span>Adicionar item</span>
              </button>
            </div>

            {isExpanded && (
              <div className="group-items-container">
                {itemsErrors[group.id] ? (
                  <p className="items-error">
                    {itemsErrors[group.id]}
                  </p>
                ) : (
                  <ItemsList
                    items={itemsByGroup[group.id] || []}
                    formatCurrency={formatCurrency}
                    loading={Boolean(itemsLoading[group.id])}
                    onEditItem={(item) => onEditItem(item, group)}
                    onDeleteItem={(item) => onDeleteItem(item, group)}
                    deletingItemId={deletingItemId}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}

      <button
        className="add-group-button"
        onClick={onAddGroup}
        type="button"
      >
        <Plus size={17} />
        Adicionar grupo de despesas
      </button>
    </div>
  );
}

export default GroupsPanel;
