
import { Router } from "express";
import bcrypt from "bcryptjs";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// =====================================================
// POST - Cadastrar usuário (público)
// =====================================================
router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        mensagem: "Nome, e-mail e senha são obrigatórios"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        mensagem: "E-mail inválido"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        mensagem: "A senha deve ter pelo menos 8 caracteres"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso",
      usuario: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado"
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar usuário"
    });
  }
});

// =====================================================
// A partir daqui, todas as rotas exigem autenticação
// =====================================================
router.use(authMiddleware);

// =====================================================
// GET - Consultar próprio perfil
// =====================================================
router.get("/me", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado"
      });
    }

    return res.json({
      usuario: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensagem: "Erro ao consultar perfil"
    });
  }
});

// =====================================================
// PATCH - Atualizar nome e e-mail
// =====================================================
router.patch("/me", async (req, res) => {
  try {
    const { name, email } = req.body;

    if (name === undefined && email === undefined) {
      return res.status(400).json({
        mensagem: "Informe pelo menos um dado para atualizar"
      });
    }

    const currentUser = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (currentUser.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado"
      });
    }

    const updatedName =
      name === undefined ? currentUser.rows[0].name : name.trim();

    const updatedEmail =
      email === undefined
        ? currentUser.rows[0].email
        : email.trim().toLowerCase();

    if (!updatedName) {
      return res.status(400).json({
        mensagem: "O nome não pode ficar vazio"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedEmail)) {
      return res.status(400).json({
        mensagem: "E-mail inválido"
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2
       WHERE id = $3
       RETURNING id, name, email, created_at`,
      [updatedName, updatedEmail, req.user.id]
    );

    return res.json({
      mensagem: "Perfil atualizado com sucesso",
      usuario: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado"
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar perfil"
    });
  }
});

// =====================================================
// PATCH - Alterar senha
// =====================================================
router.patch("/me/password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        mensagem: "Senha atual e nova senha são obrigatórias"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        mensagem: "A nova senha deve ter pelo menos 8 caracteres"
      });
    }

    const result = await pool.query(
      `SELECT password_hash
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado"
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      result.rows[0].password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        mensagem: "A senha atual está incorreta"
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await pool.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [newPasswordHash, req.user.id]
    );

    return res.json({
      mensagem: "Senha alterada com sucesso"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensagem: "Erro ao alterar senha"
    });
  }
});

export default router;
