import { Box, IconButton, useTheme } from "@mui/material";
import { useContext } from "react";
import { ColorModeContext, tokens } from "../../theme";
import InputBase from "@mui/material/InputBase";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SearchIcon from "@mui/icons-material/Search";

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);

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
      <Box display="flex" gap="10px">
        <IconButton 
          onClick={colorMode.toggleColorMode}
          sx={{
            backgroundColor: colors.primary[400],
            color: colors.grey[100],
            borderRadius: "12px",
            boxShadow: "0 4px 15px 0 rgba(31, 38, 135, 0.25)",
            "&:hover": {
              backgroundColor: colors.primary[500],
              transform: "translateY(-2px)",
              boxShadow: "0 8px 25px 0 rgba(31, 38, 135, 0.4)",
            }
          }}
        >
          {theme.palette.mode === "dark" ? (
            <DarkModeOutlinedIcon />
          ) : (
            <LightModeOutlinedIcon />
          )}
        </IconButton>
        <IconButton
          sx={{
            backgroundColor: colors.primary[400],
            color: colors.grey[100],
            borderRadius: "12px",
            boxShadow: "0 4px 15px 0 rgba(31, 38, 135, 0.25)",
            "&:hover": {
              backgroundColor: colors.primary[500],
              transform: "translateY(-2px)",
              boxShadow: "0 8px 25px 0 rgba(31, 38, 135, 0.4)",
            }
          }}
        >
          <NotificationsOutlinedIcon />
        </IconButton>
        <IconButton
          sx={{
            backgroundColor: colors.primary[400],
            color: colors.grey[100],
            borderRadius: "12px",
            boxShadow: "0 4px 15px 0 rgba(31, 38, 135, 0.25)",
            "&:hover": {
              backgroundColor: colors.primary[500],
              transform: "translateY(-2px)",
              boxShadow: "0 8px 25px 0 rgba(31, 38, 135, 0.4)",
            }
          }}
        >
          <SettingsOutlinedIcon />
        </IconButton>
        <IconButton
          sx={{
            backgroundColor: colors.primary[400],
            color: colors.grey[100],
            borderRadius: "12px",
            boxShadow: "0 4px 15px 0 rgba(31, 38, 135, 0.25)",
            "&:hover": {
              backgroundColor: colors.primary[500],
              transform: "translateY(-2px)",
              boxShadow: "0 8px 25px 0 rgba(31, 38, 135, 0.4)",
            }
          }}
        >
          <PersonOutlinedIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Topbar;
