
import { FolderKanban, Plus, Users, ArrowUpRight } from "lucide-react";

function Home({ projects, onSelectProject, onNewProject, activePage }) {
    const myProjects = projects.filter(
        (project) => project.user_role === "owner"
    );

    const sharedProjects = projects.filter(
        (project) => ["editor", "viewer"].includes(project.user_role)
    );

    const showMyProjects =
        activePage === "home" || activePage === "my-projects";

    const showSharedProjects =
        activePage === "home" || activePage === "shared-projects";

    function renderProjectCard(project) {
        const roleLabels = {
            owner: "Proprietário",
            editor: "Editor",
            viewer: "Visualizador"
        };

        const typeLabels = {
            imovel: "Imóvel",
            viagem: "Viagem",
            carro: "Carro"
        };

        return (
            <button
                className="home-project-card"
                key={project.id}
                onClick={() => onSelectProject(project)}
            >
                <div className="home-project-card-top">
                    <div className="home-project-icon">
                        <FolderKanban size={21} />
                    </div>

                    <span className={`home-project-role ${project.user_role}`}>
                        {roleLabels[project.user_role] || project.user_role}
                    </span>
                </div>

                <div className="home-project-info">
                    <h3>{project.name}</h3>
                    <p>{project.description || "Sem descrição"}</p>
                </div>

                <div className="home-project-card-bottom">
                    <span>
                        {typeLabels[project.type] || project.type}
                    </span>

                    <ArrowUpRight size={18} />
                </div>
            </button>
        );
    }

    return (
        <div className="home-page">
            <section className="home-welcome">
                <div>
                    <span className="eyebrow">SEU ESPAÇO FINANCEIRO</span>
                    <h1>Seus planejamentos</h1>
                    <p>
                        Organize seus projetos, acompanhe seus gastos
                        e mantenha seus objetivos em dia.
                    </p>
                </div>

                <button className="primary-button" onClick={onNewProject}>
                    <Plus size={18} />
                    Novo planejamento
                </button>
            </section>

            {showMyProjects && (
                <section className="home-project-section">
                    <div className="home-section-heading">
                        <div>
                            <h2>Meus planejamentos</h2>
                            <p>Projetos que você administra.</p>
                        </div>

                        <span>{myProjects.length}</span>
                    </div>

                    {myProjects.length > 0 ? (
                        <div className="home-project-grid">
                            {myProjects.map(renderProjectCard)}
                        </div>
                    ) : (
                        <p className="home-empty-message">
                            Você ainda não possui planejamentos próprios.
                        </p>
                    )}
                </section>
            )}

            {showSharedProjects && (
                <section className="home-project-section">
                    <div className="home-section-heading">
                        <div>
                            <h2>
                                <Users size={19} />
                                Compartilhados comigo
                            </h2>
                            <p>Projetos que outras pessoas compartilharam com você.</p>
                        </div>

                        <span>{sharedProjects.length}</span>
                    </div>

                    {sharedProjects.length > 0 ? (
                        <div className="home-project-grid">
                            {sharedProjects.map(renderProjectCard)}
                        </div>
                    ) : (
                        <p className="home-empty-message">
                            Nenhum planejamento foi compartilhado com você ainda.
                        </p>
                    )}
                </section>
            )}
        </div>
    );
}

export default Home;
