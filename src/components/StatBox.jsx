import { Box, Typography, useTheme } from "@mui/material";
import { tokens } from "../theme";
import ProgressCircle from "./ProgressCircle";

const StatBox = ({ title, subtitle, icon, progress, increase }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <Box width="100%" m="0 30px">
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Box 
            sx={{
              backgroundColor: colors.greenAccent[500],
              borderRadius: "12px",
              padding: "8px",
              display: "inline-flex",
              marginBottom: "10px",
              boxShadow: `0 4px 15px 0 rgba(76, 206, 172, 0.35)`,
              background: `linear-gradient(135deg, ${colors.greenAccent[500]} 0%, ${colors.greenAccent[400]} 100%)`,
            }}
          >
            {icon}
          </Box>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{ 
              color: colors.grey[100],
              background: `linear-gradient(135deg, ${colors.grey[100]} 0%, ${colors.grey[300]} 100%)`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {title}
          </Typography>
        </Box>
        <Box>
          <ProgressCircle progress={progress} />
        </Box>
      </Box>
      <Box display="flex" justifyContent="space-between" mt="10px">
        <Typography 
          variant="h5" 
          sx={{ 
            color: colors.greenAccent[500],
            fontWeight: "500",
          }}
        >
          {subtitle}
        </Typography>
        <Typography
          variant="h5"
          fontStyle="italic"
          sx={{ 
            color: colors.greenAccent[400],
            fontWeight: "600",
            background: `linear-gradient(135deg, ${colors.greenAccent[400]} 0%, ${colors.greenAccent[300]} 100%)`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {increase}
        </Typography>
      </Box>
    </Box>
  );
};

export default StatBox;
