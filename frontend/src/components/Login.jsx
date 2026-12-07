
import { useState } from "react";
import {
  Wallet,
  LockKeyhole,
  Mail,
  LogIn,
  UserRound,
  UserPlus,
  ArrowLeft,
  KeyRound
} from "lucide-react";

import { apiRequest } from "../services/api";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function changeMode(newMode) {
    setMode(newMode);
    setError("");
    setSuccess("");
    setPassword("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "register") {
        await apiRequest("/api/users", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            password
          })
        });

        setMode("login");
        setName("");
        setPassword("");
        setSuccess("Conta criada com sucesso! Faça login para continuar.");

      } else if (mode === "forgot") {
        await apiRequest("/api/auth/forgot-password", {
          method: "POST",
          body: JSON.stringify({ email })
        });

        setSuccess(
          "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha."
        );

      } else {
        const data = await apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password })
        });

        if (!data.token) {
          throw new Error("O servidor não retornou um token de acesso.");
        }

        onLogin(data.token);
      }

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";
  const isForgot = mode === "forgot";

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand-icon">
          <Wallet size={26} />
        </div>

        <h1>Meus Planejamentos</h1>

        <p className="login-subtitle">
          {isRegister
            ? "Crie sua conta e comece a organizar seus objetivos."
            : isForgot
              ? "Informe seu e-mail para receber o link de recuperação."
              : "Entre na sua conta para acessar seus projetos."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label htmlFor="name">Nome completo</label>

              <div className="login-input-wrapper">
                <UserRound size={18} />

                <input
                  id="name"
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
            </>
          )}

          <label htmlFor="email">E-mail</label>

          <div className="login-input-wrapper">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          {!isForgot && (
            <>
              <label htmlFor="password">Senha</label>

              <div className="login-input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="password"
                  type="password"
                  placeholder={
                    isRegister
                      ? "Crie uma senha (mínimo 8 caracteres)"
                      : "Digite sua senha"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={isRegister ? 8 : undefined}
                  required
                />
              </div>
            </>
          )}

          {!isRegister && !isForgot && (
            <div className="forgot-password-link">
              <button
                type="button"
                onClick={() => changeMode("forgot")}
              >
                Esqueceu sua senha?
              </button>
            </div>
          )}

          {error && <p className="login-error">{error}</p>}

          {success && <p className="login-success">{success}</p>}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {isRegister ? (
              <UserPlus size={18} />
            ) : isForgot ? (
              <KeyRound size={18} />
            ) : (
              <LogIn size={18} />
            )}

            {loading
              ? "Aguarde..."
              : isRegister
                ? "Criar conta"
                : isForgot
                  ? "Enviar link de recuperação"
                  : "Entrar"}
          </button>
        </form>

        <div className="login-switch">
          {isForgot ? (
            <button
              type="button"
              onClick={() => changeMode("login")}
            >
              <ArrowLeft size={15} />
              Voltar para o login
            </button>
          ) : isRegister ? (
            <>
              <span>Já possui uma conta?</span>

              <button
                type="button"
                onClick={() => changeMode("login")}
              >
                Fazer login
              </button>
            </>
          ) : (
            <>
              <span>Ainda não possui uma conta?</span>

              <button
                type="button"
                onClick={() => changeMode("register")}
              >
                Criar conta
              </button>
            </>
          )}
        </div>

        <span className="login-footer">
          Organização financeira, de forma simples.
        </span>
      </section>
    </main>
  );
}

export default Login;
