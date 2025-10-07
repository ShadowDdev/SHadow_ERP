import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, TextField, Button, Card, CardContent, Grid, Divider, Alert, Snackbar, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, RadioGroup, Radio, FormControlLabel, Switch } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import QrCodeIcon from "@mui/icons-material/QrCode";
import { QRCodeCanvas } from "qrcode.react";
import JSZip from "jszip";
import { styled } from '@mui/material/styles';
import { keyframes } from '@mui/system';

// Animations
const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// Styled Components for game theme
const GameCard = styled(Card)(({ theme, colors }) => ({
  background: `linear-gradient(135deg, ${colors.primary[400]} 0%, ${colors.primary[500]} 100%)`,
  borderRadius: '12px',
  boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
  border: `1px solid ${colors.greenAccent[500]}`,
  margin: '10px 0',
  animation: `${fadeIn} 0.5s ease-out`,
  position: 'relative',
  overflow: 'hidden',
  '&:before': {
    content: '""',
    position: 'absolute',
    top: 0,
    right: 0,
    width: '100px',
    height: '100px',
    background: `linear-gradient(135deg, transparent 50%, ${colors.greenAccent[500]}20 50%)`,
    borderRadius: '0 0 0 100px',
  }
}));

const GameTextField = styled(TextField)(({ theme, colors }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    backgroundColor: colors.primary[400],
    '&:hover fieldset': {
      borderColor: colors.greenAccent[500],
    },
    '&.Mui-focused fieldset': {
      borderColor: colors.greenAccent[400],
      borderWidth: '2px',
    }
  },
  '& .MuiInputLabel-root': {
    color: colors.grey[100],
  },
  marginBottom: '16px',
}));

const GameButton = styled(Button)(({ theme, colors }) => ({
  borderRadius: '8px',
  padding: '8px 16px',
  background: `linear-gradient(135deg, ${colors.greenAccent[500]} 0%, ${colors.greenAccent[700]} 100%)`,
  color: '#111',
  fontWeight: 'bold',
  transition: 'all 0.3s',
  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
  '&:hover': {
    background: `linear-gradient(135deg, ${colors.greenAccent[400]} 0%, ${colors.greenAccent[600]} 100%)`,
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 12px rgba(0, 0, 0, 0.3)',
  },
  '&:active': {
    transform: 'translateY(1px)',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
  }
}));

const GameHeading = styled(Typography)(({ theme, colors }) => ({
  color: colors.greenAccent[500],
  fontWeight: 'bold',
  margin: '12px 0',
  textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)',
}));

