
import { Router } from "express";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router({ mergeParams: true });

router.use(authMiddleware);

// Verifica se o usuário pertence ao planejamento
async function getProjectRole(projectId, userId) {
  const result = await pool.query(
    `SELECT role
     FROM project_members
     WHERE project_id = $1
       AND user_id = $2`,
    [projectId, userId]
  );

  return result.rows[0]?.role ?? null;
}

// GET - Listar grupos de despesas de um planejamento
router.get("/", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        mensagem: "ID do planejamento inválido"
      });
    }

    const role = await getProjectRole(projectId, req.user.id);

    if (!role) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    const result = await pool.query(
      `SELECT
          g.id,
          g.project_id,
          g.name,
          g.description,
          g.created_at,
          g.updated_at,

          COALESCE(
            SUM(i.quantity * i.estimated_unit_value),
            0
          ) AS total_estimated,

          COALESCE(
            SUM(i.quantity * i.actual_unit_value),
            0
          ) AS total_actual,

          COUNT(i.id) AS total_items

       FROM expense_groups g

       LEFT JOIN expense_items i
         ON i.group_id = g.id

       WHERE g.project_id = $1

       GROUP BY g.id

       ORDER BY g.created_at`,
      [projectId]
    );

    return res.json(result.rows);

  } catch (error) {
    console.error("Erro ao listar grupos:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao listar grupos"
    });
  }
});

// POST - Criar grupo de despesas
router.post("/", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const { name, description } = req.body;

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        mensagem: "ID do planejamento inválido"
      });
    }

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        mensagem: "O nome do grupo é obrigatório"
      });
    }

    const role = await getProjectRole(projectId, req.user.id);

    if (!role) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    if (!["owner", "editor"].includes(role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para criar grupos"
      });
    }

    const result = await pool.query(
      `INSERT INTO expense_groups (
          project_id,
          created_by,
          name,
          description
       )
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        projectId,
        req.user.id,
        name.trim(),
        description?.trim() || null
      ]
    );

    return res.status(201).json({
      mensagem: "Grupo criado com sucesso",
      grupo: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao criar grupo:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao criar grupo"
    });
  }
});


// PATCH - Editar grupo de despesas
router.patch("/:groupId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const { name, description } = req.body;

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(groupId) ||
      groupId <= 0
    ) {
      return res.status(400).json({
        mensagem: "ID do planejamento ou grupo inválido"
      });
    }

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        mensagem: "O nome do grupo é obrigatório"
      });
    }

    const role = await getProjectRole(projectId, req.user.id);

    if (!role) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    if (!["owner", "editor"].includes(role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para editar grupos"
      });
    }

    const result = await pool.query(
      `UPDATE expense_groups
       SET name = $1,
           description = $2,
           updated_at = NOW()
       WHERE id = $3
         AND project_id = $4
       RETURNING *`,
      [
        name.trim(),
        description?.trim() || null,
        groupId,
        projectId
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado"
      });
    }

    return res.json({
      mensagem: "Grupo atualizado com sucesso",
      grupo: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao editar grupo:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao editar grupo"
    });
  }
});


// DELETE - Excluir grupo de despesas
router.delete("/:groupId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(groupId) ||
      groupId <= 0
    ) {
      return res.status(400).json({
        mensagem: "ID do planejamento ou grupo inválido"
      });
    }

    const role = await getProjectRole(projectId, req.user.id);

    if (!role) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    if (!["owner", "editor"].includes(role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para excluir grupos"
      });
    }

    const result = await pool.query(
      `DELETE FROM expense_groups
       WHERE id = $1
         AND project_id = $2
       RETURNING *`,
      [groupId, projectId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado"
      });
    }

    return res.json({
      mensagem: "Grupo excluído com sucesso",
      grupo: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao excluir grupo:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao excluir grupo"
    });
  }
});


export default router;
