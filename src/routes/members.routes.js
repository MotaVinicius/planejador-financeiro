
import { Router } from "express";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router({
  mergeParams: true //permite que o Router filho receba os parâmetros definidos na rota pai (no caso, o projectId da rota /api/projects/:projectId/members)
});

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET: listar membros de um planejamento
router.get("/", async (req, res) => {
  try {
    const { projectId } = req.params;

    console.log("Project ID recebido:", projectId);
    console.log("User ID autenticado:", req.user.id);

    // Verifica se o usuário autenticado tem acesso ao planejamento
    const access = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1 AND user_id = $2`,
      [projectId, req.user.id]
    );

    console.log("Resultado da consulta:", access.rows);

    if (access.rows.length === 0) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    // Busca os membros do planejamento
    const result = await pool.query(
      `SELECT
         u.id,
         u.name,
         u.email,
         pm.role,
         pm.created_at
       FROM project_members pm
       JOIN users u ON u.id = pm.user_id
       WHERE pm.project_id = $1
       ORDER BY pm.created_at ASC`,
      [projectId]
    );

    res.json({
      planejamento_id: Number(projectId),
      total_membros: result.rows.length,
      membros: result.rows
    });

  } catch (error) {
    console.error("Erro ao listar membros:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar membros do planejamento"
    });
  }
});


// POST: adicionar um membro ao planejamento
router.post("/", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email, role } = req.body;

    // Verifica se o usuário autenticado é proprietário
    const access = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1 AND user_id = $2`,
      [projectId, req.user.id]
    );

    if (access.rows.length === 0 || access.rows[0].role !== "owner") {
      return res.status(403).json({
        mensagem: "Somente o proprietário pode adicionar membros"
      });
    }

    // Valida os dados recebidos
    if (!email || !role) {
      return res.status(400).json({
        mensagem: "E-mail e permissão são obrigatórios"
      });
    }

    if (!["editor", "viewer"].includes(role)) {
      return res.status(400).json({
        mensagem: "Permissão inválida. Utilize editor ou viewer"
      });
    }

    // Procura o usuário pelo e-mail
    const userResult = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado"
      });
    }

    const user = userResult.rows[0];

    // Verifica se o usuário já é membro
    const existingMember = await pool.query(
      `SELECT user_id
       FROM project_members
       WHERE project_id = $1 AND user_id = $2`,
      [projectId, user.id]
    );

    if (existingMember.rows.length > 0) {
      return res.status(409).json({
        mensagem: "Este usuário já participa do planejamento"
      });
    }

    // Adiciona o usuário ao planejamento
    const result = await pool.query(
      `INSERT INTO project_members (user_id, project_id, role)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [user.id, projectId, role]
    );

    res.status(201).json({
      mensagem: "Membro adicionado com sucesso",
      membro: {
        ...result.rows[0],
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Erro ao adicionar membro:", error);

    res.status(500).json({
      mensagem: "Erro ao adicionar membro"
    });
  }
});


 // PATCH: alterar a permissão de um membro
router.patch("/:userId", async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body;

    // Verifica se o usuário autenticado é proprietário
    const access = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1 AND user_id = $2`,
      [projectId, req.user.id]
    );

    if (access.rows.length === 0 || access.rows[0].role !== "owner") {
      return res.status(403).json({
        mensagem: "Somente o proprietário pode alterar permissões"
      });
    }

    // Valida a nova permissão
    if (!["editor", "viewer"].includes(role)) {
      return res.status(400).json({
        mensagem: "Permissão inválida. Utilize editor ou viewer"
      });
    }

    // Impede que o proprietário altere a própria permissão
    if (Number(userId) === req.user.id) {
      return res.status(400).json({
        mensagem: "Você não pode alterar sua própria permissão"
      });
    }

    // Atualiza a permissão do membro
    const result = await pool.query(
      `UPDATE project_members
       SET role = $1
       WHERE project_id = $2 AND user_id = $3
       RETURNING *`,
      [role, projectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Membro não encontrado neste planejamento"
      });
    }

    res.json({
      mensagem: "Permissão atualizada com sucesso",
      membro: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao alterar permissão:", error);

    res.status(500).json({
      mensagem: "Erro ao alterar permissão"
    });
  }
});


 // DELETE: remover um membro do planejamento
router.delete("/:userId", async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    // Verifica se o usuário autenticado é proprietário
    const access = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1 AND user_id = $2`,
      [projectId, req.user.id]
    );

    if (access.rows.length === 0 || access.rows[0].role !== "owner") {
      return res.status(403).json({
        mensagem: "Somente o proprietário pode remover membros"
      });
    }

    // Impede que o proprietário remova a si próprio
    if (Number(userId) === req.user.id) {
      return res.status(400).json({
        mensagem: "Você não pode remover a si mesmo do planejamento"
      });
    }

    // Remove o vínculo entre usuário e planejamento
    const result = await pool.query(
      `DELETE FROM project_members
       WHERE project_id = $1 AND user_id = $2
       RETURNING *`,
      [projectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        mensagem: "Membro não encontrado neste planejamento"
      });
    }

    res.json({
      mensagem: "Membro removido do planejamento com sucesso",
      membro: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao remover membro:", error);

    res.status(500).json({
      mensagem: "Erro ao remover membro"
    });
  }
});



export default router;
