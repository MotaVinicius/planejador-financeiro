
import { Router } from "express";
import bcrypt from "bcryptjs";
import pool from "../config/database.js";

const router = Router();

// POST - Cadastrar usuário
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

    // Gera o hash da senha
    const passwordHash = await bcrypt.hash(password, 12);

    // Salva o usuário no PostgreSQL
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    res.status(201).json({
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

    res.status(500).json({
      mensagem: "Erro ao cadastrar usuário"
    });
  }
});

export default router;
