
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Users, ListTodo, CheckCircle2 } from "lucide-react";
import api from "../services/api";

function ProjectDetails() {
    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [members, setMembers] = useState([]);
    const [memberEmail, setMemberEmail] = useState("");
    const [memberLoading, setMemberLoading] = useState(false);
    const [memberMessage, setMemberMessage] = useState("");
    const [memberError, setMemberError] = useState("");
    const [tasks, setTasks] = useState([]);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [taskPriority, setTaskPriority] = useState("medium");
    const [taskDueDate, setTaskDueDate] = useState("");
    const [taskAssignedTo, setTaskAssignedTo] = useState("");
    const [taskLoading, setTaskLoading] = useState(false);
    const [taskError, setTaskError] = useState("");
    const [progress, setProgress] = useState({
        totalTasks: 0,
        completedTasks: 0,
        progress: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProjectDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    projectResponse,
                    membersResponse,
                    tasksResponse,
                    progressResponse
                ] = await Promise.all([
                    api.get(`/projects/${id}`),
                    api.get(`/projects/${id}/members`),
                    api.get(`/tasks/project/${id}`),
                    api.get(`/tasks/project/${id}/progress`)
                ]);

                setProject(projectResponse.data.project);
                setMembers(membersResponse.data.members);
                setTasks(tasksResponse.data.tasks);
                setProgress(progressResponse.data);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Could not load project details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProjectDetails();
    }, [id]);


    const handleAddMember = async (e) => {
        e.preventDefault();

        if (!memberEmail.trim()) {
            setMemberError("Please enter an email address.");
            return;
        }

        try {
            setMemberLoading(true);
            setMemberError("");
            setMemberMessage("");

            await api.post(`/projects/${id}/members`, {
                email: memberEmail.trim()
            });

            const response = await api.get(`/projects/${id}/members`);

            setMembers(response.data.members);
            setMemberEmail("");
            setMemberMessage("Team member added successfully.");
        } catch (error) {
            setMemberError(
                error.response?.data?.message ||
                "Could not add team member."
            );
        } finally {
            setMemberLoading(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();

        if (!taskTitle.trim()) {
            setTaskError("Task title is required.");
            return;
        }

        try {
            setTaskLoading(true);
            setTaskError("");

            await api.post("/tasks", {
                project_id: id,
                title: taskTitle.trim(),
                description: taskDescription,
                priority: taskPriority,
                due_date: taskDueDate || null
            });

            const [tasksResponse, progressResponse] = await Promise.all([
                api.get(`/tasks/project/${id}`),
                api.get(`/tasks/project/${id}/progress`)
            ]);

            setTasks(tasksResponse.data.tasks);
            setProgress(progressResponse.data);

            setTaskTitle("");
            setTaskDescription("");
            setTaskPriority("medium");
            setTaskDueDate("");
            setShowTaskForm(false);
        } catch (error) {
            setTaskError(
                error.response?.data?.message ||
                "Could not create task."
            );
        } finally {
            setTaskLoading(false);
        }
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskDescription(task.description || "");
        setTaskPriority(task.priority || "medium");
        setTaskDueDate(task.due_date || "");
        setTaskAssignedTo(task.assigned_to || "");
        setTaskError("");
        setShowTaskForm(true);
    };

    const handleUpdateTask = async (e) => {
        e.preventDefault();

        if (!taskTitle.trim()) {
            setTaskError("Task title is required.");
            return;
        }

        try {
            setTaskLoading(true);
            setTaskError("");

            await api.put(`/tasks/${editingTask.id}`, {
                title: taskTitle.trim(),
                description: taskDescription,
                priority: taskPriority,
                due_date: taskDueDate || null,
                assigned_to: taskAssignedTo || null
            });

            const [tasksResponse, progressResponse] = await Promise.all([
                api.get(`/tasks/project/${id}`),
                api.get(`/tasks/project/${id}/progress`)
            ]);

            setTasks(tasksResponse.data.tasks);
            setProgress(progressResponse.data);

            setEditingTask(null);
            setTaskTitle("");
            setTaskDescription("");
            setTaskPriority("medium");
            setTaskDueDate("");
            setTaskAssignedTo("");
            setShowTaskForm(false);
        } catch (error) {
            setTaskError(
                error.response?.data?.message ||
                "Could not update task."
            );
        } finally {
            setTaskLoading(false);
        }
    };


    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await api.patch(`/tasks/${taskId}/status`, {
                status: newStatus
            });

            const [tasksResponse, progressResponse] = await Promise.all([
                api.get(`/tasks/project/${id}`),
                api.get(`/tasks/project/${id}/progress`)
            ]);

            setTasks(tasksResponse.data.tasks);
            setProgress(progressResponse.data);
        } catch (error) {
            setTaskError(
                error.response?.data?.message ||
                "Could not update task status."
            );
        }
    };


    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/tasks/${taskId}`);

            const [tasksResponse, progressResponse] = await Promise.all([
                api.get(`/tasks/project/${id}`),
                api.get(`/tasks/project/${id}/progress`)
            ]);

            setTasks(tasksResponse.data.tasks);
            setProgress(progressResponse.data);
        } catch (error) {
            setTaskError(
                error.response?.data?.message ||
                "Could not delete task."
            );
        }
    };



    if (loading) {
        return <div className="page-container">Loading project...</div>;
    }

    if (error) {
        return (
            <div className="page-container">
                <p className="error-message">{error}</p>
                <Link to="/projects">Back to projects</Link>
            </div>
        );
    }

    if (!project) {
        return <div className="page-container">Project not found.</div>;
    }

    return (
        <div className="page-container project-details-page">
            <Link to="/projects" className="back-link">
                <ArrowLeft size={17} />
                Back to projects
            </Link>

            <div className="project-details-heading">
                <div>
                    <h1 className="page-heading">{project.name}</h1>
                    <p className="page-subtitle">
                        {project.description || "No description provided."}
                    </p>
                </div>
            </div>

            <div className="project-overview-grid">
                <div className="card overview-card">
                    <div className="overview-icon">
                        <ListTodo size={20} />
                    </div>
                    <div>
                        <p>Total tasks</p>
                        <h2>{progress.totalTasks}</h2>
                    </div>
                </div>

                <div className="card overview-card">
                    <div className="overview-icon completed-icon">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <p>Completed tasks</p>
                        <h2>{progress.completedTasks}</h2>
                    </div>
                </div>

                <div className="card overview-card">
                    <div className="overview-icon members-icon">
                        <Users size={20} />
                    </div>
                    <div>
                        <p>Team members</p>
                        <h2>{members.length}</h2>
                    </div>
                </div>
            </div>

            <div className="card project-progress-card">
                <div className="progress-heading">
                    <div>
                        <h3>Project progress</h3>
                        <p>Overall task completion</p>
                    </div>
                    <strong>{progress.progress}%</strong>
                </div>

                <div className="progress-track">
                    <div
                        className="progress-fill"
                        style={{ width: `${progress.progress}%` }}
                    />
                </div>
            </div>

            <div className="project-content-grid">
                <section className="card project-section">
                    <div className="section-heading">
                        <h3>Tasks</h3>
                        <button
                            className="primary-button"
                            onClick={() => {
                            if (showTaskForm) {
                                setShowTaskForm(false);
                                setEditingTask(null);
                            } else {
                                setEditingTask(null);
                                setTaskTitle("");
                                setTaskDescription("");
                                setTaskPriority("medium");
                                setTaskDueDate("");
                                setTaskAssignedTo("");
                                setTaskError("");
                                setShowTaskForm(true);
                            }
                        }}
                        >
                            {showTaskForm ? "Cancel" : "+ Create Task"}
                        </button>
                    </div>

                    {showTaskForm && (
                        <form className="task-form"
                            onSubmit={editingTask ? handleUpdateTask : handleCreateTask}>
                            <div className="form-group">
                                <label className="form-label">Task title</label>
                                <input
                                    className="form-input"
                                    type="text"
                                    placeholder="Enter task title"
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input"
                                    placeholder="Describe the task"
                                    rows="3"
                                    value={taskDescription}
                                    onChange={(e) => setTaskDescription(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select
                                    className="form-input"
                                    value={taskPriority}
                                    onChange={(e) => setTaskPriority(e.target.value)}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Assign to</label>
                                <select
                                    className="form-input"
                                    value={taskAssignedTo}
                                    onChange={(e) => setTaskAssignedTo(e.target.value)}
                                >
                                    <option value="">Unassigned</option>
                                    {members.map(member => (
                                        <option key={member.id} value={member.users?.id}>
                                            {member.users?.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Due date</label>
                                <input
                                    className="form-input"
                                    type="date"
                                    value={taskDueDate}
                                    onChange={(e) => setTaskDueDate(e.target.value)}
                                />
                            </div>

                            {taskError && (
                                <p className="error-message">{taskError}</p>
                            )}
                            

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={taskLoading}
                            >
                                {taskLoading
                                ? "Saving..."
                                : editingTask
                                    ? "Save Changes"
                                    : "Create Task"}
                            </button>
                        </form>
                    )}

                    {tasks.length === 0 ? (
                        <p className="empty-state">No tasks in this project yet.</p>
                    ) : (
                        <div className="project-task-list">
                            {tasks.map(task => (
                                <div className="project-task-item" key={task.id}>
                                    <div>
                                        <h4>{task.title}</h4>
                                        <p>{task.description || "No description"}</p>
                                    </div>                                    
                                    <select
                                        className={`task-status status-${task.status}`}
                                        value={task.status}
                                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => handleEditTask(task)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-task-button"
                                        onClick={() => handleDeleteTask(task.id)}
                                    >
                                        Delete
                                    </button>

                                </div>
                            ))}
                        </div>
                    )}
                </section>
                <section className="card project-section">
                    <div className="section-heading">
                        <h3>Team members</h3>
                        <span>{members.length}</span>
                    </div>

                    <form className="add-member-form" onSubmit={handleAddMember}>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="Enter member's email"
                            value={memberEmail}
                            onChange={(e) => setMemberEmail(e.target.value)}
                        />

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={memberLoading}
                        >
                            {memberLoading ? "Adding..." : "Add Member"}
                        </button>
                    </form>

                    {memberMessage && (
                        <p className="success-message">{memberMessage}</p>
                    )}

                    {memberError && (
                        <p className="error-message">{memberError}</p>
                    )}

                    <div className="project-member-list">
                        {members.map(member => (
                            <div className="project-member-item" key={member.id}>
                                <div className="member-avatar">
                                    {member.users?.full_name?.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <h4>{member.users?.full_name}</h4>
                                    <p>{member.users?.email}</p>
                                </div>

                                <span className="member-role">{member.role}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ProjectDetails;
