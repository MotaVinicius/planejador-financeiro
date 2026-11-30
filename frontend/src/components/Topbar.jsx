function Topbar() {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <strong>Visão geral</strong>
      </div>

      <div className="topbar-right">
        <span className="current-date">
          Seu espaço de planejamento
        </span>

        <div className="topbar-avatar">V</div>
      </div>
    </header>
  );
}

export default Topbar;