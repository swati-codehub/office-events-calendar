// Importing routing components from React Router
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// Importing Home page component
import Home from "./pages/Home";

// Importing CSS file for application styling
import "./App.css";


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

                </Routes>
            </div>

        </BrowserRouter>
    );
}

// Exports App component as the main application component
export default App;