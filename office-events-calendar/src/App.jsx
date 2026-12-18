
// Importing routing components from React Router
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";


// Importing page components
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";

// Importing CSS file for application styling
import "./App.css";

import EditEvent from "./pages/EditEvent";
// Main App component handles application routing
function App() {
    return (

        // Enables browser-based routing in the application
        <BrowserRouter>

            {/* Main application container */}
            <div className="app">

                {/* Defines all available application routes */}
                <Routes>

                    {/* Displays Dashboard page */}
                    <Route
                        path="/dashboard"
                        element={<Home activePage="dashboard" />}
                    />

                    {/* Redirects the root URL to Dashboard */}
                    <Route
                        path="/"
                        element={<Navigate to="/dashboard" replace />}
                    />

                    {/* Displays Calendar page */}
                    <Route
                        path="/calendar"
                        element={<Home activePage="calendar" />}
                    />

                    {/* Displays Events page */}
                    <Route
                        path="/events"
                        element={<Home activePage="events" />}
                    />

                    {/* Displays individual event details */}
                    <Route
                        path="/event/:id"
                        element={<EventDetails />}
                    />

{/* Displays edit event page */}
<Route
    path="/event/:id/edit"
    element={<EditEvent />}
/>
                </Routes>
            </div>

        </BrowserRouter>
    );
}

// Exports App component as the main application component
export default App;
