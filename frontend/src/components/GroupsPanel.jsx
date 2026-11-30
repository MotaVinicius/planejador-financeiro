import {
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  House
} from "lucide-react";

function GroupsPanel({ groups, formatCurrency }) {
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

      {groups.map((group) => (
        <div className="group-item" key={group.id}>
          <div className="group-icon">
            <House size={19} />
          </div>

          <div className="group-info">
            <strong>{group.name}</strong>
            <span>{group.items} itens cadastrados</span>
          </div>

          <div className="group-total">
            <strong>{formatCurrency(group.estimated)}</strong>
            <span>Estimado</span>
          </div>

          <button className="icon-button" aria-label="Opções do grupo">
            <MoreHorizontal size={19} />
          </button>
        </div>
      ))}

      <button className="add-group-button">
        <Plus size={17} />
        Adicionar grupo de despesas
      </button>
    </div>
  );
}

export default GroupsPanel;