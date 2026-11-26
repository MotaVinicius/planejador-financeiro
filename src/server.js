/*import app from "./app.js";

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});*/

import app from "./app.js";
import pool from "./config/database.js";

const PORT = 3000;

async function startServer() {
  try {
    // Testa a conexão com o PostgreSQL
    const result = await pool.query("SELECT NOW()");

    console.log("Conexão com PostgreSQL estabelecida!");
    console.log("Horário do banco:", result.rows[0].now);

    // Inicia o servidor Express
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Erro ao conectar com PostgreSQL:", error.message);
  }
}

startServer();