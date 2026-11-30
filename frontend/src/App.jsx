import {
  Plus,
  Wallet,
  TrendingUp,
  ReceiptText,
  ArrowUpRight
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProjectHeader from "./components/ProjectHeader";
import MetricCard from "./components/MetricCard";
import BudgetPanel from "./components/BudgetPanel";
import GroupsPanel from "./components/GroupsPanel";
import NewProjectModal from "./components/NewProjectModal";
import { apiRequest } from "./services/api";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import "./App.css";

function App() {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  function handleLogin(accessToken) {
    localStorage.setItem("token", accessToken);
    setToken(accessToken);
  }

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);


  useEffect(() => {
    async function carregarResumo() {
      try {
        setLoading(true);
        setSummaryError("");
        setSummary(null);

        const data = await apiRequest(
          `/api/projects/${selectedProjectId}/summary`
        );

        setSummary(data);
      } catch (error) {
        setSummaryError(error.message);
      } finally {
        setLoading(false);
      }
    }

    if (token && selectedProjectId) {
      carregarResumo();
    }
  }, [token, selectedProjectId]);


  useEffect(() => {
    async function carregarProjetos() {
      try {
        const data = await apiRequest("/api/projects");

        setProjects(data);

        if (data.length > 0) {
          setSelectedProjectId(String(data[0].id));
        } else {
          setSummaryError("Nenhum planejamento encontrado para sua conta.");
          setLoading(false);
        }
      } catch (error) {
        setSummaryError(error.message);
        setLoading(false);
      }
    }

    if (token) {
      carregarProjetos();
    }
  }, [token]);


  const project = summary
    ? {
      name: summary.name,
      type: summary.type === "imovel" ? "Imóvel" : summary.type,
      description: summary.description,
      budget: Number(summary.budget),
      estimated: Number(summary.total_estimated),
      actual: Number(summary.total_actual),
      groups: summary.groups.map((group) => ({
        id: group.id,
        name: group.name,
        items: Number(group.total_items),
        estimated: Number(group.total_estimated),
        actual: Number(group.total_actual)
      }))
    }
    : null;

  const balance = project
    ? Number(summary.estimated_budget_balance)
    : 0;

  // Formatação de valores monetários.
  const formatCurrency = (value) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value);

  async function handleProjectCreated(createdProject) {
    try {
      const updatedProjects = await apiRequest("/api/projects");

      setProjects(updatedProjects);

      const newProjectId =
        createdProject?.id ??
        createdProject?.project?.id ??
        createdProject?.projeto?.id;

      const newProjectName =
        createdProject?.name ??
        createdProject?.project?.name ??
        createdProject?.projeto?.name;

      const projectToSelect =
        updatedProjects.find(
          (project) => String(project.id) === String(newProjectId)
        ) ??
        updatedProjects.find(
          (project) => project.name === newProjectName
        );

      if (projectToSelect) {
        setSelectedProjectId(String(projectToSelect.id));
      }

      setShowNewProjectModal(false);
    } catch (error) {
      console.error("Erro ao atualizar planejamentos:", error.message);
    }
  }

  async function testarAPI() {
    try {
      const resposta = await apiRequest("/");
      console.log("Resposta do backend:", resposta);
    } catch (error) {
      console.error("Erro na API:", error.message);
    }
  }

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="login-page">
        <p>Carregando seu planejamento...</p>
      </div>
    );
  }

  if (summaryError) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h2>Não foi possível carregar o planejamento</h2>
          <p className="login-error">{summaryError}</p>

          <button
            className="login-button"
            onClick={() => {
              localStorage.removeItem("token");
              setToken(null);
            }}
          >
            Voltar ao login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Topbar />

        <div className="dashboard">
          <section className="welcome-section">
            <div>
              <span className="eyebrow">SEU ESPAÇO FINANCEIRO</span>

              <h1>Visão geral</h1>

              <p>
                Acompanhe seus projetos e mantenha seus objetivos em dia.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowNewProjectModal(true)}
            >
              <Plus size={18} />
              Novo planejamento
            </button>
          </section>

          <ProjectHeader
            project={project}
            projects={projects}
            selectedProjectId={selectedProjectId}
            onProjectChange={setSelectedProjectId}
          />

          <section className="metrics-grid">
            <MetricCard
              title="Orçamento total"
              value={formatCurrency(project.budget)}
              description="Valor planejado para o projeto"
              icon={<Wallet size={19} />}
              iconVariant="neutral"
            />

            <MetricCard
              title="Gastos estimados"
              value={formatCurrency(project.estimated)}
              description="Soma dos valores previstos"
              icon={<TrendingUp size={19} />}
              iconVariant="gold"
            />

            <MetricCard
              title="Gastos realizados"
              value={formatCurrency(project.actual)}
              description="Valores já desembolsados"
              icon={<ReceiptText size={19} />}
              iconVariant="green"
            />

            <MetricCard
              title="Saldo estimado"
              value={formatCurrency(balance)}
              description="Disponível após os gastos previstos"
              icon={<ArrowUpRight size={19} />}
              iconVariant="dark"
              highlight
            />
          </section>

          <section className="content-grid">
            <BudgetPanel
              budget={project.budget}
              estimated={project.estimated}
              balance={balance}
              formatCurrency={formatCurrency}
            />

            <GroupsPanel
              groups={project.groups}
              formatCurrency={formatCurrency}
            />
          </section>

          <footer className="dashboard-footer">
            <span>Meus Planejamentos</span>
            <span>Organização financeira, de forma simples.</span>
          </footer>
        </div>
      </main>
      {showNewProjectModal && (
        <NewProjectModal
          onClose={() => setShowNewProjectModal(false)}
          onCreated={handleProjectCreated}
        />
      )}
    </div>
  );
}

export default App;