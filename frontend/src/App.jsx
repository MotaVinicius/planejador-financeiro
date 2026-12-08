
import {
  Plus,
  Wallet,
  TrendingUp,
  ReceiptText,
  ArrowUpRight,
  FolderPlus
} from "lucide-react";

import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProjectHeader from "./components/ProjectHeader";
import MetricCard from "./components/MetricCard";
import BudgetPanel from "./components/BudgetPanel";
import GroupsPanel from "./components/GroupsPanel";
import Login from "./components/Login";
import EditItemModal from "./components/EditItemModal";
import NewProjectModal from "./components/NewProjectModal";
import NewGroupModal from "./components/NewGroupModal";
import NewItemModal from "./components/NewItemModal";
import DeleteItemModal from "./components/DeleteItemModal";
import EditGroupModal from "./components/EditGroupModal";
import DeleteGroupModal from "./components/DeleteGroupModal";
import ItemLinksModal from "./components/ItemLinksModal";
import EditProjectModal from "./components/EditProjectModal";
import DeleteProjectModal from "./components/DeleteProjectModal";
import MembersModal from "./components/MembersModal";
import ResetPassword from "./components/ResetPassword";
import Settings from "./components/Settings";
import Home from "./components/Home";
import Profile from "./components/Profile";
import PurchaseItemModal from "./components/PurchaseItemModal";
import { apiRequest } from "./services/api";
import "./App.css";

