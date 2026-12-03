
import { useState } from "react";

import {
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  House,
  ChevronDown,
  Pencil,
  Trash2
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
  deletingItemId,
  onEditGroup,
  onDeleteGroup,
  onManageLinks,
  onTogglePurchased
}) {
  const [openMenuGroupId, setOpenMenuGroupId] = useState(null);

  return (
    <div className="panel groups-panel">
      <div className="panel-heading">
        <div>
          <h3>Grupos de despesas</h3>
          <p>Organize os custos por categoria</p>
        </div>

        <button className="text-button" type="button">
          Ver todos <ArrowUpRight size={15} />
        </button>
      </div>

      {groups.map((group) => {
        const isExpanded = expandedGroupId === group.id;
        const isMenuOpen = openMenuGroupId === group.id;

        return (
          <div className="group-card" key={group.id}>
            <div className="group-item">
              <button
                className="group-expand-button"
                onClick={() => onToggleGroup(group.id)}
                aria-expanded={isExpanded}
                title={isExpanded ? "Recolher grupo" : "Expandir grupo"}
                type="button"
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

              <div className="group-options">
                <button
                  className="icon-button"
                  aria-label={`Opções de ${group.name}`}
                  aria-expanded={isMenuOpen}
                  title="Opções do grupo"
                  type="button"
                  onClick={() =>
                    setOpenMenuGroupId(isMenuOpen ? null : group.id)
                  }
                >
                  <MoreHorizontal size={19} />
                </button>

                {isMenuOpen && (
                  <div className="group-options-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuGroupId(null);
                        onEditGroup(group);
                      }}
                    >
                      <Pencil size={15} />
                      Editar grupo
                    </button>

                    <button
                      type="button"
                      className="group-delete-option"
                      onClick={() => {
                        setOpenMenuGroupId(null);
                        onDeleteGroup(group);
                      }}
                    >
                      <Trash2 size={15} />
                      Excluir grupo
                    </button>
                  </div>
                )}
              </div>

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
                    onManageLinks={(item) => onManageLinks(item, group)}
                    onTogglePurchased={(item) => onTogglePurchased(item, group)}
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
