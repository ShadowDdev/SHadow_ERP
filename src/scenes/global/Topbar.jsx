import { Box, IconButton, useTheme, Chip } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { ColorModeContext, tokens } from "../../theme";
import InputBase from "@mui/material/InputBase";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SearchIcon from "@mui/icons-material/Search";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import FullscreenControl from "../../components/FullscreenControl";

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const [isElectron, setIsElectron] = useState(false);
  
  useEffect(() => {
    // Check if running in Electron
    setIsElectron(window.electron !== undefined);
  }, []);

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
        <IconButton>
          <PersonOutlinedIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Topbar;
