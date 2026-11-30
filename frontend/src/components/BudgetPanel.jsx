import { MoreHorizontal, CheckCircle2 } from "lucide-react";

function BudgetPanel({ budget, estimated, balance, formatCurrency }) {
  const percentage = budget > 0 ? (estimated / budget) * 100 : 0;

  return (
    <div className="panel budget-panel">
      <div className="panel-heading">
        <div>
          <h3>Resumo do orçamento</h3>
          <p>Distribuição dos gastos planejados</p>
        </div>

        <button className="icon-button" aria-label="Mais opções">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="budget-values">
        <div>
          <span>Utilizado do orçamento</span>
          <strong>{percentage.toFixed(1)}%</strong>
        </div>

        <span>
          {formatCurrency(estimated)} de {formatCurrency(budget)}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      <div className="budget-legend">
        <span>
          <i className="legend-dot used" /> Estimado
        </span>

        <span>
          <i className="legend-dot available" /> Disponível
        </span>
      </div>

      <div className="budget-footer">
        <div>
          <span>Saldo disponível</span>
          <strong>{formatCurrency(balance)}</strong>
        </div>

        <CheckCircle2 size={21} />
      </div>
    </div>
  );
}

export default BudgetPanel;