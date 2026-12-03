
import { useEffect, useState } from "react";
import { X, Users, UserPlus, Trash2, Pencil } from "lucide-react";
import { apiRequest } from "../services/api";

function MembersModal({ projectId, onClose, userRole }) {
    const [members, setMembers] = useState([]);
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("viewer");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingMemberId, setEditingMemberId] = useState(null);

    async function loadMembers() {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/api/projects/${projectId}/members`
            );

            setMembers(data.membros || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMembers();
    }, [projectId]);

    async function handleAddMember(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await apiRequest(`/api/projects/${projectId}/members`, {
                method: "POST",
                body: JSON.stringify({ email, role })
            });

            setEmail("");
            setRole("viewer");
            setSuccess("Participante adicionado com sucesso!");

            await loadMembers();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }


    async function handleChangeRole(member, newRole) {
        try {
            setError("");
            setSuccess("");

            await apiRequest(
                `/api/projects/${projectId}/members/${member.id}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ role: newRole })
                }
            );

            setSuccess("Permissão alterada com sucesso!");
            setEditingMemberId(null);
            await loadMembers();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleRemoveMember(member) {
        const confirmed = window.confirm(
            `Deseja realmente remover ${member.name} deste planejamento?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await apiRequest(
                `/api/projects/${projectId}/members/${member.id}`,
                {
                    method: "DELETE"
                }
            );

            setSuccess("Participante removido com sucesso!");
            await loadMembers();
        } catch (err) {
            setError(err.message);
        }
    }


    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content members-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <div className="modal-title-icon">
                            <Users size={20} />
                        </div>
                        <h2>Compartilhar planejamento</h2>
                        <p>Gerencie quem tem acesso a este planejamento.</p>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                        aria-label="Fechar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {userRole === "owner" && (
                    <form onSubmit={handleAddMember} className="member-form">
                        <label htmlFor="member-email">E-mail do participante</label>

                        <input
                            id="member-email"
                            type="email"
                            placeholder="exemplo@email.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />

                        <label htmlFor="member-role">Permissão</label>

                        <select
                            id="member-role"
                            value={role}
                            onChange={(event) => setRole(event.target.value)}
                        >
                            <option value="viewer">Visualizar</option>
                            <option value="editor">Editar</option>
                        </select>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={saving}
                        >
                            <UserPlus size={17} />
                            {saving ? "Adicionando..." : "Adicionar participante"}
                        </button>
                    </form>
                )}

                {error && <p className="form-error">{error}</p>}
                {success && <p className="form-success">{success}</p>}

                <div className="members-list">
                    <h3>Participantes</h3>

                    {loading ? (
                        <p>Carregando participantes...</p>
                    ) : members.length === 0 ? (
                        <p>Nenhum participante encontrado.</p>
                    ) : (

                        members.map((member) => (
                            <div className="member-item" key={member.id}>
                                <div className="member-avatar">
                                    {member.name?.charAt(0).toUpperCase()}
                                </div>

                                <div className="member-info">
                                    <strong>{member.name}</strong>
                                    <span>{member.email}</span>
                                </div>

                                {member.role === "owner" ? (
                                    <span className="member-role owner">
                                        Proprietário
                                    </span>
                                ) : userRole === "owner" ? (


                                    <div className="member-actions">
                                        <span className={`member-role ${member.role}`}>
                                            {member.role === "editor" ? "Editor" : "Visualizador"}
                                        </span>

                                        {editingMemberId === member.id && (
                                            <select
                                                className="member-role-select"
                                                value={member.role}
                                                onChange={(event) =>
                                                    handleChangeRole(member, event.target.value)
                                                }
                                                autoFocus
                                            >
                                                <option value="viewer">Visualizar</option>
                                                <option value="editor">Editar</option>
                                            </select>
                                        )}

                                        <button
                                            type="button"
                                            className="icon-button member-edit-button"
                                            onClick={() =>
                                                setEditingMemberId((current) =>
                                                    current === member.id ? null : member.id
                                                )
                                            }
                                            title="Editar permissão"
                                            aria-label={`Editar permissão de ${member.name}`}
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            className="icon-button member-remove-button"
                                            onClick={() => handleRemoveMember(member)}
                                            title="Remover participante"
                                            aria-label={`Remover ${member.name}`}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>


                                ) : (
                                    <span className={`member-role ${member.role}`}>
                                        {member.role === "editor" ? "Editor" : "Visualizador"}
                                    </span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default MembersModal;
