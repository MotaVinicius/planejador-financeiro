import {
  LayoutDashboard,
  FolderKanban,
  Settings,
  Wallet,
  MoreHorizontal
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Wallet size={21} />
        </div>

        <div>
          <strong>meus planejamentos</strong>
          <span>Organize seus objetivos</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENU PRINCIPAL</span>

        <a className="nav-item active" href="#">
          <LayoutDashboard size={19} />
          <span>Visão geral</span>
        </a>

        <a className="nav-item" href="#">
          <FolderKanban size={19} />
          <span>Planejamentos</span>
        </a>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">PREFERÊNCIAS</span>

        <a className="nav-item" href="#">
          <Settings size={19} />
          <span>Configurações</span>
        </a>
      </div>

      <div className="sidebar-bottom">
        <div className="user-avatar">V</div>

        <div className="user-info">
          <strong>Vinicius</strong>
          <span>Administrador</span>
        </div>

        <MoreHorizontal size={20} />
      </div>
    </aside>
  );
}

export default Sidebar;