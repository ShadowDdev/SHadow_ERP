import { Typography, Box, useTheme } from "@mui/material";
import { tokens } from "../theme";

const Header = ({ title, subtitle }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  return (
    <Box mb="30px">
      <Typography
        variant="h2"
        color={colors.grey[100]}
        fontWeight="bold"
        sx={{ 
          m: "0 0 5px 0",
          background: `linear-gradient(135deg, ${colors.grey[100]} 0%, ${colors.greenAccent[300]} 100%)`,
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textShadow: `0 2px 4px rgba(0,0,0,0.1)`,
        }}
      >
        {title}
      </Typography>
      <Typography 
        variant="h5" 
        color={colors.greenAccent[400]}
        sx={{
          fontWeight: "500",
          opacity: 0.9,
        }}
      >
        {subtitle}
      </Typography>
    </Box>
  );
};

export default Header;
