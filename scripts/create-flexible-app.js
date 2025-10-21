// This script provides a flexible implementation of App.js that allows
// switching between mock and real authentication based on environment variables
// New version is ESLint compatible with all imports at the top

const fs = require('fs');
const path = require('path');

console.log('Creating a flexible App.js with environment-based auth switching...');
console.log('Using ESLint compatible version with all imports at the top');

const appJsPath = path.join(__dirname, '..', 'src', 'App.js');
const backupPath = path.join(__dirname, '..', 'src', 'App.js.bak');

// Backup the current App.js if it exists
if (fs.existsSync(appJsPath)) {
  console.log('Backing up current App.js to App.js.bak');
  fs.copyFileSync(appJsPath, backupPath);
}

const flexibleAppJs = `import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";

// All scene imports
import Topbar from "./scenes/global/Topbar";
import Sidebar from "./scenes/global/Sidebar";
import Dashboard from "./scenes/dashboard";
import DailyProduction from "./scenes/daily-production";
import QualityRate from "./scenes/quality-rate";
import InProduction from "./scenes/in-production";
import OnTimeDelivery from "./scenes/on-time-delivery";
import StagesManagement from "./scenes/stages-management";
import Team from "./scenes/team";
import Invoices from "./scenes/invoices";
import Contacts from "./scenes/contacts";
import Form from "./scenes/form";
import FAQ from "./scenes/faq";
import Station from "./scenes/station/page";
import AuthPage from "./scenes/auth";
import Projects from "./scenes/projects";
import SerialNumber from "./scenes/serialno";
import VisualStation from "./scenes/visual-station";
import ReworkStation from "./scenes/rework-station";
import FileSystemTest from "./scenes/file-system-test";
import Calendar from "./scenes/calendar/calendar";

// Component imports
import ProtectedRoute from "./components/ProtectedRoute";

// Import both authentication contexts at the top
import { SupabaseProvider as RealSupabaseProvider } from "./contexts/SupabaseContext";
import { SupabaseProvider as MockSupabaseProvider } from "./contexts/MockSupabaseContext";

// Determine which authentication provider to use
const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';
const SupabaseProvider = useMockAuth ? MockSupabaseProvider : RealSupabaseProvider;

function App() {
  const [theme, colorMode] = useMode();
  const [isSidebar, setIsSidebar] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    if (window.electron) {
      document.title = "Ginix Admin Dashboard - Desktop";
    }
    
    // Log authentication mode for debugging
    console.log(\`Using \${useMockAuth ? 'MOCK' : 'REAL'} authentication\`);
  }, []);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SupabaseProvider>
          <div className="app">
            <Sidebar isSidebar={isSidebar} isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            <main className={\`content \${isCollapsed ? 'sidebar-collapsed' : ''}\`}>
              <Topbar setIsSidebar={setIsSidebar} />
              <Routes>
                {/* Only show auth route when using real authentication */}
                {!useMockAuth && <Route path="/auth" element={<AuthPage />} />}
                <Route path="/" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />
                <Route path="/daily-production" element={
                  <ProtectedRoute>
                    <DailyProduction />
                  </ProtectedRoute>
                } />
                <Route path="/quality-rate" element={
                  <ProtectedRoute>
                    <QualityRate />
                  </ProtectedRoute>
                } />
              <Route path="/in-production" element={
                  <ProtectedRoute>
                    <InProduction />
                  </ProtectedRoute>
                } />
                <Route path="/on-time-delivery" element={
                  <ProtectedRoute>
                    <OnTimeDelivery />
                  </ProtectedRoute>
                } />
                <Route path="/stages-management" element={
                  <ProtectedRoute>
                    <StagesManagement />
                  </ProtectedRoute>
                } />
                <Route path="/team" element={
                  <ProtectedRoute>
                    <Team />
                  </ProtectedRoute>
                } />
                <Route path="/contacts" element={
                  <ProtectedRoute>
                    <Contacts />
                  </ProtectedRoute>
                } />
                <Route path="/invoices" element={
                  <ProtectedRoute>
                    <Invoices />
                  </ProtectedRoute>
                } />
                <Route path="/station" element={
                  <ProtectedRoute>
                    <Station />
                  </ProtectedRoute>
                } />
              <Route path="/serialno" element={
                  <ProtectedRoute>
                    <SerialNumber />
                  </ProtectedRoute>
                } />
                <Route path="/visual-station" element={
                  <ProtectedRoute>
                    <VisualStation />
                  </ProtectedRoute>
                } />
                <Route path="/rework-station" element={
                  <ProtectedRoute>
                    <ReworkStation />
                  </ProtectedRoute>
                } />
                <Route path="/form" element={
                  <ProtectedRoute>
                    <Form />
                  </ProtectedRoute>
                } />
                <Route path="/projects" element={
                  <ProtectedRoute>
                    <Projects />
                  </ProtectedRoute>
                } />
              <Route path="/faq" element={
                <ProtectedRoute>
                  <FAQ />
                </ProtectedRoute>
              } />
              <Route path="/calendar" element={
                <ProtectedRoute>
                  <Calendar />
                </ProtectedRoute>
              } />
              <Route path="/file-system-test" element={
                <ProtectedRoute>
                  <FileSystemTest />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </div>
        </SupabaseProvider>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
`;

// Write the new App.js
fs.writeFileSync(appJsPath, flexibleAppJs);

console.log('Updated App.js successfully!');
console.log('\nTo use mock authentication, set the following in your .env file:');
console.log('REACT_APP_USE_MOCK_AUTH=true\n');
console.log('To use real authentication, remove this environment variable or set it to false.');
console.log('If needed, you can restore the original App.js from App.js.bak');