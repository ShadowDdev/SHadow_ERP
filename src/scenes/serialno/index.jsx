import React, { useState, useEffect } from "react";
import { Box, Typography, TextField, Button, Card, CardContent, Grid, Divider, Alert, Snackbar, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, RadioGroup, Radio, FormControlLabel } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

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
    
    const modelData = modelSequenceTracker[modelName];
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
      // When using batchCount, calculate the endNumber
      setEndNumber(startingNumber + batchCount - 1);
    }
  }, [startingNumber, batchCount, endNumber, useEndNumber]);
  
  // Verify statistics when component loads or generation history changes
  useEffect(() => {
    // Ensure statistics match generation history
    const stats = {};
    
    generationHistory.forEach(item => {
      const generationDate = new Date(item.timestamp);
      const year = generationDate.getFullYear();
      const month = String(generationDate.getMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${month}`;
      
      if (!stats[item.modelName]) {
        stats[item.modelName] = {};
      }
      
      if (!stats[item.modelName][monthKey]) {
        stats[item.modelName][monthKey] = [];
      }
      
      stats[item.modelName][monthKey] = [...stats[item.modelName][monthKey], ...item.serials];
    });
    
    setAllGeneratedSerials(stats);
  }, [generationHistory]);
  
  // Generate a serial number in format modelname<ddmmyy><0001>
  const generateUniqueSerialNumber = (index) => {
    // Get current date in ddmmyy format
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = String(now.getFullYear()).slice(-2); // Get only last 2 digits of the year
    const dateStr = `${day}${month}${year}`;
    
    // Calculate the serial number by adding index to starting number
    const serialNum = startingNumber + index;
    // Pad with zeros to make it 4 digits
    const paddedNum = String(serialNum).padStart(4, '0');
    
    // Combine all parts to create the serial number
    const serial = `${modelName}${dateStr}${paddedNum}`;
    
    return serial;
  };
  
  // Generate a batch of serial numbers
  const generateSerialNumbers = () => {
    // Validate model name is provided
    if (!modelName || modelName.trim() === "") {
      setNotification({
        open: true,
        message: "Model name is required",
        severity: "error"
      });
      return;
    }

    // Validate based on the input mode (batch count or end number)
    if (useEndNumber) {
      if (endNumber <= startingNumber) {
        setNotification({
          open: true,
          message: "End number must be greater than starting number",
          severity: "error"
        });
        return;
      }

      if (endNumber - startingNumber + 1 > 1000) {
        setNotification({
          open: true,
          message: "Cannot generate more than 1000 serial numbers at once",
          severity: "error"
        });
        return;
      }
    } else {
      if (batchCount <= 0 || batchCount > 1000) {
        setNotification({
          open: true,
          message: "Please enter a batch count between 1 and 1000",
          severity: "error"
        });
        return;
      }
    }

    // Validate starting number to ensure it's a positive integer
    if (startingNumber <= 0 || !Number.isInteger(startingNumber)) {
      setNotification({
        open: true,
        message: "Starting number must be a positive integer",
        severity: "error"
      });
      return;
    }
    
    // Get current date for tracking
    const today = new Date();
    
    // Prepare array for generated serials
    const serials = [];
    
    // Generate unique serial numbers
    for (let i = 0; i < batchCount; i++) {
      const serial = generateUniqueSerialNumber(i);
      
      // Check if this serial already exists for this model across all months
      let isDuplicate = false;
      if (allGeneratedSerials[modelName]) {
        // Check all months for this model
        Object.values(allGeneratedSerials[modelName]).forEach(monthSerials => {
          if (monthSerials.includes(serial)) {
            isDuplicate = true;
          }
        });
      }
      
      if (isDuplicate) {
        continue; // Skip this duplicate
      }
      
      serials.push(serial);
    }
    
    // Update the generated serials state
    setGeneratedSerials(serials);
    
    // Save to history with timestamp
    const timestamp = new Date().toLocaleString();
    const historyItem = {
      timestamp,
      modelName,
      startingNumber,
      count: serials.length,
      serials
    };
    
    const updatedHistory = [historyItem, ...generationHistory];
    setGenerationHistory(updatedHistory);
    
    // Save immediately to localStorage for persistence
    localStorage.setItem("generationHistory", JSON.stringify(updatedHistory));
    
    // Update allGeneratedSerials to maintain uniqueness and ensure stats are correct
    setAllGeneratedSerials(prev => {
      const updated = { ...prev };
      const monthKey = getCurrentMonthKey();
      
      // Create model entry if it doesn't exist
      if (!updated[modelName]) {
        updated[modelName] = {};
      }
      
      // Create month entry if it doesn't exist
      if (!updated[modelName][monthKey]) {
        updated[modelName][monthKey] = [];
      }
      
      // Add serials to this month's data
      updated[modelName][monthKey] = [...updated[modelName][monthKey], ...serials];
      
      // Save immediately to localStorage for persistence
      localStorage.setItem("allGeneratedSerials", JSON.stringify(updated));
      
      return updated;
    });
    
    // Update the model sequence tracker
    setModelSequenceTracker(prev => {
      const lastNumber = startingNumber + batchCount - 1;
      return {
        ...prev,
        [modelName]: {
          lastNumber: lastNumber,
          lastDate: today.toLocaleDateString()
        }
      };
    });
    
    setNotification({
      open: true,
      message: `Successfully generated ${serials.length} serial numbers`,
      severity: "success"
    });
  };
  
  // Copy all generated serial numbers to clipboard
  const copyToClipboard = (text, customMessage = null) => {
    navigator.clipboard.writeText(text).then(() => {
      setNotification({
        open: true,
        message: customMessage || "Copied to clipboard",
        severity: "success"
      });
    });
  };
  
  // Download generated serial numbers as a CSV file
  const downloadSerials = (serials, filename = "serial-numbers") => {
    const csvContent = serials.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    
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
  const exportDataAsJson = (data, filename = "serial-data") => {
    const jsonContent = JSON.stringify(data, null, 2); // Pretty print with 2-space indentation
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}-${new Date().toISOString().slice(0, 10)}.json`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setNotification({
      open: true,
      message: "Data exported as JSON file",
      severity: "success"
    });
  };
  
  // Export all locally saved data to a JSON file
  const exportAllDataAsJson = () => {
    const allData = {
      allGeneratedSerials,
      modelSequenceTracker,
      generationHistory
    };
    
    exportDataAsJson(allData, "serial-numbers-data");
  };
  
  // Export model data to JSON file
  const exportModelDataAsJson = (modelName) => {
    if (!allGeneratedSerials[modelName]) {
      return;
    }
    
    const modelData = {
      serialNumbers: allGeneratedSerials[modelName],
      sequenceInfo: modelSequenceTracker[modelName],
      history: generationHistory.filter(item => item.modelName === modelName)
    };
    
    exportDataAsJson(modelData, `${modelName}-data`);
  };
  
  // Handle closing the notification
  const handleCloseNotification = () => {
    setNotification({...notification, open: false});
  };
  
  // Handle next day dialog selection
  const handleNextDayOptionChange = (event) => {
    setNextDayDialog(prev => ({
      ...prev,
      continuationOption: event.target.value
    }));
  };
  
  // This section intentionally left empty after removing unused function
  
  // Handle dialog close and apply the selected option
  const handleNextDayDialogClose = () => {
    if (nextDayDialog.continuationOption === "continue") {
      // Continue from the last number
      setStartingNumber(nextDayDialog.lastNumber + 1);
    } else {
      // Custom starting number was already set by the user
    }
    
    setNextDayDialog(prev => ({
      ...prev,
      open: false
    }));
  };
  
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
        <Box sx={{ mb: 5, textAlign: "left" }}>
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
            
            <Box sx={{ p: 4 }}>
              <Grid container spacing={3}>
                {/* Model Name Input */}
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" sx={{ mb: 1, color: colors.grey[200], fontWeight: "500" }}>
                    Model Name <span style={{ color: colors.redAccent[500] }}>*</span>
                  </Typography>
                  <TextField
                    fullWidth
                    required
                    variant="outlined"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value.toUpperCase())}
                    placeholder="Enter model name"
                    InputProps={{
                      sx: {
                        backgroundColor: colors.primary[500],
                        color: colors.grey[100],
                        height: "56px",
                        fontSize: "1.1rem",
                        borderRadius: "8px",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.grey[700],
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.blueAccent[400],
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.blueAccent[300],
                        }
                      }
                    }}
                    helperText="Required. Example: GNX, MDL, PRO"
                    error={!modelName || modelName.trim() === ""}
                    FormHelperTextProps={{
                      sx: { color: !modelName || modelName.trim() === "" ? colors.redAccent[400] : colors.grey[400], ml: 1, mt: 0.5 }
                    }}
                  />
                </Grid>
                
                {/* Starting Number Input */}
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" sx={{ mb: 1, color: colors.grey[200], fontWeight: "500" }}>
                    Starting Number
                  </Typography>
                  <TextField
                    fullWidth
                    variant="outlined"
                    type="number"
                    value={startingNumber}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 1;
                      setStartingNumber(value);
                      if (useEndNumber) {
                        // When using end number mode, update batch count based on new starting number
                        setBatchCount(Math.max(0, endNumber - value + 1));
                      } else {
                        // When using batch count mode, update end number based on new starting number
                        setEndNumber(value + batchCount - 1);
                      }
                    }}
                    placeholder="Starting serial number"
                    InputProps={{
                      sx: {
                        backgroundColor: colors.primary[500],
                        color: colors.grey[100],
                        height: "56px",
                        fontSize: "1.1rem",
                        borderRadius: "8px",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.grey[700],
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.blueAccent[400],
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.blueAccent[300],
                        }
                      },
                      inputProps: { min: 1, max: 9999 }
                    }}
                    helperText="Starting number for the sequence (1-9999)"
                    FormHelperTextProps={{
                      sx: { color: colors.grey[400], ml: 1, mt: 0.5 }
                    }}
                  />
                </Grid>
                
                {/* Quantity Input */}
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ color: colors.grey[200], fontWeight: "500" }}>
                      {useEndNumber ? "End Number" : "Batch Count"}
                    </Typography>
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => setUseEndNumber(!useEndNumber)}
                      sx={{ 
                        color: colors.blueAccent[300],
                        textTransform: 'none',
                        '&:hover': {
                          backgroundColor: 'transparent',
                          color: colors.blueAccent[200],
                        }
                      }}
                    >
                      {useEndNumber ? "Switch to Batch Count" : "Switch to End Number"}
                    </Button>
                  </Box>
                  
                  {useEndNumber ? (
                    <TextField
                      fullWidth
                      variant="outlined"
                      type="number"
                      value={endNumber}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 0;
                        setEndNumber(value);
                        if (value > startingNumber) {
                          setBatchCount(value - startingNumber + 1);
                        } else {
                          setBatchCount(0);
                        }
                      }}
                      placeholder="Enter target end number"
                      InputProps={{
                        sx: {
                          backgroundColor: colors.primary[500],
                          color: colors.grey[100],
                          height: "56px",
                          fontSize: "1.1rem",
                          borderRadius: "8px",
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.grey[700],
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.blueAccent[400],
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.blueAccent[300],
                          }
                        },
                        inputProps: { min: startingNumber + 1 }
                      }}
                      helperText={`Will generate ${Math.max(0, endNumber - startingNumber + 1)} serial numbers (ending at #${endNumber})`}
                      FormHelperTextProps={{
                        sx: { color: colors.grey[400], ml: 1, mt: 0.5 }
                      }}
                    />
                  ) : (
                    <TextField
                      fullWidth
                      variant="outlined"
                      type="number"
                      value={batchCount}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 0;
                        setBatchCount(value);
                        setEndNumber(startingNumber + value - 1);
                      }}
                      placeholder="Enter count"
                      InputProps={{
                        sx: {
                          backgroundColor: colors.primary[500],
                          color: colors.grey[100],
                          height: "56px",
                          fontSize: "1.1rem",
                          borderRadius: "8px",
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.grey[700],
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.blueAccent[400],
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.blueAccent[300],
                          }
                        },
                        inputProps: { min: 1, max: 1000 }
                      }}
                      helperText={`Will end at serial #${startingNumber + batchCount - 1}`}
                      FormHelperTextProps={{
                        sx: { color: colors.grey[400], ml: 1, mt: 0.5 }
                      }}
                    />
                  )}
                </Grid>
              </Grid>
              
              {/* Generate Button */}
              <Button
                variant="contained"
                fullWidth
                onClick={generateSerialNumbers}
                sx={{
                  backgroundColor: colors.blueAccent[500],
                  color: colors.grey[100],
                  fontSize: "1rem",
                  fontWeight: "bold",
                  padding: "15px 0",
                  marginTop: 4,
                  borderRadius: "8px",
                  letterSpacing: "1px",
                  boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    backgroundColor: colors.blueAccent[600],
                    transform: "translateY(-2px)",
                    boxShadow: "0 6px 16px rgba(59, 130, 246, 0.4)",
                  }
                }}
              >
                GENERATE SERIAL NUMBERS
              </Button>
            </Box>
          </CardContent>
        </Card>
        
        {/* Generated Serials Card */}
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
                alignItems: "center",
              }}>
                <Typography 
                  variant="h4" 
                  color={colors.greenAccent[300]} 
                  fontWeight="bold"
                  sx={{ letterSpacing: "0.5px" }}
                >
                  Generated Serial Numbers ({generatedSerials.length})
                </Typography>
                <Box>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={() => downloadSerials(generatedSerials, `${modelName}-serials`)}
                    sx={{
                      backgroundColor: colors.greenAccent[600],
                      "&:hover": { 
                        backgroundColor: colors.greenAccent[700],
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.2s",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                      mr: 2
                    }}
                  >
                    Download CSV
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveAltIcon />}
                    onClick={() => {
                      const currentBatch = {
                        modelName,
                        startingNumber,
                        batchCount,
                        serials: generatedSerials,
                        timestamp: new Date().toISOString()
                      };
                      exportDataAsJson(currentBatch, `${modelName}-serials`);
                    }}
                    sx={{
                      backgroundColor: colors.indigo[600],
                      "&:hover": { 
                        backgroundColor: colors.indigo[700],
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.2s",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                      mr: 2
                    }}
                  >
                    Export JSON
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<ContentCopyIcon />}
                    onClick={() => copyToClipboard(generatedSerials.join("\n"), "All serial numbers copied to clipboard")}
                    sx={{
                      backgroundColor: colors.blueAccent[600],
                      "&:hover": { 
                        backgroundColor: colors.blueAccent[700],
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.2s",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)"
                    }}
                  >
                    Copy All
                  </Button>
                </Box>
              </Box>
              
              <Box sx={{ p: 3 }}>
                <Box 
                  sx={{ 
                    backgroundColor: colors.primary[500],
                    borderRadius: "8px",
                    p: 3,
                    maxHeight: "300px",
                    overflowY: "auto",
                    boxShadow: "inset 0 2px 10px rgba(0, 0, 0, 0.1)"
                  }}
                >
                  <Grid container spacing={2}>
                    {generatedSerials.map((serial, index) => (
                      <Grid item xs={12} sm={6} md={4} key={index}>
                        <Box 
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            p: 1.5,
                            borderRadius: "6px",
                            border: `1px solid ${colors.grey[700]}`,
                            backgroundColor: colors.primary[400],
                            transition: "all 0.2s",
                            "&:hover": {
                              backgroundColor: colors.primary[300],
                              transform: "translateY(-2px)",
                              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)"
                            }
                          }}
                        >
                          <Typography variant="body1" color={colors.grey[100]} fontWeight="500">
                            {serial}
                          </Typography>
                          <IconButton 
                            size="small" 
                            onClick={() => copyToClipboard(serial)}
                            sx={{ 
                              color: colors.grey[400],
                              "&:hover": {
                                color: colors.blueAccent[400],
                                backgroundColor: "rgba(59, 130, 246, 0.1)"
                              }
                            }}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
        
        {/* History Card */}
        {generationHistory.length > 0 && (
          <Card 
            sx={{ 
              backgroundColor: colors.primary[400], 
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
              overflow: "hidden",
              border: `1px solid ${colors.primary[300]}`,
              mb: 4
            }}
          >
            
              
              <Box sx={{ p: 3 }}>
                <Box 
                  sx={{ 
                    backgroundColor: colors.primary[500],
                    borderRadius: "8px",
                    maxHeight: "400px",
                    overflowY: "auto",
                    boxShadow: "inset 0 2px 10px rgba(0, 0, 0, 0.1)"
                  }}
                >
                  {generationHistory.map((item, index) => (
                    <Box key={index}>
                      <Box 
                        sx={{
                          p: 2.5,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          transition: "all 0.2s",
                          "&:hover": {
                            backgroundColor: colors.primary[400]
                          }
                        }}
                      >
                        <Box>
                          <Typography variant="h5" color={colors.grey[100]} fontWeight="bold">
                            {item.modelName} {item.startingNumber} → {item.startingNumber + item.count - 1}
                          </Typography>
                          <Typography variant="body2" color={colors.grey[300]}>
                            Generated: {item.timestamp} ({item.count} serials)
                          </Typography>
                        </Box>
                        <Box>
                          <Button
                            variant="text"
                            startIcon={<ContentCopyIcon />}
                            onClick={() => copyToClipboard(item.serials.join("\n"), `${item.serials.length} serial numbers copied to clipboard`)}
                            sx={{ 
                              color: colors.grey[200],
                              "&:hover": {
                                color: colors.blueAccent[300]
                              }
                            }}
                          >
                            Copy
                          </Button>
                          <Button
                            variant="text"
                            startIcon={<DownloadIcon />}
                            onClick={() => downloadSerials(item.serials, `${item.modelName}-${item.startingNumber}-${item.startingNumber + item.count - 1}`)}
                            sx={{ 
                              color: colors.grey[200], 
                              ml: 1,
                              "&:hover": {
                                color: colors.blueAccent[300]
                              }
                            }}
                          >
                            CSV
                          </Button>
                          <Button
                            variant="text"
                            startIcon={<SaveAltIcon />}
                            onClick={() => exportDataAsJson(item, `${item.modelName}-${item.startingNumber}-${item.startingNumber + item.count - 1}`)}
                            sx={{ 
                              color: colors.grey[200], 
                              ml: 1,
                              "&:hover": {
                                color: colors.blueAccent[300]
                              }
                            }}
                          >
                            JSON
                          </Button>
                        </Box>
                      </Box>
                      {index < generationHistory.length - 1 && (
                        <Divider sx={{ borderColor: colors.grey[700], opacity: 0.6 }} />
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            </CardContent>
          <Card />
        )}
        
        {/* Stats Card */}
        {Object.keys(allGeneratedSerials).length > 0 && (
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
                  sx={{ letterSpacing: "0.5px" }}
                >
                  Generated Serial Numbers Statistics
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<FileDownloadIcon />}
                  onClick={exportAllDataAsJson}
                  sx={{
                    backgroundColor: colors.blueAccent[600],
                    color: colors.grey[100],
                    "&:hover": {
                      backgroundColor: colors.blueAccent[700],
                    }
                  }}
                >
                  Export JSON
                </Button>
              </Box>
              
              <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  {Object.keys(allGeneratedSerials).map((modelKey) => (
                    <Grid item xs={12} sm={6} md={4} key={modelKey}>
                      <Box 
                        sx={{
                          backgroundColor: colors.primary[500],
                          borderRadius: "10px",
                          p: 3,
                          border: `1px solid ${colors.grey[700]}`,
                          transition: "all 0.2s",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)"
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h5" color={colors.greenAccent[400]} fontWeight="bold">
                            {modelKey}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => exportModelDataAsJson(modelKey)}
                            title="Export model data as JSON"
                            sx={{ 
                              color: colors.blueAccent[400],
                              "&:hover": {
                                color: colors.blueAccent[300],
                                backgroundColor: colors.primary[600]
                              }
                            }}
                          >
                            <SaveAltIcon fontSize="small" />
                          </IconButton>
                        </Box>
                        
                        {/* Display statistics by month */}
                        {Object.keys(allGeneratedSerials[modelKey] || {}).map((monthKey) => (
                          <Box key={monthKey} sx={{mb: 2, pl: 1, borderLeft: `3px solid ${colors.blueAccent[400]}`}}>
                            <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                              <Typography variant="body1" color={colors.grey[300]} sx={{mb: 0.5}}>
                                {new Date(monthKey + "-01").toLocaleString('default', { month: 'long', year: 'numeric' })}
                              </Typography>
                              <IconButton 
                                size="small" 
                                onClick={() => downloadMonthlySerials(modelKey, monthKey)}
                                title="Download this month's serials"
                                sx={{ 
                                  color: colors.grey[400],
                                  "&:hover": {
                                    color: colors.greenAccent[400]
                                  }
                                }}
                              >
                                <DownloadIcon fontSize="small" />
                              </IconButton>
                            </Box>
                            <Typography variant="h4" color={colors.grey[100]} fontWeight="bold">
                              {allGeneratedSerials[modelKey][monthKey].length} 
                              <Typography component="span" variant="body1" color={colors.grey[400]} sx={{ ml: 1 }}>
                                serials
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                        
                        {/* Total for model */}
                        <Box sx={{mt: 2, pt: 2, borderTop: `1px solid ${colors.grey[700]}`}}>
                          <Typography variant="body2" color={colors.grey[400]}>
                            TOTAL
                          </Typography>
                          <Typography variant="h3" color={colors.grey[100]} fontWeight="bold">
                            {Object.values(allGeneratedSerials[modelKey] || {}).reduce((total, monthArray) => total + monthArray.length, 0)}
                            <Typography component="span" variant="h6" color={colors.grey[300]} sx={{ ml: 1 }}>
                              serials
                            </Typography>
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        )}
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
      
      {/* Next Day Dialog */}
      <Dialog 
        open={nextDayDialog.open} 
        onClose={() => handleNextDayDialogClose()}
        PaperProps={{
          sx: {
            backgroundColor: colors.primary[400],
            borderRadius: "10px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
            color: colors.grey[100]
          }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: `1px solid ${colors.primary[300]}`, 
          background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
          color: colors.grey[100]
        }}>
          Continue Sequence for {modelName}
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 1, px: 3 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            You previously generated serial numbers for this model on {nextDayDialog.lastDate}.
            The last generated number was {nextDayDialog.lastNumber}.
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            How would you like to proceed today?
          </Typography>
          
          <RadioGroup
            value={nextDayDialog.continuationOption}
            onChange={handleNextDayOptionChange}
          >
            <FormControlLabel 
              value="continue" 
              control={<Radio sx={{ color: colors.blueAccent[300], '&.Mui-checked': { color: colors.blueAccent[400] } }} />} 
              label={`Continue from #${nextDayDialog.lastNumber + 1}`} 
              sx={{ mb: 1 }}
            />
            <FormControlLabel 
              value="custom" 
              control={<Radio sx={{ color: colors.blueAccent[300], '&.Mui-checked': { color: colors.blueAccent[400] } }} />} 
              label="Start from custom number" 
              sx={{ mb: 1 }}
            />
            {nextDayDialog.continuationOption === "custom" && (
              <TextField
                type="number"
                label="Custom starting number"
                variant="outlined"
                value={startingNumber}
                onChange={(e) => setStartingNumber(parseInt(e.target.value) || 1)}
                fullWidth
                sx={{ 
                  mt: 2,
                  mb: 1,
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: colors.primary[500],
                    color: colors.grey[100],
                    '& fieldset': {
                      borderColor: colors.grey[700],
                    },
                    '&:hover fieldset': {
                      borderColor: colors.blueAccent[400],
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: colors.blueAccent[300],
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: colors.grey[300]
                  }
                }}
                InputProps={{
                  inputProps: { min: 1 }
                }}
              />
            )}
          </RadioGroup>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button 
            variant="contained" 
            onClick={handleNextDayDialogClose}
            sx={{
              backgroundColor: colors.blueAccent[600],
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
