
import { Router } from "express";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router({ mergeParams: true });

router.use(authMiddleware);

// GET - Resumo financeiro de um planejamento
router.get("/", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        mensagem: "ID do planejamento inválido"
      });
    }

    // Verifica se o usuário pertence ao planejamento
    const memberResult = await pool.query(
      `SELECT role
       FROM project_members
       WHERE project_id = $1
         AND user_id = $2`,
      [projectId, req.user.id]
    );

    if (memberResult.rowCount === 0) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    const role = memberResult.rows[0].role;

    // Busca os dados do planejamento e calcula os totais
    const result = await pool.query(
      `WITH group_totals AS (
          SELECT
              g.id,
              g.name,
              g.description,
              g.created_at,

              COUNT(i.id)::INTEGER AS total_items,

              COALESCE(
                  SUM(i.quantity * i.estimated_unit_value),
                  0
              ) AS total_estimated,

              COALESCE(
                  SUM(
                      CASE
                          WHEN i.status = 'completed'
                          THEN i.quantity * i.actual_unit_value
                          ELSE 0
                      END
                  ),
                  0
              ) AS total_actual

          FROM expense_groups g

          LEFT JOIN expense_items i
              ON i.group_id = g.id

          WHERE g.project_id = $1

          GROUP BY g.id
      ),

      purchased_items AS (
          SELECT
              COALESCE(
                  json_agg(
                      json_build_object(
                          'id', i.id,
                          'name', i.name,
                          'category', i.category,
                          'quantity', i.quantity,
                          'group_id', g.id,
                          'group_name', g.name,
                          'actual_unit_value', i.actual_unit_value,
                          'total_actual', i.quantity * i.actual_unit_value
                      )
                      ORDER BY i.updated_at DESC
                  ),
                  '[]'::json
              ) AS items

          FROM expense_items i

          INNER JOIN expense_groups g
              ON g.id = i.group_id

          WHERE g.project_id = $1
            AND i.status = 'completed'
      ),

      project_totals AS (
          SELECT
              COUNT(i.id)::INTEGER AS total_items,

              COALESCE(
                  SUM(i.quantity * i.estimated_unit_value),
                  0
              ) AS total_estimated,

              COALESCE(
                  SUM(
                      CASE
                          WHEN i.status = 'completed'
                          THEN i.quantity * i.actual_unit_value
                          ELSE 0
                      END
                  ),
                  0
              ) AS total_actual

          FROM expense_groups g

          LEFT JOIN expense_items i
              ON i.group_id = g.id

          WHERE g.project_id = $1
      )

      SELECT
          p.id,
          p.name,
          p.type,
          p.description,
          COALESCE(p.budget, 0) AS budget,
          p.status,
          p.created_at,

          pt.total_items,
          pt.total_estimated,
          pt.total_actual,

          pi.items AS purchased_items,

          (
              COALESCE(p.budget, 0) - pt.total_estimated
          ) AS estimated_budget_balance,

          (
              COALESCE(p.budget, 0) - pt.total_actual
          ) AS actual_budget_balance,

          COALESCE(
              (
                  SELECT json_agg(
                      json_build_object(
                          'id', gt.id,
                          'name', gt.name,
                          'description', gt.description,
                          'total_items', gt.total_items,
                          'total_estimated', gt.total_estimated,
                          'total_actual', gt.total_actual
                      )
                      ORDER BY gt.created_at
                  )
                  FROM group_totals gt
              ),
              '[]'::json
          ) AS groups

      FROM projects p

      CROSS JOIN project_totals pt
      CROSS JOIN purchased_items pi

      WHERE p.id = $1`,
      [projectId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Planejamento não encontrado"
      });
    }

    return res.json({
      ...result.rows[0],
      user_role: role
    });

  } catch (error) {
    console.error("Erro ao consultar resumo:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao consultar resumo do planejamento"
    });
  }
});

export default router;
