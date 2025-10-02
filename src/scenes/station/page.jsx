
import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, Card, CardContent, Grid, TextField, Button, Snackbar, Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import { useDailyTargets } from "../../data/useDailyTargets";

const Station = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" // success, error, warning, info
  });
  
  // Handle closing the notification
  const handleCloseNotification = () => {
    setNotification({...notification, open: false});
  };
  
  // Sample data for production stages
  const [stageData, setStageData] = useState({
    target: 80,
    stages: [
      {
        name: "STAGE 1",
        done: 150

      },
      {
        name: "STAGE 2",
        done: 150


      },
      {
        name: "FINAL STAGE",
        done: 37
      },
      {
        name: "REWORK STAGE",
        done: 0

      }
    ]
  });
  
  // Function to calculate gradient color based on percentage achieved
  const getProgressColor = (done, target, stageName = "") => {
    // For rework stage, use opposite logic (lower is better)
    if (stageName.toLowerCase().includes('rework')) {
      return getReworkProgressColor(done, target);
    }
    
    const percentage = (done / target) * 100;
    
    if (percentage <= 50) {
      // Red to Orange gradient (0% to 50%)
      const ratio = percentage / 50;
      const red = 255;
      const green = Math.round(165 * ratio); // 0 to 165 (orange green component)
      const blue = 0;
      return `rgb(${red}, ${green}, ${blue})`;
    } else if (percentage <= 100) {
      // Orange to Green gradient (50% to 100%)
      const ratio = (percentage - 50) / 50;
      const red = Math.round(255 - (255 * ratio)); // 255 to 0
      const green = Math.round(165 + (90 * ratio)); // 165 to 255
      const blue = 0;
      return `rgb(${red}, ${green}, ${blue})`;
    } else {
      // Above 100% - Pure Green
      return 'rgb(0, 255, 0)';
    }
  };

  // Function for rework stage color (opposite logic - lower is better)
  const getReworkProgressColor = (done, maxRework = 20) => {
    // Define a reasonable max rework threshold (e.g., 20 units)
    const percentage = Math.min((done / maxRework) * 100, 100);
    
    if (percentage <= 25) {
      // Green for low rework (0% to 25%)
      return 'rgb(0, 255, 0)';
    } else if (percentage <= 50) {
      // Green to Orange gradient (25% to 50%)
      const ratio = (percentage - 25) / 25;
      const red = Math.round(255 * ratio);
      const green = 255;
      const blue = 0;
      return `rgb(${red}, ${green}, ${blue})`;
    } else if (percentage <= 75) {
      // Orange to Red gradient (50% to 75%)
      const ratio = (percentage - 50) / 25;
      const red = 255;
      const green = Math.round(165 - (165 * ratio)); // 165 to 0
      const blue = 0;
      return `rgb(${red}, ${green}, ${blue})`;
    } else {
      // Red for high rework (75% to 100%)
      return 'rgb(255, 0, 0)';
    }
  };
  
  // Function has been removed as it's no longer used in the new design
  
  // Handle scan input
  const [scanInput, setScanInput] = useState("");
  const inputRef = useRef(null);

  // Auto focus and maintain focus
  useEffect(() => {
    // Focus on mount
    if (inputRef.current) {
      inputRef.current.focus();
    }

    // Add event listeners to maintain focus
    const handleClickOutside = () => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    };

    const handleFocusLoss = () => {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 10);
    };

    // Add focus check interval
    const focusInterval = setInterval(() => {
      if (document.activeElement !== inputRef.current && inputRef.current) {
        inputRef.current.focus();
      }
    }, 500);

    // Event listeners
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('blur', handleFocusLoss);
    window.addEventListener('focus', handleFocusLoss);

    // Cleanup
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('blur', handleFocusLoss);
      window.removeEventListener('focus', handleFocusLoss);
      clearInterval(focusInterval);
    };
  }, []);

  const handleScanInputChange = (e) => {
    setScanInput(e.target.value);
  };

  const handleScanSubmit = (e) => {
    if (e.key === 'Enter' && scanInput.trim()) {
      processSubmit();
    }
  };

  const handleButtonSubmit = () => {
    if (scanInput.trim()) {
      processSubmit();
    }
  };

  // Use the daily targets hook
  const { updateStageAchievement } = useDailyTargets();

  const processSubmit = () => {
    // Process scan with format prefix*serialNumber
    console.log("Processing scan:", scanInput);
    
    // Parse the input to get prefix and serial number
    const scanParts = scanInput.split('*');
    
    if (scanParts.length === 2) {
      const prefix = scanParts[0].toUpperCase();
      const serialNumber = scanParts[1];
      
      // Update the appropriate stage based on prefix
      // Map prefixes to stage indices (0-based array index) and stage IDs
      const prefixToStageMap = {
        'S1': { index: 0, stageId: 1 }, // STAGE 1
        'S2': { index: 1, stageId: 2 }, // STAGE 2
        'FS': { index: 2, stageId: 3 }, // FINAL STAGE
        'RW': { index: 3, stageId: 4 }  // REWORK STAGE
      };
      
      if (prefixToStageMap.hasOwnProperty(prefix)) {
        const { index, stageId } = prefixToStageMap[prefix];
        
        // Create a copy of the current stage data
        const updatedStageData = { ...stageData };
        // Increment the count for the specific stage
        updatedStageData.stages[index].done += 1;
        
        // Update state with the new data
        setStageData(updatedStageData);
        
        // Update daily target achievement
        updateStageAchievement(stageId);
        
        // Show success notification
        setNotification({
          open: true,
          message: `Updated ${updatedStageData.stages[index].name} with serial ${serialNumber}`,
          severity: "success"
        });
      } else {
        // Invalid prefix
        console.error(`Unknown prefix: ${prefix}. Valid prefixes are: ${Object.keys(prefixToStageMap).join(', ')}`);
        setNotification({
          open: true,
          message: `Unknown prefix: ${prefix}. Valid prefixes are: ${Object.keys(prefixToStageMap).join(', ')}`,
          severity: "error"
        });
      }
    } else {
      // Invalid format
      console.error("Invalid scan format. Expected format: prefix*serialNumber");
      setNotification({
        open: true,
        message: "Invalid scan format. Expected format: prefix*serialNumber",
        severity: "error"
      });
    }
    
    // Clear input field
    setScanInput("");
    
    // Refocus the input field
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 10);
  };

  return (
    <Box 
      sx={{ 
        minHeight: "100vh",
        backgroundColor: colors.primary[500],
        p: 4,
        width: "100%"
      }}
    >
      {/* Main content area */}
      <Box 
        sx={{ 
          maxWidth: "1400px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 4
        }}
      >
        {/* Today's Target Achievement Card removed as requested */}
        {/* Input Field */}
        <Card 
          sx={{ 
            backgroundColor: colors.primary[400], 
            border: `2px solid ${colors.grey[700]}`,
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)"
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ marginBottom: "10px" }}>
              <Typography variant="h5" color={colors.greenAccent[400]} fontWeight="bold">
                Scanner Instructions
              </Typography>
              <Typography variant="body1" color={colors.grey[300]}>
                Scan format: <strong>prefix*serialNumber</strong> (example: S1*1234567)
              </Typography>
              <Box sx={{ 
                display: "flex", 
                flexWrap: "wrap", 
                gap: 2, 
                mt: 1,
                mb: 2,
                backgroundColor: colors.primary[500],
                p: 1,
                borderRadius: "4px"
              }}>
                <Typography variant="body2" color={colors.grey[100]}>
                  <strong>S1*</strong> = Stage 1
                </Typography>
                <Typography variant="body2" color={colors.grey[100]}>
                  <strong>S2*</strong> = Stage 2
                </Typography>
                <Typography variant="body2" color={colors.grey[100]}>
                  <strong>FS*</strong> = Final Stage
                </Typography>
                <Typography variant="body2" color={colors.grey[100]}>
                  <strong>RW*</strong> = Rework Stage
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                fullWidth
                variant="outlined"
                value={scanInput}
                onChange={handleScanInputChange}
                onKeyDown={handleScanSubmit}
                placeholder="Scan or enter code here..."
                autoFocus
                inputRef={inputRef}
                InputProps={{
                  sx: {
                    backgroundColor: colors.primary[500],
                    color: colors.grey[100],
                    fontSize: "1.5rem",
                    height: "70px",
                    borderRadius: "8px",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[600],
                      borderWidth: "2px"
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.blueAccent[400]
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.blueAccent[300],
                      borderWidth: "2px"
                    }
                  }
                }}
              />
              <Button
                variant="contained"
                onClick={handleButtonSubmit}
                disabled={!scanInput.trim()}
                sx={{
                  minWidth: "120px",
                  height: "70px",
                  fontSize: "1.2rem",
                  fontWeight: "bold",
                  borderRadius: "8px",
                  backgroundColor: colors.blueAccent[600],
                  color: colors.grey[100],
                  "&:hover": {
                    backgroundColor: colors.blueAccent[700]
                  },
                  "&.Mui-disabled": {
                    backgroundColor: colors.grey[700],
                    color: colors.grey[500]
                  }
                }}
              >
                SUBMIT
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Today's Target */}
        <Box 
          sx={{ 
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "120px",
            py: 4
          }}
        >
          <Box 
            sx={{ 
              px: 6,
              py: 2,
              border: `2px solid ${colors.blueAccent[400]}`,
              borderRadius: "8px"
            }}
          >
            <Typography 
              variant="h2" 
              fontWeight="bold" 
              color={colors.grey[100]} 
              textAlign="center"
              sx={{ 
                textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
                letterSpacing: "2px"
              }}
            >
              TARGET: {stageData.target} UNITS
            </Typography>
          </Box>
        </Box>

        {/* Production Stages */}
        <Grid container spacing={3}>
          {stageData.stages.map((stage, index) => {
            const isRework = stage.name.toLowerCase().includes('rework');
            const borderColor = getProgressColor(stage.done, stageData.target, stage.name);
            const percentage = Math.round((stage.done / stageData.target) * 100);
            
            return (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card 
                sx={{ 
                  backgroundColor: colors.primary[500],
                  border: `2px solid ${borderColor}`,
                  borderRadius: "12px",
                  boxShadow: `0 8px 32px ${borderColor}40`,
                  height: "260px",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: `0 12px 40px ${borderColor}60`
                  },
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                {/* Stage Title */}
                <Box
                  sx={{
                    backgroundColor: colors.primary[400],
                    p: 1.5,
                    borderBottom: `1px solid ${colors.grey[700]}`
                  }}
                >
                  <Typography 
                    variant="h4" 
                    fontWeight="bold" 
                    color={colors.grey[100]}
                    sx={{ 
                      textAlign: "center",
                    }}
                  >
                    {stage.name}
                  </Typography>
                </Box>
                
                <Box 
                  sx={{ 
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    p: 2
                  }}
                >
                  {/* Large Number Display */}
                  <Typography 
                    variant="h1" 
                    fontWeight="bold" 
                    color={colors.grey[100]}
                    sx={{ 
                      fontSize: "5rem",
                      textAlign: "center",
                      mb: 3
                    }}
                  >
                    {stage.done}
                  </Typography>
                </Box>
                
                {/* Bottom Info Section */}
                <Box sx={{ p: 2, pt: 0 }}>
                  {/* Target Display */}
                  <Box sx={{ 
                    display: "flex", 
                    justifyContent: "space-between",
                    alignItems: "center", 
                    mb: 1 
                  }}>
                    <Typography variant="body2" sx={{ color: colors.grey[300] }}>
                      Target: {stageData.target}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      fontWeight="bold" 
                      sx={{ color: borderColor }}
                    >
                      {isRework ? `${stage.done} items` : `${percentage}%`}
                    </Typography>
                  </Box>
                  
                  {/* Progress Bar */}
                  <Box 
                    sx={{ 
                      height: "6px",
                      backgroundColor: colors.grey[700],
                      borderRadius: "3px",
                      position: "relative",
                      overflow: "hidden"
                    }}
                  >
                    <Box 
                      sx={{ 
                        position: "absolute",
                        top: 0,
                        left: 0,
                        height: "100%",
                        width: isRework ? 
                          // For rework, we show less filled when there are fewer items
                          `${Math.min((stage.done / 20) * 100, 100)}%` : 
                          `${Math.min(percentage, 100)}%`,
                        backgroundColor: borderColor,
                        borderRadius: "3px",
                        transition: "width 0.5s ease-in-out"
                      }}
                    />
                  </Box>
                </Box>
              </Card>
            </Grid>
            );
          })}
        </Grid>
      </Box>
      
      {/* Notification Snackbar */}
      <Snackbar 
        open={notification.open} 
        autoHideDuration={4000} 
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity} 
          sx={{ 
            width: '100%',
            fontWeight: 'bold',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Station;
