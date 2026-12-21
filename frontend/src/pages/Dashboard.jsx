
import { useEffect, useState } from "react";
import { FolderKanban, CheckSquare, CheckCircle2, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip
} from "recharts";
import api from "../services/api";

function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState({
        totalTasks: 0,
        completedTasks: 0,
        progress: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const projectsResponse = await api.get("/projects");
                const projectList = projectsResponse.data.projects || projectsResponse.data;

                const progressResults = await Promise.all(
                    projectList.map(async (project) => {
                        const response = await api.get(
                            `/tasks/project/${project.id}/progress`
                        );

                        return response.data;
                    })
                );

                const totalTasks = progressResults.reduce(
                    (sum, item) => sum + Number(item.totalTasks || 0),
                    0
                );

                const completedTasks = progressResults.reduce(
                    (sum, item) => sum + Number(item.completedTasks || 0),
                    0
                );

                setProjects(projectList);
                setStats({
                    totalTasks,
                    completedTasks,
                    progress: totalTasks
                        ? Math.round((completedTasks / totalTasks) * 100)
                        : 0
                });
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    const chartData = [
        { name: "Completed", value: stats.completedTasks },
        { name: "Remaining", value: stats.totalTasks - stats.completedTasks }
    ];

    return (
        <div className="page-container dashboard-page">
            <div className="dashboard-welcome">
                <div>
                    <h2 className="page-heading">Overview</h2>
                    <p className="page-subtitle">
                        Here's what's happening with your projects today.
                    </p>
                </div>

                <Link to="/projects" className="primary-button">
                    <FolderKanban size={17} />
                    View projects
                </Link>
            </div>

            <div className="dashboard-stats">
                <div className="card stat-card">
                    <div className="stat-icon purple">
                        <FolderKanban size={21} />
                    </div>
                    <p>Total projects</p>
                    <h2>{projects.length}</h2>
                    <span>Your active workspace</span>
                </div>

                <div className="card stat-card">
                    <div className="stat-icon blue">
                        <CheckSquare size={21} />
                    </div>
                    <p>Total tasks</p>
                    <h2>{stats.totalTasks}</h2>
                    <span>Across all projects</span>
                </div>

                <div className="card stat-card">
                    <div className="stat-icon green">
                        <CheckCircle2 size={21} />
                    </div>
                    <p>Completed tasks</p>
                    <h2>{stats.completedTasks}</h2>
                    <span>Successfully finished</span>
                </div>

                <div className="card stat-card">
                    <div className="stat-icon orange">
                        <TrendingUp size={21} />
                    </div>
                    <p>Overall progress</p>
                    <h2>{stats.progress}%</h2>
                    <span>Task completion rate</span>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="card progress-card">
                    <div className="section-heading">
                        <div>
                            <h3>Task completion</h3>
                            <p>Your overall task progress</p>
                        </div>
                    </div>

                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={65}
                                    outerRadius={85}
                                    paddingAngle={4}
                                    stroke="none"
                                >
                                    <Cell fill="#6558d3" />
                                    <Cell fill="#eaebf0" />
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="chart-center">
                            <strong>{stats.progress}%</strong>
                            <span>Completed</span>
                        </div>
                    </div>

                    <div className="chart-legend">
                        <span><i className="legend-purple"></i> Completed</span>
                        <span><i className="legend-grey"></i> Remaining</span>
                    </div>
                </div>

                <div className="card recent-projects-card">
                    <div className="section-heading">
                        <div>
                            <h3>Recent projects</h3>
                            <p>Your latest workspace projects</p>
                        </div>
                        <Link to="/projects">View all</Link>
                    </div>

                    {projects.length === 0 ? (
                        <div className="empty-state">
                            <FolderKanban size={32} />
                            <p>No projects yet</p>
                            <span>Create your first project to get started.</span>
                        </div>
                    ) : (
                        <div className="recent-project-list">
                            {projects.slice(0, 5).map((project) => (
                                <Link
                                    to={`/projects/${project.id}`}
                                    className="recent-project-item"
                                    key={project.id}
                                >
                                    <div className="project-icon">
                                        <FolderKanban size={19} />
                                    </div>
                                    <div className="recent-project-info">
                                        <strong>{project.name}</strong>
                                        <span>{project.description || "No description"}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
