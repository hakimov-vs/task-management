
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ListTodo } from "lucide-react";
import api from "../services/api";

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadTasks = async () => {
            try {
                setLoading(true);
                setError("");

                const projectsResponse = await api.get("/projects");
                const projects = projectsResponse.data.projects || [];

                const taskResponses = await Promise.all(
                    projects.map(project =>
                        api.get(`/tasks/project/${project.id}`)
                    )
                );

                const allTasks = taskResponses.flatMap((response, index) =>
                    response.data.tasks.map(task => ({
                        ...task,
                        projectName: projects[index].name
                    }))
                );

                setTasks(allTasks);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Could not load tasks."
                );
            } finally {
                setLoading(false);
            }
        };

        loadTasks();
    }, []);

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "all" || task.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return <div className="page-container">Loading tasks...</div>;
    }

    if (error) {
        return (
            <div className="page-container">
                <p className="error-message">{error}</p>
            </div>
        );
    }

    return (
        <div className="page-container tasks-page">
            <div className="tasks-page-heading">
                <div>
                    <h1 className="page-heading">All Tasks</h1>
                    <p className="page-subtitle">
                        Manage and track tasks across your projects.
                    </p>
                </div>

                <div className="tasks-total">
                    <ListTodo size={20} />
                    <span>{tasks.length} tasks</span>
                </div>
            </div>

            <div className="card tasks-toolbar">
                <div className="tasks-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    className="form-input tasks-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">All statuses</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            <div className="card tasks-table-card">
                {filteredTasks.length === 0 ? (
                    <p className="empty-state">
                        No tasks found.
                    </p>
                ) : (
                    <div className="tasks-list">
                        <div className="tasks-list-header">
                            <span>Task</span>
                            <span>Project</span>
                            <span>Priority</span>
                            <span>Status</span>
                            <span>Due date</span>
                        </div>

                        {filteredTasks.map(task => (
                            <div className="tasks-list-row" key={task.id}>
                                <div className="task-name-cell">
                                    <strong>{task.title}</strong>
                                    <span>
                                        {task.description || "No description"}
                                    </span>
                                </div>

                                <Link
                                    className="task-project-link"
                                    to={`/projects/${task.project_id}`}
                                >
                                    {task.projectName}
                                </Link>

                                <span className={`priority-label priority-${task.priority}`}>
                                    {task.priority}
                                </span>

                                <span className={`task-status status-${task.status}`}>
                                    {task.status.replace("_", " ")}
                                </span>

                                <span className="task-due-date">
                                    {task.due_date || "No due date"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Tasks;
