
import { Router } from "express";
import pool from "../config/database.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router({ mergeParams: true });

router.use(authMiddleware);

// Verifica o perfil do usuário no planejamento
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

// Verifica se o grupo pertence ao planejamento
async function groupExists(groupId, projectId) {
  const result = await pool.query(
    `SELECT id
     FROM expense_groups
     WHERE id = $1
       AND project_id = $2`,
    [groupId, projectId]
  );

  return result.rowCount > 0;
}

// GET - Listar itens de um grupo
router.get("/", async (req, res) => {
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

    const exists = await groupExists(groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado neste planejamento"
      });
    }

    const result = await pool.query(
      `SELECT
          i.id,
          i.group_id,
          i.name,
          i.category,
          i.description,
          i.quantity,
          i.estimated_unit_value,
          i.actual_unit_value,

          (i.quantity * i.estimated_unit_value)
            AS total_estimated,

          CASE
    WHEN i.status = 'completed'
    THEN (i.quantity * i.actual_unit_value)
    ELSE 0
END AS total_actual,

          i.status,
          i.due_date,
          i.created_at,
          i.updated_at

       FROM expense_items i

       WHERE i.group_id = $1

       ORDER BY i.created_at`,
      [groupId]
    );

    return res.json(result.rows);

  } catch (error) {
    console.error("Erro ao listar itens:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao listar itens"
    });
  }
});

// POST - Criar item em um grupo
router.post("/", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);

    const {
      name,
      category,
      description,
      quantity = 1,
      estimated_unit_value = 0,
      actual_unit_value = 0,
      status = "pending",
      due_date = null
    } = req.body;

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

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        mensagem: "Nome e categoria são obrigatórios"
      });
    }

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        mensagem: "A quantidade deve ser um número inteiro maior que zero"
      });
    }

    if (
      typeof estimated_unit_value !== "number" ||
      !Number.isFinite(estimated_unit_value) ||
      estimated_unit_value < 0 ||
      typeof actual_unit_value !== "number" ||
      !Number.isFinite(actual_unit_value) ||
      actual_unit_value < 0
    ) {
      return res.status(400).json({
        mensagem: "Os valores unitários devem ser números iguais ou maiores que zero"
      });
    }

    if (
      !["pending", "in_progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        mensagem: "Status inválido"
      });
    }

    if (
      due_date !== null &&
      (
        typeof due_date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(due_date)
      )
    ) {
      return res.status(400).json({
        mensagem: "A data deve estar no formato AAAA-MM-DD"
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
        mensagem: "Você não tem permissão para cadastrar itens"
      });
    }

    const exists = await groupExists(groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado neste planejamento"
      });
    }

    const result = await pool.query(
      `INSERT INTO expense_items (
          group_id,
          created_by,
          name,
          category,
          description,
          quantity,
          estimated_unit_value,
          actual_unit_value,
          status,
          due_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)

       RETURNING
          *,
          (quantity * estimated_unit_value) AS total_estimated,
          (quantity * actual_unit_value) AS total_actual`,
      [
        groupId,
        req.user.id,
        name.trim(),
        category.trim(),
        description?.trim() || null,
        quantity,
        estimated_unit_value,
        actual_unit_value,
        status,
        due_date
      ]
    );

    return res.status(201).json({
      mensagem: "Item cadastrado com sucesso",
      item: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao cadastrar item:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar item"
    });
  }
});

// PATCH - Atualizar item
router.patch("/:itemId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const itemId = Number(req.params.itemId);

    if (
      !Number.isInteger(projectId) || projectId <= 0 ||
      !Number.isInteger(groupId) || groupId <= 0 ||
      !Number.isInteger(itemId) || itemId <= 0
    ) {
      return res.status(400).json({
        mensagem: "IDs inválidos"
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
        mensagem: "Você não tem permissão para editar itens"
      });
    }

    const exists = await groupExists(groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado neste planejamento"
      });
    }

    const allowedFields = {
      name: "name",
      category: "category",
      description: "description",
      quantity: "quantity",
      estimated_unit_value: "estimated_unit_value",
      actual_unit_value: "actual_unit_value",
      status: "status",
      due_date: "due_date"
    };

    const fields = Object.keys(req.body);

    if (fields.length === 0) {
      return res.status(400).json({
        mensagem: "Informe pelo menos um campo para atualizar"
      });
    }

    const invalidFields = fields.filter(
      field => !Object.hasOwn(allowedFields, field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        mensagem: "Existem campos não permitidos",
        campos: invalidFields
      });
    }

    // Validar os campos recebidos
    for (const field of fields) {
      const value = req.body[field];

      if (["name", "category"].includes(field)) {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            mensagem: `${field} deve ser um texto não vazio`
          });
        }
      }

      if (field === "description") {
        if (value !== null && typeof value !== "string") {
          return res.status(400).json({
            mensagem: "Descrição deve ser um texto ou null"
          });
        }
      }

      if (field === "quantity") {
        if (!Number.isInteger(value) || value <= 0) {
          return res.status(400).json({
            mensagem: "Quantidade deve ser um inteiro maior que zero"
          });
        }
      }

      if (
        ["estimated_unit_value", "actual_unit_value"].includes(field)
      ) {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          return res.status(400).json({
            mensagem: `${field} deve ser um número maior ou igual a zero`
          });
        }
      }

      if (field === "status") {
        if (!["pending", "in_progress", "completed"].includes(value)) {
          return res.status(400).json({
            mensagem: "Status inválido"
          });
        }
      }

      if (field === "due_date") {
        if (
          value !== null &&
          (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
          )
        ) {
          return res.status(400).json({
            mensagem: "Data deve estar no formato AAAA-MM-DD ou ser null"
          });
        }
      }
    }

    // Montar dinamicamente os campos da atualização
    const setClauses = [];
    const values = [];

    for (const field of fields) {
      let value = req.body[field];

      if (typeof value === "string") {
        value = value.trim();
      }

      values.push(value);

      setClauses.push(
        `${allowedFields[field]} = $${values.length}`
      );
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");

    // Parâmetros para localizar o item
    values.push(itemId);
    values.push(groupId);

    const result = await pool.query(
      `UPDATE expense_items
       SET ${setClauses.join(", ")}

       WHERE id = $${values.length - 1}
         AND group_id = $${values.length}

       RETURNING
          *,
          (quantity * estimated_unit_value) AS total_estimated,
          (quantity * actual_unit_value) AS total_actual`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste grupo"
      });
    }

    return res.json({
      mensagem: "Item atualizado com sucesso",
      item: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao atualizar item:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar item"
    });
  }
});

// DELETE - Excluir item
router.delete("/:itemId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const itemId = Number(req.params.itemId);

    if (
      !Number.isInteger(projectId) || projectId <= 0 ||
      !Number.isInteger(groupId) || groupId <= 0 ||
      !Number.isInteger(itemId) || itemId <= 0
    ) {
      return res.status(400).json({
        mensagem: "IDs inválidos"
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
        mensagem: "Você não tem permissão para excluir itens"
      });
    }

    const exists = await groupExists(groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Grupo não encontrado neste planejamento"
      });
    }

    const result = await pool.query(
      `DELETE FROM expense_items
       WHERE id = $1
         AND group_id = $2
       RETURNING id, name`,
      [itemId, groupId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste grupo"
      });
    }

    return res.json({
      mensagem: "Item excluído com sucesso",
      item: result.rows[0]
    });

  } catch (error) {
    console.error("Erro ao excluir item:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao excluir item"
    });
  }
});

export default router;
