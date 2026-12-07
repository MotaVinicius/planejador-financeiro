
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../config/database.js";
import { sendEmail } from "../config/email.js";

const router = Router();

// POST - Fazer login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        mensagem: "E-mail e senha são obrigatórios"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT id, name, email, password_hash
       FROM users
       WHERE LOWER(email) = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos"
      });
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET não configurado");
    }

    const token = jwt.sign(
      { sub: String(user.id) },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao realizar login"
    });
  }
});


// POST - Solicitar recuperação de senha
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        mensagem: "Informe um e-mail válido"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE LOWER(email) = $1`,
      [normalizedEmail]
    );

    // Resposta genérica para não revelar se uma conta existe
    const successMessage =
      "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";

    if (result.rows.length === 0) {
      return res.json({ mensagem: successMessage });
    }

    const user = result.rows[0];

    // Gera um token aleatório e seguro
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Armazena somente o hash do token
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Invalida solicitações anteriores ainda não utilizadas
    await pool.query(
      `UPDATE password_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
         AND used_at IS NULL`,
      [user.id]
    );

    // Salva o novo token com validade de 15 minutos
    await pool.query(
      `INSERT INTO password_reset_tokens
       (user_id, token_hash, expires_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP + INTERVAL '15 minutes')`,
      [user.id, tokenHash]
    );

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error("FRONTEND_URL não configurada");
    }

    const resetLink =
      `${frontendUrl}/reset-password?token=${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "Redefinição de senha - MyPlanner",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <h2>Olá, ${user.name}!</h2>

            <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>

            <p>Clique no botão abaixo para criar uma nova senha:</p>

            <a
              href="${resetLink}"
              style="
                display: inline-block;
                padding: 12px 24px;
                background-color: #2563eb;
                color: #ffffff;
                text-decoration: none;
                border-radius: 6px;
              "
            >
              Redefinir minha senha
            </a>

            <p>Este link expira em 15 minutos e só pode ser utilizado uma vez.</p>

            <p>Se você não solicitou essa alteração, ignore este e-mail.</p>

            <p>Equipe MyPlanner</p>
          </div>
        `
      });
    } catch (emailError) {
      // Invalida o token caso o envio do e-mail falhe
      await pool.query(
        `UPDATE password_reset_tokens
         SET used_at = CURRENT_TIMESTAMP
         WHERE token_hash = $1`,
        [tokenHash]
      );

      throw emailError;
    }

    return res.json({
      mensagem: successMessage
    });

  } catch (error) {
    console.error("Erro na recuperação de senha:", error);

    return res.status(500).json({
      mensagem: "Erro ao solicitar recuperação de senha"
    });
  }
});


 
// POST - Redefinir senha
router.post("/reset-password", async (req, res) => {
  const client = await pool.connect();

  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        mensagem: "Token e nova senha são obrigatórios"
      });
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        mensagem: "A nova senha deve possuir pelo menos 8 caracteres"
      });
    }

    // Gera o hash do token recebido
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await client.query("BEGIN");

    // Busca um token válido e bloqueia seu registro
    const result = await client.query(
      `SELECT id, user_id
       FROM password_reset_tokens
       WHERE token_hash = $1
         AND expires_at > CURRENT_TIMESTAMP
         AND used_at IS NULL
       FOR UPDATE`,
      [tokenHash]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        mensagem: "Link inválido, expirado ou já utilizado"
      });
    }

    const resetRequest = result.rows[0];

    // Criptografa a nova senha
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Atualiza a senha do usuário
    await client.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [passwordHash, resetRequest.user_id]
    );

    // Marca o token como utilizado
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [resetRequest.id]
    );

    // Invalida outros tokens pendentes do mesmo usuário
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
         AND used_at IS NULL`,
      [resetRequest.user_id]
    );

    await client.query("COMMIT");

    return res.json({
      mensagem: "Senha redefinida com sucesso. Você já pode fazer login."
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erro ao redefinir senha:", error);

    return res.status(500).json({
      mensagem: "Erro ao redefinir senha"
    });

  } finally {
    client.release();
  }
});


export default router;
