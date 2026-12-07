import {
  House,
  Pencil,
  Trash2,
  Users
} from "lucide-react";

function ProjectHeader({
  project,
  onEditProject,
  onDeleteProject,
  onManageMembers
}) {
  return (
    <section className="project-heading">
      <div className="project-icon">
        <House size={22} />
      </div>

      <div className="project-title">
        <div className="project-name-line">
          <div className="project-title-actions">
            <h2>{project.name}</h2>

            <button
              className="icon-button project-edit-button"
              type="button"
              onClick={() => onEditProject(project)}
              title="Editar projeto"
              aria-label="Editar projeto"
            >
              <Pencil size={16} />
            </button>
          </div>

          <span className="status-pill">
            <span className="status-dot" />
            Em andamento
          </span>
        </div>

        <p>{project.description}</p>
      </div>

      <button
        className="icon-button project-share-button"
        type="button"
        onClick={onManageMembers}
        title="Compartilhar planejamento"
        aria-label="Compartilhar planejamento"
      >
        <Users size={17} />
      </button>

      <button
        className="icon-button project-delete-button"
        type="button"
        onClick={() => onDeleteProject(project)}
        title="Excluir planejamento"
        aria-label="Excluir planejamento"
      >
        <Trash2 size={17} />
      </button>
    </section>
  );
}

export default ProjectHeader;