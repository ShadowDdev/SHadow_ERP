import { useState } from "react";
import { ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import "react-pro-sidebar/dist/css/styles.css";
import { tokens } from "../../theme";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import ContactsOutlinedIcon from "@mui/icons-material/ContactsOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import TrainOutlinedIcon from "@mui/icons-material/TrainOutlined";
import SettingsIcon from "@mui/icons-material/Settings";
import QrCodeIcon from "@mui/icons-material/QrCode";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";

const Item = ({ title, to, icon, selected, setSelected }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  return (
    <MenuItem
      active={selected === title}
      style={{
        color: colors.grey[100],
        backgroundColor: "transparent",
      }}
      onClick={() => setSelected(title)}
      icon={icon}
    >
      <Typography sx={{ fontSize: "14px", fontWeight: "500" }}>{title}</Typography>
      <Link to={to} />
    </MenuItem>
  );
};

const Sidebar = ({ isCollapsed = false, setIsCollapsed = () => {} }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [selected, setSelected] = useState("Dashboard");

  return (
    <Box
      sx={{
        "& .pro-sidebar-inner": {
          background: `${colors.primary[400]} !important`,
          boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.25)",
          border: "none !important",
        },
        "& .pro-icon-wrapper": {
          backgroundColor: "transparent !important",
          display: "flex !important",
          justifyContent: "center !important",
          alignItems: "center !important",
        },
        "& .pro-inner-item": {
          padding: isCollapsed ? "8px !important" : "8px 35px 8px 20px !important",
          borderRadius: "8px !important",
          margin: "2px 8px !important",
          transition: "all 0.3s ease !important",
          display: "flex !important",
          justifyContent: isCollapsed ? "center !important" : "flex-start !important",
          alignItems: "center !important",
        },
        "& .pro-inner-item:hover": {
          color: "#868dfb !important",
          backgroundColor: `${colors.primary[500]} !important`,
          transform: isCollapsed ? "scale(1.1) !important" : "translateX(3px) !important",
        },
        "& .pro-menu-item.active": {
          color: "#6870fa !important",
          backgroundColor: `${colors.blueAccent[800]} !important`,
        },
        "& .pro-sidebar.collapsed .pro-inner-item": {
          padding: "12px !important",
          justifyContent: "center !important",
          textAlign: "center !important",
          margin: "4px 8px !important",
        },
        "& .pro-sidebar.collapsed .pro-icon-wrapper": {
          margin: "0 !important",
        },
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 1000,
        overflowY: "auto",
        width: isCollapsed ? "80px" : "250px",
      }}
    >
      <ProSidebar collapsed={isCollapsed}>
        <Menu iconShape="square">
          {/* LOGO AND MENU ICON */}
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{
              margin: "10px 0 20px 0",
              color: colors.grey[100],
              backgroundColor: "transparent",
            }}
          >
            {!isCollapsed && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                ml="15px"
              >
                <Typography 
                  variant="h3" 
                  color={colors.grey[100]}
                  sx={{ fontWeight: "bold" }}
                >
                  GINIX DASH
                </Typography>
                <IconButton 
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  sx={{ color: colors.grey[100] }}
                >
                  <MenuOutlinedIcon />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {!isCollapsed && (
            <Box mb="25px" p="10px">
              <Box display="flex" justifyContent="center" alignItems="center">
                <img
                  alt="profile-user"
                  width="80px"
                  height="80px"
                  src={`../../assets/user.png`}
                  style={{ 
                    cursor: "pointer", 
                    borderRadius: "50%",
                    border: `3px solid ${colors.greenAccent[500]}`,
                    boxShadow: "0 4px 15px 0 rgba(76, 206, 172, 0.25)",
                  }}
                />
              </Box>
              <Box textAlign="center">
                <Typography
                  variant="h3"
                  color={colors.grey[100]}
                  fontWeight="bold"
                  sx={{ m: "10px 0 0 0" }}
                >
                  Ed Roh
                </Typography>
                <Typography 
                  variant="h5" 
                  color={colors.greenAccent[500]}
                  sx={{ fontWeight: "500" }}
                >
                  VP Fancy Admin
                </Typography>
              </Box>
            </Box>
          )}

          <Box paddingLeft={isCollapsed ? undefined : "5%"}>
            <Item
              title="Dashboard"
              to="/"
              icon={<HomeOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 15px", fontWeight: "600", fontSize: "12px" }}
            >
              Data
            </Typography>
            <Item
              title="Manage Team"
              to="/team"
              icon={<PeopleOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Contacts Information"
              to="/contacts"
              icon={<ContactsOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Invoices Balances"
              to="/invoices"
              icon={<ReceiptOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Stages Management"
              to="/stages-management"
              icon={<SettingsIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Station"
              to="/station"
              icon={<TrainOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Serial Number Generator"
              to="/serialno"
              icon={<QrCodeIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 15px", fontWeight: "600", fontSize: "12px" }}
            >
              Pages
            </Typography>
            <Item
              title="Profile Form"
              to="/form"
              icon={<PersonOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Projects"
              to="/projects"
              icon={<AssignmentOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Calendar"
              to="/calendar"
              icon={<CalendarTodayOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="FAQ Page"
              to="/faq"
              icon={<HelpOutlineOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Visual Station"
              to="/visual-station"
              icon={<VisibilityOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Rework Station"
              to="/rework-station"
              icon={<BuildOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 20px" }}
            >
              Test Pages
            </Typography>
            <Item
              title="File System Test"
              to="/file-system-test"
              icon={<FolderOpenOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Auth Diagnostics"
              to="/auth-diagnostics"
              icon={<SecurityOutlinedIcon />}
              selected={selected}
              setSelected={setSelected}
            />
          </Box>
        </Menu>
      </ProSidebar>
    </Box>
  );
};

export default Sidebar;
