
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

// Verifica se o item pertence ao grupo e ao planejamento
async function itemExists(itemId, groupId, projectId) {
  const result = await pool.query(
    `SELECT i.id
     FROM expense_items i
     INNER JOIN expense_groups g
       ON g.id = i.group_id
     WHERE i.id = $1
       AND i.group_id = $2
       AND g.project_id = $3`,
    [itemId, groupId, projectId]
  );

  return result.rowCount > 0;
}

// Valida URLs HTTP e HTTPS
function isValidUrl(value) {
  try {
    const parsedUrl = new URL(value);

    return ["http:", "https:"].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
}

// GET - Listar opções de compra de um item
router.get("/", async (req, res) => {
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

    const exists = await itemExists(itemId, groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste planejamento"
      });
    }

    const result = await pool.query(
      `SELECT
          id,
          item_id,
          name,
          url,
          price,
          notes,
          is_preferred,
          created_at

       FROM item_links

       WHERE item_id = $1

       ORDER BY is_preferred DESC NULLS LAST, created_at`,
      [itemId]
    );

    return res.json(result.rows);

  } catch (error) {
    console.error("Erro ao listar links:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao listar links"
    });
  }
});

// POST - Cadastrar opção de compra
router.post("/", async (req, res) => {
  const client = await pool.connect();

  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const itemId = Number(req.params.itemId);

    const {
      name,
      url,
      price = null,
      notes = null,
      is_preferred = false
    } = req.body;

    if (
      !Number.isInteger(projectId) || projectId <= 0 ||
      !Number.isInteger(groupId) || groupId <= 0 ||
      !Number.isInteger(itemId) || itemId <= 0
    ) {
      return res.status(400).json({
        mensagem: "IDs inválidos"
      });
    }

    if (
      typeof name !== "string" || !name.trim() ||
      typeof url !== "string" || !isValidUrl(url)
    ) {
      return res.status(400).json({
        mensagem: "Informe um nome e uma URL HTTP ou HTTPS válida"
      });
    }

    if (
      price !== null &&
      (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0
      )
    ) {
      return res.status(400).json({
        mensagem: "O preço deve ser um número maior ou igual a zero, ou null"
      });
    }

    if (notes !== null && typeof notes !== "string") {
      return res.status(400).json({
        mensagem: "As observações devem ser um texto ou null"
      });
    }

    if (typeof is_preferred !== "boolean") {
      return res.status(400).json({
        mensagem: "is_preferred deve ser true ou false"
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
        mensagem: "Você não tem permissão para cadastrar opções"
      });
    }

    const exists = await itemExists(itemId, groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste planejamento"
      });
    }

    await client.query("BEGIN");

    // Se esta opção for preferida, desmarca a anterior
    if (is_preferred) {
      await client.query(
        `UPDATE item_links
         SET is_preferred = FALSE
         WHERE item_id = $1`,
        [itemId]
      );
    }

    const result = await client.query(
      `INSERT INTO item_links (
          item_id,
          name,
          url,
          price,
          notes,
          is_preferred
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        itemId,
        name.trim(),
        url.trim(),
        price,
        notes?.trim() || null,
        is_preferred
      ]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      mensagem: "Opção de compra cadastrada com sucesso",
      link: result.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erro ao cadastrar opção:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Já existe uma opção preferida para este item"
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar opção"
    });

  } finally {
    client.release();
  }
});

// PATCH - Atualizar opção de compra
router.patch("/:linkId", async (req, res) => {
  const client = await pool.connect();

  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const itemId = Number(req.params.itemId);
    const linkId = Number(req.params.linkId);

    if (
      !Number.isInteger(projectId) || projectId <= 0 ||
      !Number.isInteger(groupId) || groupId <= 0 ||
      !Number.isInteger(itemId) || itemId <= 0 ||
      !Number.isInteger(linkId) || linkId <= 0
    ) {
      return res.status(400).json({
        mensagem: "IDs inválidos"
      });
    }

    const fields = Object.keys(req.body);

    const allowedFields = {
      name: "name",
      url: "url",
      price: "price",
      notes: "notes",
      is_preferred: "is_preferred"
    };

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

    for (const field of fields) {
      const value = req.body[field];

      if (field === "name") {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            mensagem: "O nome deve ser um texto não vazio"
          });
        }
      }

      if (field === "url") {
        if (typeof value !== "string" || !isValidUrl(value)) {
          return res.status(400).json({
            mensagem: "Informe uma URL HTTP ou HTTPS válida"
          });
        }
      }

      if (field === "price") {
        if (
          value !== null &&
          (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0
          )
        ) {
          return res.status(400).json({
            mensagem: "O preço deve ser maior ou igual a zero, ou null"
          });
        }
      }

      if (field === "notes") {
        if (value !== null && typeof value !== "string") {
          return res.status(400).json({
            mensagem: "As observações devem ser um texto ou null"
          });
        }
      }

      if (
        field === "is_preferred" &&
        typeof value !== "boolean"
      ) {
        return res.status(400).json({
          mensagem: "is_preferred deve ser true ou false"
        });
      }
    }

    const role = await getProjectRole(projectId, req.user.id);

    if (!role) {
      return res.status(403).json({
        mensagem: "Você não tem acesso a este planejamento"
      });
    }

    if (!["owner", "editor"].includes(role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para editar opções"
      });
    }

    const exists = await itemExists(itemId, groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste planejamento"
      });
    }

    await client.query("BEGIN");

    if (req.body.is_preferred === true) {
      await client.query(
        `UPDATE item_links
         SET is_preferred = FALSE
         WHERE item_id = $1
           AND id <> $2`,
        [itemId, linkId]
      );
    }

    const values = [];
    const setClauses = [];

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

    values.push(linkId);
    values.push(itemId);

    const result = await client.query(
      `UPDATE item_links
       SET ${setClauses.join(", ")}

       WHERE id = $${values.length - 1}
         AND item_id = $${values.length}

       RETURNING *`,
      values
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Opção não encontrada neste item"
      });
    }

    await client.query("COMMIT");

    return res.json({
      mensagem: "Opção atualizada com sucesso",
      link: result.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erro ao atualizar opção:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Já existe uma opção preferida para este item"
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar opção"
    });

  } finally {
    client.release();
  }
});


// DELETE - Excluir opção de compra
router.delete("/:linkId", async (req, res) => {
  const client = await pool.connect();

  try {
    const projectId = Number(req.params.projectId);
    const groupId = Number(req.params.groupId);
    const itemId = Number(req.params.itemId);
    const linkId = Number(req.params.linkId);

    if (
      !Number.isInteger(projectId) || projectId <= 0 ||
      !Number.isInteger(groupId) || groupId <= 0 ||
      !Number.isInteger(itemId) || itemId <= 0 ||
      !Number.isInteger(linkId) || linkId <= 0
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
        mensagem: "Você não tem permissão para excluir opções"
      });
    }

    const exists = await itemExists(itemId, groupId, projectId);

    if (!exists) {
      return res.status(404).json({
        mensagem: "Item não encontrado neste planejamento"
      });
    }

    await client.query("BEGIN");

    // Bloqueia as opções deste item durante a operação
    await client.query(
      `SELECT id
       FROM item_links
       WHERE item_id = $1
       FOR UPDATE`,
      [itemId]
    );

    // Verifica se a opção que será excluída é a preferida
    const linkResult = await client.query(
      `SELECT id, name, is_preferred
       FROM item_links
       WHERE id = $1
         AND item_id = $2`,
      [linkId, itemId]
    );

    if (linkResult.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Opção não encontrada neste item"
      });
    }

    const deletedLink = linkResult.rows[0];

    // Exclui a opção
    await client.query(
      `DELETE FROM item_links
       WHERE id = $1
         AND item_id = $2`,
      [linkId, itemId]
    );

    let promotedLink = null;

    // Se a opção excluída era preferida, escolhe outra
    if (deletedLink.is_preferred) {
      const nextPreferred = await client.query(
        `SELECT id, name, price
         FROM item_links
         WHERE item_id = $1
         ORDER BY
           price ASC NULLS LAST,
           created_at ASC,
           id ASC
         LIMIT 1`,
        [itemId]
      );

      if (nextPreferred.rowCount > 0) {
        const newPreferred = nextPreferred.rows[0];

        await client.query(
          `UPDATE item_links
           SET is_preferred = TRUE
           WHERE id = $1`,
          [newPreferred.id]
        );

        promotedLink = newPreferred;
      }
    }

    await client.query("COMMIT");

    return res.json({
      mensagem: "Opção excluída com sucesso",
      item_excluido: deletedLink,
      nova_opcao_preferida: promotedLink
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erro ao excluir opção:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao excluir opção"
    });

  } finally {
    client.release();
  }
});

export default router;
