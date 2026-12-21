
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    X
} from "lucide-react";

function Sidebar({ open, onClose }) {
    const links = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Projects",
            path: "/projects",
            icon: FolderKanban
        },
        {
            name: "Tasks",
            path: "/tasks",
            icon: CheckSquare
        }
    ];

    return (
        <>
            {open && <div className="sidebar-overlay" onClick={onClose}></div>}

            <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="auth-logo-icon">T</div>
                    <span>TaskFlow</span>
                    <button className="sidebar-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-section-label">WORKSPACE</div>

                <nav className="sidebar-nav">
                    {links.map((link) => {
                        const Icon = link.icon;

                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                                onClick={onClose}
                            >
                                <Icon size={19} />
                                <span>{link.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <p>TaskFlow Workspace</p>
                    <span>Manage your work efficiently</span>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;
