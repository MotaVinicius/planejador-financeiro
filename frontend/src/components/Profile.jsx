
import { useState } from "react";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Save,
  ShieldCheck
} from "lucide-react";
import { apiRequest } from "../services/api";

function Profile({ user, onUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(event) {
    event.preventDefault();

    setProfileError("");
    setProfileSuccess("");
    setSavingProfile(true);

    try {
      const data = await apiRequest("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name, email })
      });

      onUpdated(data.usuario);
      setProfileSuccess("Dados pessoais atualizados com sucesso.");
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação da senha não corresponde.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }

    setSavingPassword(true);

    try {
      const data = await apiRequest("/api/users/me/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      setPasswordSuccess(data.mensagem || "Senha alterada com sucesso.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="profile-page">
      <section className="profile-heading">
        <div>
          <span className="eyebrow">SUA CONTA</span>
          <h1>Meu perfil</h1>
          <p>Gerencie seus dados pessoais e as configurações de segurança.</p>
        </div>
      </section>

      <section className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-section-icon">
            <UserRound size={20} />
          </div>

          <div>
            <h2>Dados pessoais</h2>
            <p>Atualize as informações da sua conta.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>
          <div className="profile-form-group">
            <label htmlFor="profile-name">Nome completo</label>

            <div className="profile-input-wrapper">
              <UserRound size={18} />

              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="profile-email">E-mail</label>

            <div className="profile-input-wrapper">
              <Mail size={18} />

              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          {profileError && (
            <p className="profile-message error">{profileError}</p>
          )}

          {profileSuccess && (
            <p className="profile-message success">{profileSuccess}</p>
          )}

          <button
            className="primary-button profile-save-button"
            type="submit"
            disabled={savingProfile}
          >
            <Save size={17} />
            {savingProfile ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>

      <section className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-section-icon security">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2>Segurança</h2>
            <p>Altere sua senha de acesso.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>
          <div className="profile-form-group">
            <label htmlFor="current-password">Senha atual</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="current-password"
                type="password"
                placeholder="Digite sua senha atual"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="new-password">Nova senha</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="new-password"
                type="password"
                placeholder="Mínimo de 8 caracteres"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label htmlFor="confirm-password">Confirmar nova senha</label>

            <div className="profile-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="confirm-password"
                type="password"
                placeholder="Digite a nova senha novamente"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
          </div>

          {passwordError && (
            <p className="profile-message error">{passwordError}</p>
          )}

          {passwordSuccess && (
            <p className="profile-message success">{passwordSuccess}</p>
          )}

          <button
            className="primary-button profile-save-button"
            type="submit"
            disabled={savingPassword}
          >
            <LockKeyhole size={17} />
            {savingPassword ? "Alterando..." : "Alterar senha"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Profile;
