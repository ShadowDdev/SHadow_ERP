import { useState, useRef, useEffect } from "react";
import { Box, TextField, Button, Typography, useTheme } from "@mui/material";
import { tokens } from "../theme";
import SearchIcon from "@mui/icons-material/Search";

const ScannerInput = ({ 
  onProcessScan, 
  placeholder = "S1*A1OXC419B0HVJM", 
  title = "Scanner Input",
  description = "Auto-detecting stage from scan input",
  autoFocus = true 
}) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [barcode, setBarcode] = useState("");
  const inputRef = useRef(null);
  
  // Auto focus on the input field when component mounts and ensure it stays in focus
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
    
    // Add event listener to keep focus when clicking elsewhere on the page
    const handleClickOutside = () => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    };
    
    // Add event listener for clicks on the document
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('mousedown', handleClickOutside);
    
    // Add focus check interval to ensure input always stays in focus
    const focusInterval = setInterval(() => {
      if (document.activeElement !== inputRef.current && inputRef.current) {
        inputRef.current.focus();
      }
    }, 500);
    
    // Cleanup
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
      clearInterval(focusInterval);
    };
  }, [autoFocus]);

  const handleScanProcess = () => {
    if (!barcode.trim()) return;
    
    // Call the parent component's handler with the scanned barcode
    if (onProcessScan) {
      onProcessScan(barcode);
    }
    
    // Clear the input field after processing
    setBarcode("");
    
    // Re-focus the input field for the next scan
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    // Process scan when Enter key is pressed
    if (e.key === 'Enter') {
      handleScanProcess();
    }
  };

  // Handler for clicking anywhere in the scanner box to focus the input
  const handleBoxClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <Box
      backgroundColor={colors.primary[400]}
      p={3}
      borderRadius="4px"
      boxShadow={3}
      onClick={handleBoxClick}
      sx={{
        width: "100%",
        maxWidth: "800px",
        margin: "0 auto",
        cursor: "text", // Changes cursor to text cursor to indicate it's clickable
      }}
    >
      <Box display="flex" alignItems="center" mb={1}>
        <SearchIcon 
          sx={{ 
            color: colors.greenAccent[400], 
            fontSize: "2rem",
            mr: 1
          }} 
        />
        <Typography variant="h3" color={colors.grey[100]}>
          {title}
        </Typography>
      </Box>
      
      <Typography 
        variant="body1" 
        color={colors.grey[300]}
        mb={2}
      >
        {description}
      </Typography>
      
      <TextField
        fullWidth
        variant="outlined"
        value={barcode}
        onChange={(e) => setBarcode(e.target.value)}
        onKeyDown={handleKeyDown}
        inputRef={inputRef}
        placeholder={placeholder}
        InputProps={{
          sx: {
            backgroundColor: colors.primary[500],
            color: colors.grey[100],
            fontSize: "1.1rem",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.grey[700]
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.grey[500]
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.greenAccent[500]
            }
          }
        }}
        sx={{ mb: 2 }}
      />
      
      <Box display="flex" alignItems="center" mb={2}>
        <Typography 
          variant="body2" 
          color={colors.grey[400]}
        >
          Enter PCB barcode to process • Format: [Prefix]#[Serial Number]
        </Typography>
        <Box 
          sx={{ 
            ml: 1, 
            display: "inline-block", 
            backgroundColor: colors.greenAccent[500],
            color: colors.grey[900],
            fontSize: "0.7rem",
            fontWeight: "bold",
            padding: "2px 8px",
            borderRadius: "10px"
          }}
        >
          ALWAYS FOCUSED
        </Box>
      </Box>
      
      <Button
        variant="contained"
        fullWidth
        onClick={handleScanProcess}
        sx={{
          backgroundColor: colors.blueAccent[600],
          color: colors.grey[100],
          fontSize: "1rem",
          fontWeight: "bold",
          padding: "12px 0",
          "&:hover": {
            backgroundColor: colors.blueAccent[700],
          }
        }}
      >
        PROCESS SCAN
      </Button>
    </Box>
  );
};

export default ScannerInput;
