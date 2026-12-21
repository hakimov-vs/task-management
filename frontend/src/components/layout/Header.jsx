
import { Menu, LogOut, UserCircle } from "lucide-react";

function Header({ title, user, onMenuClick, onLogout }) {
    return (
        <header className="app-header">
            <div className="header-left">
                <button className="menu-button" onClick={onMenuClick}>
                    <Menu size={21} />
                </button>
                <h1>{title}</h1>
            </div>

            <div className="header-right">
                <div className="header-user">
                    <div className="header-avatar">
                        <UserCircle size={21} />
                    </div>
                    <div className="header-user-info">
                        <span>{user?.full_name || "User"}</span>
                        <small>{user?.email || ""}</small>
                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={onLogout}
                    title="Logout"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
}

export default Header;
