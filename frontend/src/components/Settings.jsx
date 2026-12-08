
import {
  Palette,
  Bell,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

function Settings({ user, theme, onThemeChange }) {
  return (
    <div className="settings-page">
      <section className="settings-header">
        <div>
          <span className="eyebrow">PREFERÊNCIAS</span>
          <h1>Configurações</h1>
          <p>
            Personalize sua experiência e gerencie as preferências da sua conta.
          </p>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Palette size={20} />
          <div>
            <h2>Aparência</h2>
            <p>Personalize a aparência da aplicação.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Tema da aplicação</strong>
            <span>Escolha como o My Planner será exibido.</span>
          </div>

          <div className="settings-option-value">
            <select
              value={theme}
              onChange={(event) => onThemeChange(event.target.value)}
              aria-label="Tema da aplicação"
            >
              <option value="dark">Dark Neon</option>
              <option value="light">Light</option>
            </select>
            <ChevronRight size={18} />
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Bell size={20} />
          <div>
            <h2>Notificações</h2>
            <p>Gerencie os avisos que deseja receber.</p>
          </div>
        </div>

        <div className="settings-empty">
          <span>
            As preferências de notificações estarão disponíveis em breve.
          </span>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <ShieldCheck size={20} />
          <div>
            <h2>Segurança e conta</h2>
            <p>Informações relacionadas à sua conta.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Conta conectada</strong>
            <span>{user?.email || "E-mail não disponível"}</span>
          </div>
          <span className="settings-status">Ativa</span>
        </div>
      </section>
    </div>
  );
}

export default Settings;