const SerialNumber = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // State for model name, date and starting number inputs
  const [modelName, setModelName] = useState("");
  const [batchCount, setBatchCount] = useState(10);
  const [startingNumber, setStartingNumber] = useState(1);
  const [endNumber, setEndNumber] = useState(startingNumber + batchCount - 1);
  const [generatedSerials, setGeneratedSerials] = useState([]);
  const [useEndNumber, setUseEndNumber] = useState(false);
  const [generationHistory, setGenerationHistory] = useState(() => {
    const saved = localStorage.getItem("generationHistory");
    return saved ? JSON.parse(saved) : [];
  });
  
  // Dialog state for next-day options
  const [nextDayDialog, setNextDayDialog] = useState({
    open: false,
    lastNumber: 0,
    lastDate: "",
    continuationOption: "continue" // continue or custom
  });
  
  // State for maintaining a record of all generated serial numbers to ensure uniqueness
  const [allGeneratedSerials, setAllGeneratedSerials] = useState(() => {
    const saved = localStorage.getItem("allGeneratedSerials");
    return saved ? JSON.parse(saved) : {};
  });
  
  // State for tracking the last number used for each model
  const [modelSequenceTracker, setModelSequenceTracker] = useState(() => {
    const saved = localStorage.getItem("modelSequenceTracker");
    return saved ? JSON.parse(saved) : {};
  });
  
  // Notification state
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" // success, error, warning, info
  });
  
  // QR code related state
  const [showQRCodes, setShowQRCodes] = useState(false);
  const [qrCodeSize, setQRCodeSize] = useState(128);
  const qrCodesRef = useRef({}); // For storing QR code refs to download

  // Helper function to get current month key in format YYYY-MM
  const getCurrentMonthKey = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  // Save all generated serials to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("allGeneratedSerials", JSON.stringify(allGeneratedSerials));
  }, [allGeneratedSerials]);
  
  // Save model sequence tracker to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("modelSequenceTracker", JSON.stringify(modelSequenceTracker));
  }, [modelSequenceTracker]);
  
  // Save generation history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("generationHistory", JSON.stringify(generationHistory));
  }, [generationHistory]);
  
  // Check if we're starting a new day for this model and set starting number accordingly
  useEffect(() => {
    if (!modelName) return;
    
    // Always use uppercase model name for consistency
    const modelNameUpper = modelName.toUpperCase();
    const modelData = modelSequenceTracker[modelNameUpper];
    if (modelData) {
      const today = new Date().toLocaleDateString();
      
      // If last generation was on a different day, show dialog for continuation options
      if (modelData.lastDate !== today) {
        setNextDayDialog({
          open: true,
          lastNumber: modelData.lastNumber,
          lastDate: modelData.lastDate,
          continuationOption: "continue"
        });
      } else {
        // If same day, just continue from the last number
        setStartingNumber(modelData.lastNumber + 1);
      }
    } else {
      // First time using this model, start from 1
      setStartingNumber(1);
    }
  }, [modelName, modelSequenceTracker]);
  
  // Keep endNumber and batchCount in sync
  useEffect(() => {
    if (useEndNumber) {
      // When using endNumber, calculate the batch count
      const calculatedBatch = Math.max(0, endNumber - startingNumber + 1);
      setBatchCount(calculatedBatch);
    } else {
      // When using batchCount, calculate the end number
      setEndNumber(startingNumber + batchCount - 1);
    }
  }, [startingNumber, endNumber, batchCount, useEndNumber]);
  
  // Function to download serials as CSV
  const downloadSerials = (serials, filename) => {
    const csvContent = serials.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setNotification({
      open: true,
      message: "Serial numbers downloaded as CSV",
      severity: "success"
    });
  };
  
  // Download all serial numbers for a specific model and month
  const downloadMonthlySerials = (modelName, monthKey) => {
    if (!allGeneratedSerials[modelName] || !allGeneratedSerials[modelName][monthKey]) {
      return;
    }
    
    const serials = allGeneratedSerials[modelName][monthKey];
    const monthDate = new Date(monthKey + "-01");
    const monthName = monthDate.toLocaleString('default', { month: 'long' });
    const year = monthDate.getFullYear();
    
    const filename = `${modelName}-${monthName}-${year}`;
    downloadSerials(serials, filename);
  };
  
  // Export data to JSON file
  const exportDataAsJson = async (data, filename = "serial-data") => {
    // Check if running in Electron
    if (window.electron) {
      try {
        const defaultPath = `${filename}-${new Date().toISOString().slice(0, 10)}.json`;
        
        // Show save dialog
        const filePath = await window.electron.saveFileDialog({
          title: 'Save JSON File',
          defaultPath: defaultPath,
          filters: [{ name: 'JSON Files', extensions: ['json'] }]
        });
        
        if (filePath) {
          // Convert data to JSON string
          const jsonContent = JSON.stringify(data, null, 2);
          
          // Write file
          await window.electron.writeFile(filePath, jsonContent);
          
          // Try to show the file in folder (open file explorer to the location)
          try {
            console.log(`Opening location for file: ${filePath}`);
            if (window.electron.openContainingFolder) {
              await window.electron.openContainingFolder(filePath);
              console.log('File location opened successfully using openContainingFolder');
            } else if (window.electron.openInExplorer) {
              await window.electron.openInExplorer(filePath);
              console.log('File location opened successfully using openInExplorer');
            } else {
              console.warn('No file location opening methods available');
            }
          } catch (openError) {
            console.error(`Error opening file location: ${openError.message}`);
            // Continue execution even if showing the file fails
          }
          
          setNotification({
            open: true,
            message: `Data exported to ${filePath}`,
            severity: "success"
          });
        }
      } catch (error) {
        console.error("Error saving file:", error);
        setNotification({
          open: true,
          message: `Error exporting data: ${error.message}`,
          severity: "error"
        });
      }
    } else {
      // Fallback for browser environments
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setNotification({
        open: true,
        message: "JSON data exported",
        severity: "success"
      });
    }
  };
  
  // Generate QR codes for all serial numbers
  const generateQRCodes = () => {
    setShowQRCodes(true);
  };
  
  // Download all QR codes as a ZIP file
  const downloadQRCodesAsZip = async () => {
    if (generatedSerials.length === 0) return;
    
    const zip = new JSZip();
    const promises = [];
    
    // For each serial number
    generatedSerials.forEach((serial, index) => {
      // Get the canvas from ref
      const canvas = qrCodesRef.current[serial];
      
      if (canvas) {
        // Convert canvas to blob
        const promise = new Promise(resolve => {
          canvas.toBlob(blob => {
            // Add blob to zip
            zip.file(`${serial}.png`, blob);
            resolve();
          });
        });
        
        promises.push(promise);
      }
    });
    
    try {
      // Wait for all promises to resolve
      await Promise.all(promises);
      
      // Generate the zip file
      const content = await zip.generateAsync({ type: 'blob' });
      
      // Download the zip file
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${modelName}-qrcodes.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setNotification({
        open: true,
        message: "QR codes downloaded as ZIP",
        severity: "success"
      });
    } catch (error) {
      console.error("Error generating QR code ZIP:", error);
      setNotification({
        open: true,
        message: `Error generating QR code ZIP: ${error.message}`,
        severity: "error"
      });
    }
  };
  
  // Copy a single serial number to clipboard (keeping function for future reference)
  /*const copySerial = (serial) => {
    navigator.clipboard.writeText(serial);
    setNotification({
      open: true,
      message: `Copied: ${serial}`,
      severity: "success"
    });
  };*/
  
  // Copy all generated serial numbers to clipboard
  const copyAllSerials = () => {
    navigator.clipboard.writeText(generatedSerials.join('\n'));
    setNotification({
      open: true,
      message: `Copied ${generatedSerials.length} serial numbers to clipboard`,
      severity: "success"
    });
  };
  
  // Close the notification
  const handleCloseNotification = (event, reason) => {
    if (reason === 'clickaway') return;
    setNotification(prev => ({
      ...prev,
      open: false
    }));
  };
  
  // Handle model name change
  const handleModelNameChange = (event) => {
    const newModelName = event.target.value.toUpperCase();
    setModelName(newModelName);
  };
  
  // Handle batch count change
  const handleBatchCountChange = (event) => {
    const value = parseInt(event.target.value) || 0;
    setBatchCount(Math.max(1, value));
  };
  
  // Handle starting number change
  const handleStartingNumberChange = (event) => {
    const value = parseInt(event.target.value) || 1;
    setStartingNumber(Math.max(1, value));
  };
  
  // Handle end number change
  const handleEndNumberChange = (event) => {
    const value = parseInt(event.target.value) || startingNumber;
    setEndNumber(Math.max(startingNumber, value));
  };
  
  // Toggle between batch count and end number modes
  const handleUseEndNumberToggle = (event) => {
    setUseEndNumber(event.target.checked);
  };
  
  // Handle next day dialog radio selection
  const handleContinuationOptionChange = (event) => {
    setNextDayDialog(prev => ({
      ...prev,
      continuationOption: event.target.value
    }));
  };
  
  // Handle custom starting number change in next day dialog
  const handleCustomStartingNumberChange = (event) => {
    const value = parseInt(event.target.value) || 1;
    setNextDayDialog(prev => ({
      ...prev,
      customStartingNumber: value
    }));
  };
  
  // Handle closing the next day dialog
  const handleNextDayDialogClose = () => {
    if (nextDayDialog.continuationOption === "continue") {
      // Continue from the last number + 1
      setStartingNumber(nextDayDialog.lastNumber + 1);
    } else {
      // Use custom starting number if provided, otherwise use 1
      setStartingNumber(nextDayDialog.customStartingNumber || 1);
    }
    
    setNextDayDialog(prev => ({
      ...prev,
      open: false
    }));
  };
  
  // Define function to generate serial numbers
  const generateSerialNumbers = () => {
    if (!modelName) {
      setNotification({
        open: true,
        message: "Please enter a model name",
        severity: "error"
      });
      return;
    }

    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = String(today.getFullYear()).slice(-2);
    const dateStr = `${day}${month}${year}`;
    
    const newSerials = [];
    const end = useEndNumber ? endNumber : startingNumber + batchCount - 1;
    
    // Always ensure model name is in uppercase
    const modelNameUpper = modelName.toUpperCase();
    
    for (let i = startingNumber; i <= end; i++) {
      const serialNum = String(i).padStart(4, '0');
      const serialCode = `${modelNameUpper}-${dateStr}-${serialNum}`;
      newSerials.push(serialCode);
    }
    
    setGeneratedSerials(newSerials);
    
    // Track the last number generated for this model
    const lastNumber = end;
    const today_str = today.toLocaleDateString();
    
    setModelSequenceTracker(prev => ({
      ...prev,
      [modelNameUpper]: {
        lastNumber,
        lastDate: today_str
      }
    }));
    
    // Add to generation history (ensuring model name is uppercase)
    const historyItem = {
      modelName: modelNameUpper, // Use the uppercase version
      date: today.toISOString(),
      startingNumber,
      count: newSerials.length,
      serials: newSerials
    };
    
    setGenerationHistory(prev => [historyItem, ...prev]);
    
    // Save to allGeneratedSerials by month
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    setAllGeneratedSerials(prev => {
      const modelSerials = prev[modelNameUpper] || {};
      const monthSerials = modelSerials[monthKey] || [];
      
      return {
        ...prev,
        [modelNameUpper]: {
          ...modelSerials,
          [monthKey]: [...monthSerials, ...newSerials]
        }
      };
    });
    
    setNotification({
      open: true,
      message: `Generated ${newSerials.length} serial numbers`,
      severity: "success"
    });
  };
  
  // Main Serial Generator View
  return (
    <Box 
      sx={{ 
        minHeight: "100vh",
        backgroundColor: colors.primary[500],
        p: 4,
        width: "100%",
        background: `linear-gradient(135deg, ${colors.primary[600]} 0%, ${colors.primary[500]} 100%)`,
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
        {/* Header */}
        <Box sx={{ mb: 5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography 
              variant="h2" 
              color={colors.grey[100]} 
              fontWeight="bold"
              sx={{
                fontSize: "2.5rem",
                letterSpacing: "0.5px",
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)"
              }}
            >
              Serial Number Generator
            </Typography>
            <Typography 
              variant="body1" 
              color={colors.grey[300]} 
              sx={{ 
                mt: 1,
                fontSize: "1rem",
                letterSpacing: "0.5px",
                opacity: 0.8
              }}
            >
              Format: ModelName + Date(DDMMYY) + SequentialNumber(0001)
            </Typography>
          </Box>
        </Box>
        
        {/* Generator Card */}
        <Card 
          sx={{ 
            backgroundColor: colors.primary[400], 
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
            overflow: "hidden",
            border: `1px solid ${colors.primary[300]}`,
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ 
              p: 3, 
              borderBottom: `1px solid ${colors.primary[300]}`,
              background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
            }}>
              <Typography 
                variant="h4" 
                color={colors.blueAccent[300]} 
                fontWeight="bold" 
                sx={{ 
                  letterSpacing: "0.5px",
                }}
              >
                Generate Serial Numbers
              </Typography>
            </Box>
            
            <Box sx={{ p: 3 }}>
              <Grid container spacing={3}>
                {/* Model Name Input */}
                <Grid item xs={12} md={6} lg={4}>
                  <GameTextField
                    label="Model Name"
                    fullWidth
                    value={modelName}
                    onChange={handleModelNameChange}
                    colors={colors}
                    placeholder="Enter model name (e.g. G-MODEL1)"
                  />
                </Grid>
                
                {/* Batch Count / End Number Toggle */}
                <Grid item xs={12} md={6} lg={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={useEndNumber}
                        onChange={handleUseEndNumberToggle}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: colors.greenAccent[500],
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: colors.greenAccent[500],
                          },
                        }}
                      />
                    }
                    label={useEndNumber ? "Use End Number" : "Use Batch Count"}
                    sx={{ color: colors.grey[100], mb: 2 }}
                  />
                </Grid>
              </Grid>
              
              <Grid container spacing={3}>
                {/* Starting Number Input */}
                <Grid item xs={12} md={6} lg={4}>
                  <GameTextField
                    label="Starting Number"
                    type="number"
                    fullWidth
                    value={startingNumber}
                    onChange={handleStartingNumberChange}
                    colors={colors}
                    InputProps={{ inputProps: { min: 1 } }}
                  />
                </Grid>
                
                {/* Batch Count or End Number Input based on toggle */}
                <Grid item xs={12} md={6} lg={4}>
                  {useEndNumber ? (
                    <GameTextField
                      label="End Number"
                      type="number"
                      fullWidth
                      value={endNumber}
                      onChange={handleEndNumberChange}
                      colors={colors}
                      InputProps={{ inputProps: { min: startingNumber } }}
                    />
                  ) : (
                    <GameTextField
                      label="Batch Count"
                      type="number"
                      fullWidth
                      value={batchCount}
                      onChange={handleBatchCountChange}
                      colors={colors}
                      InputProps={{ inputProps: { min: 1 } }}
                    />
                  )}
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 3, display: "flex" }}>
                {/* Number Range Display */}
                <Typography 
                  variant="body2" 
                  color={colors.grey[300]} 
                  sx={{ mr: 2, alignSelf: "center" }}
                >
                  {useEndNumber
                    ? `Will generate ${batchCount} serial numbers from ${startingNumber} to ${endNumber}`
                    : `Will generate serial numbers from ${startingNumber} to ${startingNumber + batchCount - 1}`
                  }
                </Typography>
                
                {/* Generate Button */}
                <GameButton
                  variant="contained"
                  onClick={generateSerialNumbers}
                  colors={colors}
                  sx={{ ml: "auto" }}
                >
                  Generate Serial Numbers
                </GameButton>
              </Box>
            </Box>
          </CardContent>
        </Card>
        
        {/* Generated Serial Numbers Card */}
        {generatedSerials.length > 0 && (
          <Card 
            sx={{ 
              backgroundColor: colors.primary[400], 
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
              overflow: "hidden",
              border: `1px solid ${colors.primary[300]}`,
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ 
                p: 3, 
                borderBottom: `1px solid ${colors.primary[300]}`,
                background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <Typography 
                  variant="h4" 
                  color={colors.blueAccent[300]} 
                  fontWeight="bold" 
                  sx={{ 
                    letterSpacing: "0.5px",
                  }}
                >
                  Generated Serial Numbers
                </Typography>
                
                <Box>
                  <IconButton
                    onClick={copyAllSerials}
                    sx={{ color: colors.grey[100] }}
                    title="Copy all serial numbers"
                  >
                    <ContentCopyIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => downloadSerials(generatedSerials, `${modelName}-serials`)}
                    sx={{ color: colors.grey[100] }}
                    title="Download as CSV"
                  >
                    <FileDownloadIcon />
                  </IconButton>
                  <IconButton
                    onClick={generateQRCodes}
                    sx={{ color: colors.grey[100] }}
                    title="Generate QR codes"
                  >
                    <QrCodeIcon />
                  </IconButton>
                </Box>
              </Box>
              
              <Box sx={{ p: 3 }}>
                {/* List of generated serial numbers */}
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                      {/* First row with first 2 and last 2 serial numbers side by side */}
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'row', 
                        flexWrap: 'wrap',
                        gap: 2, 
                        width: '100%',
                        justifyContent: 'flex-start'
                      }}>
                        {/* First 2 serial numbers */}
                        {generatedSerials.slice(0, 2).map((serial, index) => (
                          <Box 
                            key={`first-${index}`}
                            sx={{ 
                              p: 2, 
                              backgroundColor: colors.primary[500],
                              borderRadius: "8px",
                              border: `1px solid ${colors.primary[300]}`,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              transition: "transform 0.2s",
                              flex: '1 1 auto',
                              minWidth: '230px',
                              maxWidth: 'calc(50% - 8px)',  // For side-by-side on most screens
                              "&:hover": {
                                transform: "translateY(-2px)",
                                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)"
                              }
                            }}
                          >
                            <Typography 
                              variant="body2" 
                              color={colors.grey[100]}
                              fontFamily="monospace"
                              sx={{ flexGrow: 1 }}
                            >
                              {serial}
                            </Typography>
                            <IconButton 
                              size="small" 
                              onClick={() => navigator.clipboard.writeText(serial)}
                              sx={{ ml: 1, color: colors.grey[100] }}
                              title="Copy to clipboard"
                            >
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ))}
                        
                        {/* Show last 2 serial numbers if there are more than 2 */}
                        {generatedSerials.length > 2 && generatedSerials.slice(-2).map((serial, index) => (
                          <Box 
                            key={`last-${index}`}
                            sx={{ 
                              p: 2, 
                              backgroundColor: colors.primary[500],
                              borderRadius: "8px",
                              border: `1px solid ${colors.primary[300]}`,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              transition: "transform 0.2s",
                              flex: '1 1 auto',
                              minWidth: '230px',
                              maxWidth: 'calc(50% - 8px)',  // For side-by-side on most screens
                              "&:hover": {
                                transform: "translateY(-2px)",
                                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)"
                              }
                            }}
                          >
                            <Typography 
                              variant="body2" 
                              color={colors.grey[100]}
                              fontFamily="monospace"
                              sx={{ flexGrow: 1 }}
                            >
                              {serial}
                            </Typography>
                            <IconButton 
                              size="small" 
                              onClick={() => navigator.clipboard.writeText(serial)}
                              sx={{ ml: 1, color: colors.grey[100] }}
                              title="Copy to clipboard"
                            >
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                      
                      {/* Show "more" indicator if there are more than 4 serials */}
                      {generatedSerials.length > 4 && (
                        <Box sx={{ 
                          textAlign: 'center', 
                          py: 2, 
                          color: colors.grey[300],
                          fontStyle: 'italic',
                          width: '100%'
                        }}>
                          <Typography variant="body2">
                            {`... ${generatedSerials.length - 4} more serial numbers ...`}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                </Grid>
                
                {/* QR codes section (conditionally shown) */}
                {showQRCodes && (
                  <Box sx={{ mt: 4 }}>
                    <Box sx={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center",
                      mb: 2
                    }}>
                      <Typography 
                        variant="h5" 
                        color={colors.blueAccent[300]} 
                        fontWeight="bold"
                      >
                        QR Codes
                      </Typography>
                      
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={downloadQRCodesAsZip}
                        sx={{
                          backgroundColor: colors.blueAccent[700],
                          color: colors.grey[100],
                          '&:hover': {
                            backgroundColor: colors.blueAccent[600]
                          }
                        }}
                      >
                        Download All QR Codes
                      </Button>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      {/* QR codes container with side-by-side layout */}
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'row', 
                        flexWrap: 'wrap',
                        gap: 2,
                        justifyContent: 'flex-start' 
                      }}>
                        {/* Show first 2 QR codes side by side */}
                        {generatedSerials.slice(0, 2).map((serial, index) => (
                          <Box 
                            key={`qr-first-${index}`}
                            sx={{ 
                              p: 2, 
                              backgroundColor: colors.primary[500],
                              borderRadius: "8px",
                              border: `1px solid ${colors.primary[300]}`,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 1,
                              flex: '1 1 auto',
                              minWidth: '160px',
                              maxWidth: 'calc(25% - 8px)'  // For side-by-side on most screens
                            }}
                          >
                            <QRCodeCanvas
                              value={serial}
                              size={qrCodeSize}
                              bgColor="#ffffff"
                              fgColor="#000000"
                              level="H"
                              includeMargin={true}
                              ref={(el) => el && (qrCodesRef.current[serial] = el)}
                            />
                            <Typography 
                              variant="caption" 
                              color={colors.grey[300]}
                              textAlign="center"
                              sx={{ 
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                width: "100%",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {serial}
                            </Typography>
                          </Box>
                        ))}

                        {/* Show last 2 QR codes side by side if there are more than 2 */}
                        {generatedSerials.length > 2 && generatedSerials.slice(-2).map((serial, index) => (
                          <Box 
                            key={`qr-last-${index}`}
                            sx={{ 
                              p: 2, 
                              backgroundColor: colors.primary[500],
                              borderRadius: "8px",
                              border: `1px solid ${colors.primary[300]}`,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 1,
                              flex: '1 1 auto',
                              minWidth: '160px',
                              maxWidth: 'calc(25% - 8px)'  // For side-by-side on most screens
                            }}
                          >
                            <QRCodeCanvas 
                              value={serial}
                              size={qrCodeSize}
                              id={`qr-${index}`}
                              ref={ref => { qrCodesRef.current[serial] = ref; }}
                              style={{ 
                                backgroundColor: "#fff",
                                padding: "8px",
                                borderRadius: "4px"
                              }}
                            />
                            <Typography 
                              variant="caption" 
                              color={colors.grey[300]}
                              textAlign="center"
                              sx={{ 
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                width: "100%",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {serial}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      
                      {/* Show "more" indicator if there are more than 4 QR codes */}
                      {generatedSerials.length > 4 && (
                        <Box sx={{ 
                          textAlign: 'center', 
                          py: 2, 
                          color: colors.grey[300],
                          fontStyle: 'italic',
                          width: '100%'
                        }}>
                          <Typography variant="body2">
                            {`... ${generatedSerials.length - 4} more QR codes ...`}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        )}
        
        {/* Generation History Card */}
        {generationHistory.length > 0 && (
          <Card 
            sx={{ 
              backgroundColor: colors.primary[400], 
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
              overflow: "hidden",
              border: `1px solid ${colors.primary[300]}`,
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ 
                p: 3, 
                borderBottom: `1px solid ${colors.primary[300]}`,
                background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
              }}>
                <Typography 
                  variant="h4" 
                  color={colors.blueAccent[300]} 
                  fontWeight="bold" 
                  sx={{ 
                    letterSpacing: "0.5px",
                  }}
                >
                  Generation History
                </Typography>
              </Box>
              
              <Box sx={{ p: 3 }}>
                {/* List of generation history - Limited to latest 5 */}
                <Grid container spacing={2}>
                  {generationHistory.slice(0, 5).map((item, index) => (
                    <Grid item xs={12} key={index}>
                      <Box 
                        sx={{ 
                          p: 2, 
                          backgroundColor: colors.primary[500],
                          borderRadius: "8px",
                          border: `1px solid ${colors.primary[300]}`,
                        }}
                      >
                        <Box sx={{ 
                          display: "flex", 
                          justifyContent: "space-between",
                          alignItems: "center", 
                          mb: 1
                        }}>
                          <Typography 
                            variant="h6" 
                            color={colors.grey[100]}
                          >
                            {item.modelName.toUpperCase()}
                          </Typography>
                          
                          <Typography 
                            variant="body2" 
                            color={colors.grey[300]}
                          >
                            {new Date(item.date).toLocaleString()}
                          </Typography>
                        </Box>
                        
                        <Typography 
                          variant="body2" 
                          color={colors.grey[300]}
                          mb={1}
                        >
                          Range: {item.startingNumber} to {item.startingNumber + item.count - 1} ({item.count} serials)
                        </Typography>
                        
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            size="small"
                            startIcon={<ContentCopyIcon />}
                            onClick={() => navigator.clipboard.writeText(item.serials.join('\n'))}
                            sx={{
                              backgroundColor: colors.primary[400],
                              color: colors.grey[100],
                              '&:hover': {
                                backgroundColor: colors.primary[300]
                              }
                            }}
                          >
                            Copy
                          </Button>
                          <Button
                            size="small"
                            startIcon={<SaveAltIcon />}
                            onClick={() => downloadSerials(item.serials, `${item.modelName}-${item.startingNumber}-${item.startingNumber + item.count - 1}`)}
                            sx={{
                              backgroundColor: colors.primary[400],
                              color: colors.grey[100],
                              '&:hover': {
                                backgroundColor: colors.primary[300]
                              }
                            }}
                          >
                            Download
                          </Button>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        )}
        
        {/* Model Series Count Summary */}
        {Object.keys(allGeneratedSerials).length > 0 && (
          <Card 
            sx={{ 
              backgroundColor: colors.primary[400], 
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
              overflow: "hidden",
              border: `1px solid ${colors.primary[300]}`,
              mt: 3,
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ 
                p: 3, 
                borderBottom: `1px solid ${colors.primary[300]}`,
                background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
              }}>
                <Typography 
                  variant="h4" 
                  color={colors.blueAccent[300]} 
                  fontWeight="bold" 
                  sx={{ letterSpacing: "0.5px" }}
                >
                  Total Series Generated
                </Typography>
              </Box>
              
              <Box sx={{ p: 3 }}>
                <Grid container spacing={2}>
                  {Object.entries(allGeneratedSerials).map(([model, monthData], index) => {
                    // Calculate total count across all months
                    let totalCount = 0;
                    Object.values(monthData).forEach(serials => {
                      totalCount += serials.length;
                    });
                    
                    return (
                      <Grid item xs={12} sm={6} md={4} key={index}>
                        <Box 
                          sx={{ 
                            p: 2, 
                            backgroundColor: colors.primary[500],
                            borderRadius: "8px",
                            border: `1px solid ${colors.primary[300]}`,
                            display: "flex",
                            flexDirection: "column",
                            height: "100%",
                          }}
                        >
                          <Typography 
                            variant="h6" 
                            color={colors.grey[100]}
                            sx={{ mb: 1 }}
                          >
                            {model.toUpperCase()}
                          </Typography>
                          
                          <Typography 
                            variant="h3" 
                            color={colors.greenAccent[400]}
                            sx={{ 
                              fontWeight: "bold",
                              textAlign: "center",
                              my: 2
                            }}
                          >
                            {totalCount}
                          </Typography>
                          
                          <Typography 
                            variant="body2" 
                            color={colors.grey[300]}
                            sx={{ 
                              textAlign: "center",
                              mt: "auto"
                            }}
                          >
                            Total Series Generated
                          </Typography>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>
      
      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
      
      {/* Next Day Dialog */}
      <Dialog
        open={nextDayDialog.open}
        onClose={handleNextDayDialogClose}
        aria-labelledby="next-day-dialog-title"
        PaperProps={{
          sx: {
            backgroundColor: colors.primary[500],
            color: colors.grey[100],
            borderRadius: "12px"
          }
        }}
      >
        <DialogTitle id="next-day-dialog-title" sx={{ color: colors.blueAccent[300] }}>
          Continuing Production
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            The last serial number for model "{modelName}" was {nextDayDialog.lastNumber} on {nextDayDialog.lastDate}.
          </Typography>
          <Typography variant="body1" paragraph>
            How would you like to continue?
          </Typography>
          <RadioGroup
            value={nextDayDialog.continuationOption}
            onChange={handleContinuationOptionChange}
          >
            <FormControlLabel
              value="continue"
              control={<Radio sx={{ color: colors.grey[100], '&.Mui-checked': { color: colors.greenAccent[500] } }} />}
              label={`Continue from ${nextDayDialog.lastNumber + 1}`}
            />
            <FormControlLabel
              value="custom"
              control={<Radio sx={{ color: colors.grey[100], '&.Mui-checked': { color: colors.greenAccent[500] } }} />}
              label="Start from custom number"
            />
          </RadioGroup>
          
          {nextDayDialog.continuationOption === "custom" && (
            <TextField
              label="Custom starting number"
              type="number"
              fullWidth
              margin="normal"
              value={nextDayDialog.customStartingNumber || ""}
              onChange={handleCustomStartingNumberChange}
              InputProps={{ inputProps: { min: 1 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: colors.grey[400],
                  },
                  '&:hover fieldset': {
                    borderColor: colors.grey[300],
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: colors.greenAccent[500],
                  },
                },
                '& .MuiInputLabel-root': {
                  color: colors.grey[300],
                },
                '& .MuiInput-input': {
                  color: colors.grey[100],
                },
              }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleNextDayDialogClose}
            sx={{
              backgroundColor: colors.blueAccent[700],
              color: colors.grey[100],
              '&:hover': {
                backgroundColor: colors.blueAccent[700]
              }
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SerialNumber;