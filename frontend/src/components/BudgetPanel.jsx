import {
  MoreHorizontal,
  TrendingUp,
  CircleMinus,
  Wallet
} from "lucide-react";

function BudgetPanel({
  budget,
  estimated,
  balance,
  actual,
  purchasedItems = [],
  formatCurrency
}) {
  const percentage = budget > 0 ? (estimated / budget) * 100 : 0;

  const amountToSpend = estimated - actual;

  return (
    <div className="panel budget-panel">
      <div className="panel-heading">
        <div>
          <h3>Resumo do orçamento</h3>
          <p>Histórico de gastos do planejamento</p>
        </div>

        <button className="icon-button" aria-label="Mais opções">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Orçamento total */}
      <div className="budget-history-header">
        <div className="budget-history-label">
          <Wallet size={17} />
          <span>Orçamento total</span>
        </div>

        <strong>{formatCurrency(budget)}</strong>
      </div>

      {/* Progresso do orçamento */}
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

      {/* Histórico de gastos */}
      <div className="budget-history">

        <div className="budget-history-title">
          <span>Histórico de gastos</span>
          <span>{purchasedItems.length} itens</span>
        </div>

        {/* Gasto estimado fixo no início da lista */}
        <div className="budget-history-item budget-estimated-item">
          <div className="budget-history-item-info">
            <strong>Gasto estimado</strong>
            <span>Total previsto para o projeto</span>
          </div>

          <strong className="budget-history-item-value">
            {formatCurrency(estimated)}
          </strong>

          <div className="budget-history-item-icon estimated-icon">
            <TrendingUp size={19} />
          </div>
        </div>

        {/* Lista rolável de compras */}
        <div className="budget-history-list">
          {purchasedItems.length === 0 ? (
            <div className="budget-history-empty">
              Nenhum item comprado ainda.
            </div>
          ) : (
            purchasedItems.map((item) => (
              <div className="budget-history-item" key={item.id}>
                <div className="budget-history-item-info">
                  <strong>{item.name}</strong>

                  <span>
                    {item.group_name} · Quantidade: {item.quantity}
                  </span>
                </div>

                <strong className="budget-history-item-value">
                  {formatCurrency(Number(item.total_actual))}
                </strong>

                <div className="budget-history-item-icon">
                  <CircleMinus size={19} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Falta gastar fixo no rodapé */}
      <div className="budget-footer">
        <div>
          <span>Falta gastar</span>
          <strong>{formatCurrency(amountToSpend)}</strong>
        </div>

        <TrendingUp size={21} />
      </div>
    </div>
  );
}

export default BudgetPanel;