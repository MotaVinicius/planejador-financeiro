
import { useEffect, useState } from "react";

import {
    X,
    ShoppingBag,
    ExternalLink,
    Star,
    Trash2,
    Plus,
    LoaderCircle,
    Store,
    Pencil
} from "lucide-react";

import { apiRequest } from "../services/api";
import DeleteLinkModal from "./DeleteLinkModal";

function ItemLinksModal({
    projectId,
    groupId,
    item,
    onClose
}) {
    const [links, setLinks] = useState([]);

    const [name, setName] = useState("");
    const [url, setUrl] = useState("");
    const [price, setPrice] = useState("");
    const [notes, setNotes] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [error, setError] = useState("");

    const [linkToDelete, setLinkToDelete] = useState(null);
    const [linkToEdit, setLinkToEdit] = useState(null);

    const endpoint =
        `/api/projects/${projectId}/expense-groups/${groupId}/items/${item.id}/links`;

    async function loadLinks() {
        try {
            setError("");

            const data = await apiRequest(endpoint);

            setLinks(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadLinks();
    }, [endpoint]);

    function handleStartEdit(link) {
        setLinkToEdit(link);

        setName(link.name);
        setUrl(link.url);
        setPrice(link.price ?? "");
        setNotes(link.notes ?? "");

        setError("");
    }

    function handleCancelEdit() {
        setLinkToEdit(null);

        setName("");
        setUrl("");
        setPrice("");
        setNotes("");

        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setError("");

        const payload = {
            name,
            url,
            price: price === "" ? null : Number(price),
            notes: notes.trim() || null
        };

        try {
            if (linkToEdit) {
                // Atualiza uma opção existente
                await apiRequest(`${endpoint}/${linkToEdit.id}`, {
                    method: "PATCH",
                    body: JSON.stringify(payload)
                });
            } else {
                // Cadastra uma nova opção
                await apiRequest(endpoint, {
                    method: "POST",
                    body: JSON.stringify({
                        ...payload,
                        is_preferred: links.length === 0
                    })
                });
            }

            // Limpa o formulário
            setName("");
            setUrl("");
            setPrice("");
            setNotes("");
            setLinkToEdit(null);

            await loadLinks();

        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleSetPreferred(link) {
        setActionLoading(link.id);
        setError("");

        try {
            await apiRequest(`${endpoint}/${link.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    is_preferred: true
                })
            });

            await loadLinks();

        } catch (error) {
            setError(error.message);
        } finally {
            setActionLoading(null);
        }
    }

    async function handleDelete() {
        if (!linkToDelete) return;

        const link = linkToDelete;

        setActionLoading(link.id);
        setError("");

        try {
            await apiRequest(`${endpoint}/${link.id}`, {
                method: "DELETE"
            });

            setLinkToDelete(null);

            await loadLinks();

        } catch (error) {
            setError(error.message);
        } finally {
            setActionLoading(null);
        }
    }

    function formatPrice(value) {
        if (value === null || value === undefined) {
            return "Preço não informado";
        }

        return Number(value).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <section
                className="project-modal item-links-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="modal-heading">
                    <div>
                        <div className="modal-icon">
                            <ShoppingBag size={22} />
                        </div>

                        <h2>Opções de compra</h2>

                        <p>
                            Compare produtos e escolha sua opção preferida.
                        </p>
                    </div>

                    <button
                        className="icon-button"
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="item-links-product">
                    <Store size={18} />

                    <div>
                        <span>Item do planejamento</span>
                        <strong>{item.name}</strong>
                    </div>
                </div>

                <form
                    className="item-links-form"
                    onSubmit={handleSubmit}
                >
                    <h3>
                        {linkToEdit ? "Editar opção de compra" : "Adicionar opção"}
                    </h3>

                    <label htmlFor="link-name">
                        Nome do produto ou loja
                    </label>

                    <input
                        id="link-name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Ex.: Cadeira de madeira - Loja X"
                        required
                        maxLength={150}
                    />

                    <label htmlFor="link-url">
                        Link do produto
                    </label>

                    <input
                        id="link-url"
                        type="url"
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder="https://..."
                        required
                    />

                    <label htmlFor="link-price">
                        Preço (R$)
                    </label>

                    <input
                        id="link-price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={price}
                        onChange={(event) => setPrice(event.target.value)}
                        placeholder="Ex.: 450,00"
                    />

                    <label htmlFor="link-notes">
                        Observações (opcional)
                    </label>

                    <textarea
                        id="link-notes"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        placeholder="Ex.: Frete grátis, entrega em 10 dias..."
                        rows={2}
                    />

                    <div className="item-links-form-actions">
                        <button
                            className="primary-button"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? (
                                <LoaderCircle size={17} />
                            ) : (
                                <Plus size={17} />
                            )}

                            {saving
                                ? "Salvando..."
                                : linkToEdit
                                    ? "Salvar alterações"
                                    : "Adicionar opção"}
                        </button>

                        {linkToEdit && (
                            <button
                                className="cancel-edit-button"
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={saving}
                            >
                                Cancelar edição
                            </button>
                        )}
                    </div>
                </form>

                <div className="item-links-list-section">
                    <div className="item-links-list-heading">
                        <h3>Alternativas cadastradas</h3>
                        <span>{links.length} opções</span>
                    </div>

                    {loading ? (
                        <div className="items-loading">
                            <LoaderCircle size={18} />
                            Carregando opções...
                        </div>
                    ) : links.length === 0 ? (
                        <div className="items-empty">
                            <ShoppingBag size={20} />
                            <span>Nenhuma opção cadastrada ainda.</span>
                        </div>
                    ) : (
                        <div className="item-links-list">
                            {links.map((link) => (
                                <div
                                    className={`item-link-card ${link.is_preferred ? "preferred" : ""
                                        }`}
                                    key={link.id}
                                >
                                    <div className="item-link-info">
                                        <div className="item-link-name">
                                            <strong>{link.name}</strong>

                                            {link.is_preferred && (
                                                <span className="preferred-badge">
                                                    <Star size={12} />
                                                    Preferida
                                                </span>
                                            )}
                                        </div>

                                        <strong className="item-link-price">
                                            {formatPrice(link.price)}
                                        </strong>

                                        {link.notes && (
                                            <p>{link.notes}</p>
                                        )}

                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            Visitar produto
                                            <ExternalLink size={13} />
                                        </a>
                                    </div>

                                    <div className="item-link-actions">
                                        <button
                                            className="icon-button item-edit-button"
                                            type="button"
                                            title="Editar opção"
                                            aria-label={`Editar ${link.name}`}
                                            onClick={() => handleStartEdit(link)}
                                            disabled={actionLoading !== null || saving}
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        {!link.is_preferred && (
                                            <button
                                                className="icon-button item-favorite-button"
                                                type="button"
                                                title="Marcar como preferida"
                                                aria-label={`Marcar ${link.name} como preferida`}
                                                onClick={() => handleSetPreferred(link)}
                                                disabled={actionLoading !== null}
                                            >
                                                <Star size={16} />
                                            </button>
                                        )}


                                        <button
                                            className="icon-button item-delete-button"
                                            type="button"
                                            title="Excluir opção"
                                            aria-label={`Excluir ${link.name}`}
                                            onClick={() => setLinkToDelete(link)}
                                            disabled={actionLoading !== null}
                                        >
                                            {actionLoading === link.id ? (
                                                <LoaderCircle size={16} />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {error && (
                    <p className="login-error">{error}</p>
                )}

                <div className="modal-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={onClose}
                    >
                        Fechar
                    </button>
                </div>
                {linkToDelete && (
                    <DeleteLinkModal
                        link={linkToDelete}
                        onClose={() => setLinkToDelete(null)}
                        onConfirm={handleDelete}
                        loading={actionLoading === linkToDelete.id}
                    />
                )}
            
            </section>
        </div>
    );
}

export default ItemLinksModal;
