
import { useState } from "react";
import { UserRound, LogOut, ChevronDown } from "lucide-react";

function Topbar({ user, onProfile, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <strong></strong>
      </div>

      <div className="topbar-right">
        <span className="current-date">
          Seu espaço de planejamento
        </span>

        <div className="account-menu-container">
          <button
            className="account-menu-trigger"
            onClick={() => setMenuOpen((current) => !current)}
            type="button"
          >
            <div className="topbar-avatar">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="Foto de perfil" />
              ) : (
                initial
              )}
            </div>
            <ChevronDown size={15} />
          </button>

          {menuOpen && (
            <div className="account-dropdown">
              <div className="account-dropdown-user">
                <strong>{user?.name || "Usuário"}</strong>
                <span>{user?.email || ""}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onProfile();
                }}
              >
                <UserRound size={17} />
                Meu perfil
              </button>

              <button
                type="button"
                className="logout-option"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={17} />
                Sair da conta
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
