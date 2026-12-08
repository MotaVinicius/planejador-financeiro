
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Settings,
  Wallet
} from "lucide-react";

function Sidebar({ activePage, onNavigate, user }) {
  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Wallet size={21} />
        </div>

        <div>
          <strong>My Planner</strong>
          <span>Organize seus objetivos</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENU PRINCIPAL</span>

        <button
          className={`nav-item ${activePage === "home" ? "active" : ""}`}
          onClick={() => onNavigate("home")}
        >
          <LayoutDashboard size={19} />
          <span>Início</span>
        </button>

        <button
          className={`nav-item ${activePage === "my-projects" ? "active" : ""}`}
          onClick={() => onNavigate("my-projects")}
        >
          <FolderKanban size={19} />
          <span>Meus planejamentos</span>
        </button>

        <button
          className={`nav-item ${activePage === "shared-projects" ? "active" : ""}`}
          onClick={() => onNavigate("shared-projects")}
        >
          <Users size={19} />
          <span>Compartilhados comigo</span>
        </button>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">PREFERÊNCIAS</span>

        <button
          className={`nav-item ${activePage === "settings" ? "active" : ""}`}
          onClick={() => onNavigate("settings")}
        >
          <Settings size={19} />
          <span>Configurações</span>
        </button>
      </div>

      <div className="sidebar-bottom">
        <div className="user-avatar">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="Foto de perfil" />
          ) : (
            initial
          )}
        </div>

        <div className="user-info">
          <strong>{user?.name || "Usuário"}</strong>
          <span>{user?.email || "Conta"}</span>
        </div>

      </div>
    </aside>
  );
}

export default Sidebar;
