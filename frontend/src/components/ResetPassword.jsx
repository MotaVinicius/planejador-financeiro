
import { useState } from "react";
import { KeyRound, ArrowLeft } from "lucide-react";
import { apiRequest } from "../services/api";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const token = new URLSearchParams(window.location.search).get("token");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Link de recuperação inválido ou incompleto.");
      return;
    }

    if (newPassword.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });

      setSuccess(data.mensagem || data.message || "Senha alterada com sucesso!");
    } catch (err) {
      setError(err.message || "Não foi possível redefinir sua senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand-icon">
          <KeyRound size={28} />
        </div>

        <h1>Nova senha</h1>
        <p className="login-subtitle">
          Escolha uma nova senha para sua conta.
        </p>

        {error && <div className="login-error">{error}</div>}
        {success && <div className="login-success">{success}</div>}

        {!success && (
          <form onSubmit={handleSubmit}>
            <div className="login-input-wrapper">
              <input
                type="password"
                placeholder="Nova senha"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </div>

            <div className="login-input-wrapper">
              <input
                type="password"
                placeholder="Confirme a nova senha"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            <button className="login-button" type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Redefinir senha"}
            </button>
          </form>
        )}

        {success && (
          <button
            className="login-button"
            type="button"
            onClick={() => {
              window.location.href = "/";
            }}
          >
            <ArrowLeft size={16} />
            Voltar ao login
          </button>
        )}
      </div>
    </div>
  );
}
