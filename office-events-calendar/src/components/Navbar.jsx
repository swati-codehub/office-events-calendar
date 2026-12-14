// Importing navigation icons from Lucide React library
import {
    LayoutDashboard,
    CalendarDays,
    CalendarCheck
} from "lucide-react";

// Importing NavLink for navigation between different pages
import { NavLink } from "react-router-dom";


// Navbar component displays the application's sidebar navigation
function Navbar() {
    return (

        // Main sidebar container
        <aside className="sidebar">

            {/* Displays application logo and name */}
            <div className="sidebar-logo">
                <span className="logo-icon">●</span>
                <h2>EventFlow</h2>
            </div>

            {/* Displays menu heading */}
            <p className="menu-heading">MENU</p>

            {/* Contains navigation links to different pages */}
            <nav className="sidebar-menu">

                {/* Navigates to Dashboard page */}
                <NavLink to="/" end>
                    <LayoutDashboard className="dashboard-icon" size={20} />
                    <span>Dashboard</span>
                </NavLink>

                {/* Navigates to Calendar page */}
                <NavLink to="/calendar">
                    <CalendarDays className="calendar-icon" size={20} />
                    <span>Calendar</span>
                </NavLink>

                {/* Navigates to Events page */}
                <NavLink to="/events">
                    <CalendarCheck className="events-icon" size={20} />
                    <span>Events</span>
                </NavLink>

            </nav>
        </aside>
    );
}

// Exports Navbar component for reuse in other components
export default Navbar;