function App() {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showNewItemModal, setShowNewItemModal] = useState(false);
  const [showEditProjectModal, setShowEditProjectModal] = useState(false);
  const [selectedProjectToEdit, setSelectedProjectToEdit] = useState(null);

  const [selectedGroup, setSelectedGroup] = useState(null);

  // Controle da expansão e dos itens dos grupos
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const [itemsByGroup, setItemsByGroup] = useState({});
  const [itemsLoading, setItemsLoading] = useState({});
  const [itemsErrors, setItemsErrors] = useState({});

  const [showEditItemModal, setShowEditItemModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [deletingItemId, setDeletingItemId] = useState(null);

  const [itemToDelete, setItemToDelete] = useState(null);

  const [showEditGroupModal, setShowEditGroupModal] = useState(false);
  const [selectedGroupToEdit, setSelectedGroupToEdit] = useState(null);

  const [showPurchaseItemModal, setShowPurchaseItemModal] = useState(false);
  const [itemToPurchase, setItemToPurchase] = useState(null);
  const [groupToPurchase, setGroupToPurchase] = useState(null);

  const [groupToDelete, setGroupToDelete] = useState(null);
  const [deletingGroupId, setDeletingGroupId] = useState(null);

  const [showItemLinksModal, setShowItemLinksModal] = useState(false);
  const [selectedItemForLinks, setSelectedItemForLinks] = useState(null);
  const [selectedGroupForLinks, setSelectedGroupForLinks] = useState(null);

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deletingProject, setDeletingProject] = useState(false);

  const [showMembersModal, setShowMembersModal] = useState(false);

  const [activePage, setActivePage] = useState("home");
  const [showFirstProjectSuggestion, setShowFirstProjectSuggestion] = useState(true);

  const [user, setUser] = useState(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);


  useEffect(() => {
    let refreshTimer;

    async function refreshProfileImage() {
      try {
        const imageData = await apiRequest(
          "/api/users/me/profile-image"
        );

        setUser((currentUser) => {
          if (!currentUser) return currentUser;

          return {
            ...currentUser,
            profileImageUrl: imageData.imageUrl
          };
        });

        // Renova um minuto antes da expiração.
        const expiresIn = imageData.expiresIn || 900;
        const refreshIn = Math.max(expiresIn - 60, 60) * 1000;

        refreshTimer = setTimeout(
          refreshProfileImage,
          refreshIn
        );
      } catch (error) {
        // 404 significa que o usuário ainda não possui foto.
        if (error.message.includes("404")) {
          setUser((currentUser) => {
            if (!currentUser) return currentUser;

            return {
              ...currentUser,
              profileImageUrl: null
            };
          });

          return;
        }

        console.error(
          "Erro ao renovar URL da foto:",
          error.message
        );

        // Tenta novamente após um minuto em caso de falha.
        refreshTimer = setTimeout(
          refreshProfileImage,
          60 * 1000
        );
      }
    }

    async function loadUser() {
      try {
        const data = await apiRequest("/api/users/me");

        setUser({
          ...data.usuario,
          profileImageUrl: null
        });

        await refreshProfileImage();
      } catch (error) {
        console.error("Erro ao carregar usuário:", error.message);

        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      }
    }

    if (token) {
      loadUser();
    } else {
      setUser(null);
    }

    return () => {
      if (refreshTimer) {
        clearTimeout(refreshTimer);
      }
    };
  }, [token]);



  function handleLogin(accessToken) {
    localStorage.setItem("token", accessToken);
    setToken(accessToken);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setSummary(null);
    setProjects([]);
    setSelectedProjectId("");
    setActivePage("home");
  }

  // Busca os itens de um grupo específico
  async function loadGroupItems(groupId, force = false) {
    if (!force && itemsByGroup[groupId]) {
      return;
    }

    setItemsLoading((previous) => ({
      ...previous,
      [groupId]: true
    }));

    setItemsErrors((previous) => ({
      ...previous,
      [groupId]: ""
    }));

    try {
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/expense-groups/${groupId}/items`
      );

      setItemsByGroup((previous) => ({
        ...previous,
        [groupId]: data
      }));
    } catch (error) {
      setItemsErrors((previous) => ({
        ...previous,
        [groupId]: error.message
      }));
    } finally {
      setItemsLoading((previous) => ({
        ...previous,
        [groupId]: false
      }));
    }
  }

  function handleSelectProject(project) {
    setSelectedProjectId(String(project.id));
    setActivePage("dashboard");
  }

  function handleManageLinks(item, group) {
    setSelectedItemForLinks(item);
    setSelectedGroupForLinks(group);
    setShowItemLinksModal(true);
  }

  // Expande ou recolhe um grupo
  async function handleToggleGroup(groupId) {
    if (expandedGroupId === groupId) {
      setExpandedGroupId(null);
      return;
    }

    setExpandedGroupId(groupId);
    await loadGroupItems(groupId);
  }

  // Limpa os itens carregados ao trocar de planejamento
  useEffect(() => {
    setExpandedGroupId(null);
    setItemsByGroup({});
    setItemsLoading({});
    setItemsErrors({});
  }, [selectedProjectId]);

  async function handleGroupCreated() {
    try {
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);
      setShowNewGroupModal(false);
    } catch (error) {
      setSummaryError(error.message);
    }
  }

  function handleAddItem(group) {
    setSelectedGroup(group);
    setShowNewItemModal(true);
  }

  function handleEditItem(item, group) {
    setSelectedItem(item);
    setSelectedGroup(group);
    setShowEditItemModal(true);
  }

  async function handleTogglePurchased(item, group) {
    // Se já estiver comprado, desmarca e volta para pendente.
    if (item.status === "completed") {
      try {
        await apiRequest(
          `/api/projects/${selectedProjectId}/expense-groups/${group.id}/items/${item.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status: "pending"
            })
          }
        );

        const data = await apiRequest(
          `/api/projects/${selectedProjectId}/summary`
        );

        setSummary(data);
        await loadGroupItems(group.id, true);

      } catch (error) {
        alert(error.message);
      }

      return;
    }

    // Se ainda não estiver comprado, abre o modal.
    setItemToPurchase(item);
    setGroupToPurchase(group);
    setShowPurchaseItemModal(true);
  }

  async function handleItemCreated() {
    try {
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      if (selectedGroup) {
        await loadGroupItems(selectedGroup.id, true);
        setExpandedGroupId(selectedGroup.id);
      }

      setShowNewItemModal(false);
      setSelectedGroup(null);
    } catch (error) {
      setSummaryError(error.message);
    }
  }

  async function handleItemUpdated() {
    try {
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      if (selectedGroup) {
        await loadGroupItems(selectedGroup.id, true);
        setExpandedGroupId(selectedGroup.id);
      }

      setShowEditItemModal(false);
      setSelectedItem(null);
      setSelectedGroup(null);

    } catch (error) {
      setSummaryError(error.message);
    }
  }

  function handleEditGroup(group) {
    setSelectedGroupToEdit(group);
    setShowEditGroupModal(true);
  }

  async function handleGroupUpdated() {
    try {
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      setShowEditGroupModal(false);
      setSelectedGroupToEdit(null);

    } catch (error) {
      setSummaryError(error.message);
    }
  }

  async function handleProjectUpdated() {
    try {
      // Atualiza a lista de planejamentos
      const updatedProjects = await apiRequest("/api/projects");
      setProjects(updatedProjects);

      // Atualiza o resumo do planejamento atual
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      // Fecha o modal
      setShowEditProjectModal(false);
      setSelectedProjectToEdit(null);

    } catch (error) {
      setSummaryError(error.message);
    }
  }

  async function handleDeleteProject() {
    if (!projectToDelete) return;

    setDeletingProject(true);

    try {
      await apiRequest(
        `/api/projects/${projectToDelete.id}`,
        {
          method: "DELETE"
        }
      );

      // Busca novamente os planejamentos disponíveis
      const updatedProjects = await apiRequest("/api/projects");

      setProjects(updatedProjects);

      // Fecha o modal
      setProjectToDelete(null);

      // Seleciona outro planejamento, se existir
      if (updatedProjects.length > 0) {
        setSelectedProjectId(String(updatedProjects[0].id));
      } else {
        setSelectedProjectId("");
        setSummary(null);
        setSummaryError("Você não possui mais planejamentos.");
        setLoading(false);
      }

    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingProject(false);
    }
  }

  async function handleDeleteItem(item, group) {
    setDeletingItemId(item.id);

    try {
      await apiRequest(
        `/api/projects/${selectedProjectId}/expense-groups/${group.id}/items/${item.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      await loadGroupItems(group.id, true);

      setItemToDelete(null);

    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingItemId(null);
    }
  }

  function handleRequestDeleteGroup(group) {
    setGroupToDelete(group);
  }

  async function handleDeleteGroup() {
    if (!groupToDelete) return;

    const group = groupToDelete;

    setDeletingGroupId(group.id);

    try {
      await apiRequest(
        `/api/projects/${selectedProjectId}/expense-groups/${group.id}`,
        {
          method: "DELETE"
        }
      );

      // Atualiza o resumo financeiro
      const data = await apiRequest(
        `/api/projects/${selectedProjectId}/summary`
      );

      setSummary(data);

      // Remove os itens desse grupo do cache local
      setItemsByGroup((current) => {
        const updated = { ...current };
        delete updated[group.id];
        return updated;
      });

      // Fecha o grupo caso estivesse expandido
      setExpandedGroupId((current) =>
        current === group.id ? null : current
      );

      setGroupToDelete(null);

    } catch (error) {
      alert(error.message);
    } finally {
      setDeletingGroupId(null);
    }
  }

  function handleRequestDelete(item, group) {
    setItemToDelete({ item, group });
  }

  // Carrega o resumo do planejamento selecionado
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

  // Carrega os planejamentos do usuário
  useEffect(() => {
    async function carregarProjetos() {
      try {
        const data = await apiRequest("/api/projects");

        setProjects(data);

        setSelectedProjectId("");
        setSummary(null);
        setSummaryError("");
        setLoading(false);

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
      id: summary.id,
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

  const isResetPasswordPage =
    window.location.pathname === "/reset-password";

  if (isResetPasswordPage) {
    return <ResetPassword />;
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

  if (["home", "my-projects", "shared-projects"].includes(activePage)) {
    return (
      <div className="app-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
        />

        <main className="main-content">
          <Topbar
            user={user}
            onProfile={() => setActivePage("profile")}
            onLogout={handleLogout}
          />

          <Home
            projects={projects}
            onSelectProject={handleSelectProject}
            onNewProject={() => setShowNewProjectModal(true)}
            activePage={activePage}
          />
        </main>

        {projects.length === 0 && showFirstProjectSuggestion && (
          <div className="first-project-overlay">
            <div className="first-project-modal">
              <button
                className="first-project-close"
                onClick={() => setShowFirstProjectSuggestion(false)}
                aria-label="Fechar sugestão"
              >
                ×
              </button>

              <div className="empty-project-icon">
                <FolderPlus size={36} />
              </div>

              <span className="eyebrow">SEU ESPAÇO FINANCEIRO</span>

              <h2>Comece seu primeiro planejamento</h2>

              <p>
                Você ainda não participa de nenhum planejamento.
                Que tal criar o primeiro e começar a organizar
                seus gastos, metas e objetivos?
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  setShowFirstProjectSuggestion(false);
                  setShowNewProjectModal(true);
                }}
              >
                <Plus size={18} />
                Criar meu primeiro planejamento
              </button>

              <button
                className="first-project-dismiss"
                onClick={() => setShowFirstProjectSuggestion(false)}
              >
                Agora não
              </button>
            </div>
          </div>
        )}

        {showNewProjectModal && (
          <NewProjectModal
            onClose={() => setShowNewProjectModal(false)}
            onCreated={handleProjectCreated}
          />
        )}
      </div>
    );
  }

  if (activePage === "profile") {
    return (
      <div className="app-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
        />

        <main className="main-content">
          <Topbar
            user={user}
            onProfile={() => setActivePage("profile")}
            onLogout={handleLogout}
          />

          <Profile
            user={user}
            onUpdated={setUser}
          />
        </main>
      </div>
    );
  }

  if (activePage === "settings") {
    return (
      <div className="app-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
        />

        <main className="main-content">
          <Topbar
            user={user}
            onProfile={() => setActivePage("profile")}
            onLogout={handleLogout}
          />

          <Settings
            user={user}
            theme={theme}
            onThemeChange={setTheme}
          />
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="empty-project-page">
        <div className="empty-project-card">

          <div className="empty-project-icon">
            <FolderPlus size={36} />
          </div>

          <span className="eyebrow">
            SEU ESPAÇO FINANCEIRO
          </span>

          <h1>Vamos começar?</h1>

          <p>
            Você ainda não possui planejamentos.
            Crie seu primeiro projeto e comece a organizar
            seus gastos, metas e objetivos.
          </p>

          <button
            className="primary-button"
            onClick={() => setShowNewProjectModal(true)}
          >
            <Plus size={18} />
            Criar meu primeiro planejamento
          </button>

        </div>

        {showNewProjectModal && (
          <NewProjectModal
            onClose={() => setShowNewProjectModal(false)}
            onCreated={handleProjectCreated}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        user={user}
      />

      <main className="main-content">
        <Topbar
          user={user}
          onProfile={() => setActivePage("profile")}
          onLogout={handleLogout}
        />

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
            onEditProject={(project) => {
              setSelectedProjectToEdit(project);
              setShowEditProjectModal(true);
            }}
            onDeleteProject={(project) => {
              setProjectToDelete(project);
            }}
            onManageMembers={() => setShowMembersModal(true)}
          />

          <section className="metrics-grid">
            <MetricCard
              title="Orçamento total"
              value={formatCurrency(project.budget)}
              description="Valor planejado para o projeto"
              icon={<Wallet size={19} />}
              iconVariant="dark"
              highlight
              highlightVariant="blue"
            />

            <MetricCard
              title="Gastos estimados"
              value={formatCurrency(project.estimated)}
              description="Soma dos valores previstos"
              icon={<TrendingUp size={19} />}
              iconVariant="red"
              highlight
              highlightVariant="red"
            />

            <MetricCard
              title="Saldo estimado"
              value={formatCurrency(balance)}
              description="Disponível após os gastos previstos"
              icon={<ArrowUpRight size={19} />}
              iconVariant={balance >= 0 ? "green" : "red"}
              highlight
              highlightVariant={balance >= 0 ? "positive" : "negative"}
            />

            <MetricCard
              title="Gastos realizados"
              value={formatCurrency(project.actual)}
              description="Valores já desembolsados"
              icon={<ReceiptText size={19} />}
              iconVariant="green"
            />

            <MetricCard
              title="Falta gastar"
              value={formatCurrency(project.estimated - project.actual)}
              description="Estimado menos realizado"
              icon={<TrendingUp size={19} />}
              iconVariant="gold"
            />
          </section>

          <section className="content-grid">
            <BudgetPanel
              budget={project.budget}
              estimated={project.estimated}
              actual={project.actual}
              balance={balance}
              purchasedItems={summary?.purchased_items || []}
              formatCurrency={formatCurrency}
            />

            <GroupsPanel
              groups={project.groups}
              formatCurrency={formatCurrency}
              onAddGroup={() => setShowNewGroupModal(true)}
              onAddItem={handleAddItem}
              expandedGroupId={expandedGroupId}
              onToggleGroup={handleToggleGroup}
              itemsByGroup={itemsByGroup}
              itemsLoading={itemsLoading}
              itemsErrors={itemsErrors}
              onEditItem={handleEditItem}
              onDeleteItem={handleRequestDelete}
              deletingItemId={deletingItemId}
              onEditGroup={handleEditGroup}
              onDeleteGroup={handleRequestDeleteGroup}
              onManageLinks={handleManageLinks}
              onTogglePurchased={handleTogglePurchased}
            />
          </section>

          <footer className="dashboard-footer">
            <span>Meus Planejamentos</span>
            <span>Organização financeira, de forma simples.</span>
          </footer>
        </div>
      </main >

      {showNewProjectModal && (
        <NewProjectModal
          onClose={() => setShowNewProjectModal(false)}
          onCreated={handleProjectCreated}
        />
      )
      }

      {
        showNewGroupModal && (
          <NewGroupModal
            projectId={project.id}
            onClose={() => setShowNewGroupModal(false)}
            onCreated={handleGroupCreated}
          />
        )
      }

      {
        showNewItemModal && selectedGroup && (
          <NewItemModal
            projectId={project.id}
            groupId={selectedGroup.id}
            onClose={() => {
              setShowNewItemModal(false);
              setSelectedGroup(null);
            }}
            onCreated={handleItemCreated}
          />
        )
      }

      {
        showEditItemModal && selectedItem && selectedGroup && (
          <EditItemModal
            projectId={project.id}
            groupId={selectedGroup.id}
            item={selectedItem}
            onClose={() => {
              setShowEditItemModal(false);
              setSelectedItem(null);
              setSelectedGroup(null);
            }}
            onUpdated={handleItemUpdated}
          />
        )
      }

      {
        itemToDelete && (
          <DeleteItemModal
            item={itemToDelete.item}
            onClose={() => setItemToDelete(null)}
            onConfirm={() =>
              handleDeleteItem(
                itemToDelete.item,
                itemToDelete.group
              )
            }
          />
        )
      }

      {
        showEditGroupModal && selectedGroupToEdit && (
          <EditGroupModal
            projectId={selectedProjectId}
            group={selectedGroupToEdit}
            onClose={() => {
              setShowEditGroupModal(false);
              setSelectedGroupToEdit(null);
            }}
            onUpdated={handleGroupUpdated}
          />
        )
      }

      {
        groupToDelete && (
          <DeleteGroupModal
            group={groupToDelete}
            onClose={() => setGroupToDelete(null)}
            onConfirm={handleDeleteGroup}
            loading={deletingGroupId === groupToDelete.id}
          />
        )
      }

      {
        showItemLinksModal &&
        selectedItemForLinks &&
        selectedGroupForLinks && (
          <ItemLinksModal
            projectId={selectedProjectId}
            groupId={selectedGroupForLinks.id}
            item={selectedItemForLinks}
            onClose={() => {
              setShowItemLinksModal(false);
              setSelectedItemForLinks(null);
              setSelectedGroupForLinks(null);
            }}
          />
        )
      }

      {
        showPurchaseItemModal && itemToPurchase && groupToPurchase && (
          <PurchaseItemModal
            projectId={selectedProjectId}
            groupId={groupToPurchase.id}
            item={itemToPurchase}
            onClose={() => {
              setShowPurchaseItemModal(false);
              setItemToPurchase(null);
              setGroupToPurchase(null);
            }}
            onPurchased={async () => {
              const data = await apiRequest(
                `/api/projects/${selectedProjectId}/summary`
              );

              setSummary(data);

              await loadGroupItems(groupToPurchase.id, true);

              setShowPurchaseItemModal(false);
              setItemToPurchase(null);
              setGroupToPurchase(null);
            }}
          />
        )
      }

      {
        showEditProjectModal && selectedProjectToEdit && (
          <EditProjectModal
            project={selectedProjectToEdit}
            onClose={() => {
              setShowEditProjectModal(false);
              setSelectedProjectToEdit(null);
            }}
            onUpdated={handleProjectUpdated}
          />
        )
      }

      {
        projectToDelete && (
          <DeleteProjectModal
            project={projectToDelete}
            onClose={() => setProjectToDelete(null)}
            onConfirm={handleDeleteProject}
            loading={deletingProject}
          />
        )
      }

      {showMembersModal && (
        <MembersModal
          projectId={selectedProjectId}
          userRole={summary?.user_role}
          onClose={() => setShowMembersModal(false)}
        />
      )}
    </div >
  );
}

export default App;
