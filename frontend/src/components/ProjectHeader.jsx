
import { House, ChevronDown } from "lucide-react";

function ProjectHeader({
  project,
  projects,
  selectedProjectId,
  onProjectChange
}) {
  return (
    <section className="project-heading">
      <div className="project-icon">
        <House size={22} />
      </div>

      <div className="project-title">
        <div className="project-name-line">
          <h2>{project.name}</h2>

          <span className="status-pill">
            <span className="status-dot" />
            Em andamento
          </span>
        </div>

        <p>{project.description}</p>
      </div>

      <div className="project-selector-wrapper">
        <select
          className="project-selector"
          value={selectedProjectId}
          onChange={(event) => onProjectChange(event.target.value)}
        >
          {projects.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {item.name}
            </option>
          ))}
        </select>

        <ChevronDown size={16} />
      </div>
    </section>
  );
}

export default ProjectHeader;
