
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FolderKanban,
    Plus,
    Search,
    MoreHorizontal,
    Pencil,
    Trash2,
    X
} from "lucide-react";
import api from "../services/api";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const loadProjects = async () => {
        try {
            const response = await api.get("/projects");
            setProjects(response.data.projects);
        } catch (error) {
            setError(error.response?.data?.message || "Could not load projects.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
    }, []);

    const openCreateModal = () => {
        setEditingProject(null);
        setName("");
        setDescription("");
        setError("");
        setShowModal(true);
    };

    const openEditModal = (project) => {
        setEditingProject(project);
        setName(project.name);
        setDescription(project.description || "");
        setError("");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (editingProject) {
                await api.put(`/projects/${editingProject.id}`, {
                    name,
                    description
                });
            } else {
                await api.post("/projects", {
                    name,
                    description
                });
            }

            setShowModal(false);
            await loadProjects();
        } catch (error) {
            setError(error.response?.data?.message || "Could not save project.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (project) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${project.name}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/projects/${project.id}`);
            await loadProjects();
        } catch (error) {
            setError(error.response?.data?.message || "Could not delete project.");
        }
    };

    const filteredProjects = projects.filter((project) =>
        `${project.name} ${project.description || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="page-container projects-page">
            <div className="projects-heading">
                <div>
                    <h2 className="page-heading">My Projects</h2>
                    <p className="page-subtitle">
                        Organize your work and collaborate with your team.
                    </p>
                </div>

                <button className="primary-button" onClick={openCreateModal}>
                    <Plus size={18} />
                    New project
                </button>
            </div>

            <div className="projects-toolbar">
                <div className="projects-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <span className="project-count">
                    {projects.length} {projects.length === 1 ? "project" : "projects"}
                </span>
            </div>

            {error && !showModal && <p className="error-message">{error}</p>}

            {loading ? (
                <p>Loading projects...</p>
            ) : filteredProjects.length === 0 ? (
                <div className="card projects-empty">
                    <FolderKanban size={42} />
                    <h3>{search ? "No matching projects" : "No projects yet"}</h3>
                    <p>
                        {search
                            ? "Try another search term."
                            : "Create your first project to start organizing your work."}
                    </p>
                    {!search && (
                        <button className="primary-button" onClick={openCreateModal}>
                            <Plus size={17} />
                            Create project
                        </button>
                    )}
                </div>
            ) : (
                <div className="projects-grid">
                    {filteredProjects.map((project) => (
                        <div className="card project-card" key={project.id}>
                            <div className="project-card-top">
                                <div className="project-card-icon">
                                    <FolderKanban size={21} />
                                </div>

                                <div className="project-actions">
                                    <button
                                        onClick={() => openEditModal(project)}
                                        title="Edit project"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        className="delete-action"
                                        onClick={() => handleDelete(project)}
                                        title="Delete project"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <Link
                                to={`/projects/${project.id}`}
                                className="project-card-content"
                            >
                                <h3>{project.name}</h3>
                                <p>{project.description || "No description provided."}</p>
                            </Link>

                            <div className="project-card-footer">
                                <span>
                                    Created {new Date(project.created_at).toLocaleDateString()}
                                </span>
                                <MoreHorizontal size={19} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-heading">
                            <div>
                                <h3>{editingProject ? "Edit project" : "Create project"}</h3>
                                <p>
                                    {editingProject
                                        ? "Update your project details."
                                        : "Add a new project to your workspace."}
                                </p>
                            </div>

                            <button onClick={() => setShowModal(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="project-form">
                            <div className="form-group">
                                <label className="form-label">Project name</label>
                                <input
                                    className="form-input"
                                    type="text"
                                    placeholder="e.g. Website Redesign"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input project-description-input"
                                    placeholder="Describe what this project is about..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                />
                            </div>

                            {error && <p className="error-message">{error}</p>}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingProject
                                            ? "Save changes"
                                            : "Create project"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Projects;
