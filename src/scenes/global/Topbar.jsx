import { Box, IconButton, useTheme, Chip, Menu, MenuItem, Typography, Avatar } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { ColorModeContext, tokens } from "../../theme";
import { useNavigate } from "react-router-dom";
import InputBase from "@mui/material/InputBase";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import FullscreenControl from "../../components/FullscreenControl";
import { useSupabase as useRealSupabase } from "../../contexts/SupabaseContext";
import { useSupabase as useMockSupabase } from "../../contexts/MockSupabaseContext";

// Determine which context to use based on environment variable
const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const navigate = useNavigate();
  
  // Use the appropriate hook based on environment variable
  const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';
  const useSupabase = useMockAuth ? useMockSupabase : useRealSupabase;
  const { user, signOut } = useSupabase();
  const [isElectron, setIsElectron] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  
  useEffect(() => {
    // Check if running in Electron
    setIsElectron(window.electron !== undefined);
  }, []);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleClose = () => {
    setAnchorEl(null);
  };
  
  const handleSignOut = async () => {
    // Use mock signOut from context
    await signOut();
    handleClose();
    // No need to navigate to auth in bypass mode
  };

  return (
    <Box 
      display="flex" 
      justifyContent="space-between" 
      p={2}
      sx={{
        backdropFilter: "blur(10px)",
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "15px",
        margin: "10px",
        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.25)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      {/* SEARCH BAR */}
      <Box
        display="flex"
        backgroundColor={colors.primary[400]}
        borderRadius="15px"
        sx={{
          boxShadow: "0 4px 15px 0 rgba(31, 38, 135, 0.25)",
          backdropFilter: "blur(4px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          overflow: "hidden",
        }}
      >
        <InputBase 
          sx={{ 
            ml: 2, 
            flex: 1,
            color: colors.grey[100],
            "& .MuiInputBase-input::placeholder": {
              color: colors.grey[300],
              opacity: 0.7,
            }
          }} 
          placeholder="Search..." 
        />
        <IconButton 
          type="button" 
          sx={{ 
            p: 1,
            color: colors.grey[100],
            "&:hover": {
              backgroundColor: colors.primary[500],
              color: colors.greenAccent[400],
            }
          }}
        >
          <SearchIcon />
        </IconButton>
      </Box>

      {/* ICONS */}
      <Box display="flex" alignItems="center">
        {isElectron && (
          <>
            <Chip
              icon={<DesktopWindowsIcon />}
              label="Desktop"
              size="small"
              variant="outlined"
              sx={{
                mr: 1,
                borderColor: colors.greenAccent[500],
                color: colors.greenAccent[500]
              }}
            />
          </>
        )}
        <FullscreenControl />
        
        <IconButton>
          <NotificationsOutlinedIcon />
        </IconButton>
        <IconButton>
          <SettingsOutlinedIcon />
        </IconButton>
        <IconButton onClick={handleClick}>
          <PersonOutlinedIcon />
        </IconButton>
        <Menu
          id="user-menu"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          MenuListProps={{
            'aria-labelledby': 'profile-button',
          }}
        >
          {user && (
            <MenuItem disabled>
              <Typography variant="body2">
                {user.email}
              </Typography>
            </MenuItem>
          )}
          <MenuItem onClick={handleSignOut}>
            <LogoutIcon sx={{ mr: 1, fontSize: '1rem' }} />
            <Typography>Sign Out</Typography>
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default Topbar;
