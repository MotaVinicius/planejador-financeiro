
import { Router } from "express";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// Todas as rotas deste arquivo exigem autenticação
router.use(authMiddleware);

// GET - Listar planejamentos do usuário
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*
       FROM projects p
       INNER JOIN project_members pm
         ON pm.project_id = p.id
       WHERE pm.user_id = $1
       ORDER BY p.id ASC`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao buscar planejamentos"
    });
  }
});

// GET - Buscar planejamento por ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT p.*
       FROM projects p
       INNER JOIN project_members pm
         ON pm.project_id = p.id
       WHERE p.id = $1
         AND pm.user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Planejamento não encontrado"
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao buscar planejamento"
    });
  }
});

// POST - Criar planejamento
router.post("/", async (req, res) => {
  const client = await pool.connect();

  try {
    const { name, type, description, budget } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        mensagem: "Nome e tipo são obrigatórios"
      });
    }

    // Inicia uma transação
    await client.query("BEGIN");

    // Cria o planejamento
    const projectResult = await client.query(
      `INSERT INTO projects
       (name, type, description, budget)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, type, description || null, budget ?? 0]
    );

    const project = projectResult.rows[0];

    // Define quem criou como proprietário
    await client.query(
      `INSERT INTO project_members
       (user_id, project_id, role)
       VALUES ($1, $2, 'owner')`,
      [req.user.id, project.id]
    );

    // Confirma as operações
    await client.query("COMMIT");

    res.status(201).json(project);

  } catch (error) {
    await client.query("ROLLBACK");

    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao criar planejamento"
    });

  } finally {
    client.release();
  }
});

// PATCH - Atualizar planejamento
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, description, budget, status } = req.body;

    // Verifica a permissão do usuário
    const permission = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1
         AND user_id = $2`,
      [id, req.user.id]
    );

    if (permission.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Planejamento não encontrado"
      });
    }

    const role = permission.rows[0].role;

    if (!["owner", "editor"].includes(role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para editar"
      });
    }

    // Define os campos permitidos para atualização
    const fields = { name, type, description, budget, status };

    const allowedFields = Object.entries(fields)
      .filter(([key, value]) => value !== undefined);

    if (allowedFields.length === 0) {
      return res.status(400).json({
        mensagem: "Nenhum campo informado"
      });
    }

    const values = allowedFields.map(([key, value]) => value);

    const setClause = allowedFields
      .map(([key], index) => `${key} = $${index + 1}`)
      .join(", ");

    values.push(id);

    const result = await pool.query(
      `UPDATE projects
       SET ${setClause}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Planejamento não encontrado"
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao atualizar planejamento"
    });
  }
});

// DELETE - Excluir planejamento
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Verifica se o usuário é proprietário
    const permission = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1
         AND user_id = $2`,
      [id, req.user.id]
    );

    if (permission.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Planejamento não encontrado"
      });
    }

    if (permission.rows[0].role !== "owner") {
      return res.status(403).json({
        mensagem: "Somente o proprietário pode excluir"
      });
    }

    const result = await pool.query(
      `DELETE FROM projects
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    res.json({
      mensagem: "Planejamento excluído com sucesso",
      planejamento: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensagem: "Erro ao excluir planejamento"
    });
  }
});

export default router;
