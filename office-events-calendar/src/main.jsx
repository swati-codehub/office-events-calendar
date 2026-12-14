// Import StrictMode to help detect potential problems in the application
import { StrictMode } from 'react'

// Import createRoot to render the React application into the DOM
import { createRoot } from 'react-dom/client'

// Import global CSS file for styling
import './index.css'

// Import the main App component
import App from './App.jsx'

// Find the HTML element with id "root" and render the React application inside it
createRoot(document.getElementById('root')).render(

  // StrictMode helps identify potential issues during development
  <StrictMode>

    // App is the main component of our application
    <App />

  </StrictMode>,
)