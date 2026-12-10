function Navbar() {
    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <span className="logo-icon">●</span>
                <h2>EventFlow</h2>
            </div>

            <p className="menu-heading">MENU</p>

            <nav className="sidebar-menu">
                <a href="#dashboard" className="active">
                    🏠 Dashboard
                </a>

                <a href="#calendar">
                    📅 Calendar
                </a>

                <a href="#events">
                    📋 Events
                </a>

                <a href="#schedule">
                    🗓️ Schedule
                </a>

                <a href="#chat">
                    💬 Chat
                </a>
            </nav>

            <p className="menu-heading">GENERAL</p>

            <nav className="sidebar-menu">
                <a href="#settings">
                    ⚙️ Settings
                </a>
            </nav>

        </aside>
    );
}

export default Navbar;