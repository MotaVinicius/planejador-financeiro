import express from "express";
import cors from "cors";

import projectsRouter from "./routes/projects.routes.js";
import usersRouter from "./routes/users.routes.js";
import authRouter from "./routes/auth.routes.js";
import membersRouter from "./routes/members.routes.js";
import expenseGroupsRouter from "./routes/expense-groups.routes.js";
import expenseItemsRouter from "./routes/expense-items.routes.js";
import itemLinksRouter from "./routes/item-links.routes.js";
import projectSummaryRouter from "./routes/project-summary.routes.js";

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
})); // Habilita CORS para todas as rotas
app.use(express.json());
app.get("/", (req, res) => {
  res.json({
    mensagem: "Bem-vindo ao Meus Planejamentos!",
    status: "online"
  });
});

app.use("/api/projects", projectsRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/projects/:projectId/members", membersRouter);
app.use("/api/projects/:projectId/expense-groups", expenseGroupsRouter);
app.use("/api/projects/:projectId/expense-groups/:groupId/items", expenseItemsRouter);
app.use("/api/projects/:projectId/expense-groups/:groupId/items/:itemId/links", itemLinksRouter);
app.use("/api/projects/:projectId/summary", projectSummaryRouter);

export default app;