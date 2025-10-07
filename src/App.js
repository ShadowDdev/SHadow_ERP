import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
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

// These imports are commented out as they're not currently used
// import Bar from "./scenes/bar";
// import Line from "./scenes/line";
// import Pie from "./scenes/pie";
// import Geography from "./scenes/geography";
import SerialNumber from "./scenes/serialno";
import VisualStation from "./scenes/visual-station";
import ReworkStation from "./scenes/rework-station";
import FileSystemTest from "./scenes/file-system-test";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";
import Calendar from "./scenes/calendar/calendar";

function App() {
  const [theme, colorMode] = useMode();
  const [isSidebar, setIsSidebar] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    if (window.electron) {
      document.title = "Ginix Admin Dashboard - Desktop";
    }
  }, []);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="app">
          <Sidebar isSidebar={isSidebar} isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
          <main className={`content ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
            <Topbar setIsSidebar={setIsSidebar} />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/daily-production" element={<DailyProduction />} />
              <Route path="/quality-rate" element={<QualityRate />} />
              <Route path="/in-production" element={<InProduction />} />
              <Route path="/on-time-delivery" element={<OnTimeDelivery />} />
              <Route path="/stages-management" element={<StagesManagement />} />
              <Route path="/team" element={<Team />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/station" element={<Station />} />
              <Route path="/serialno" element={<SerialNumber />} />
              <Route path="/visual-station" element={<VisualStation />} />
              <Route path="/rework-station" element={<ReworkStation />} />
              <Route path="/form" element={<Form />} />
              {/* <Route path="/bar" element={<Bar />} />
              <Route path="/pie" element={<Pie />} />
              <Route path="/line" element={<Line />} /> */}
              <Route path="/faq" element={<FAQ />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/file-system-test" element={<FileSystemTest />} />
              {/* <Route path="/geography" element={<Geography />} /> */}
            </Routes>
          </main>
        </div>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
