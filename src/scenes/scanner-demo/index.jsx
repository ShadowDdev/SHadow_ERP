import { useState } from "react";
import { Box, Typography, Alert, useTheme } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import ScannerInput from "../../components/ScannerInput";

const ScannerDemo = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [scanHistory, setScanHistory] = useState([]);
  const [scanStatus, setScanStatus] = useState(null);
  
  // Handler for processing scanned barcodes
  const handleProcessScan = (barcode) => {
    // In a real application, you would likely make an API call here
    // or perform some validation on the barcode
    
    // Example processing logic:
    const isValid = barcode.includes('*') && barcode.length > 8;
    
    // Add to scan history
    const timestamp = new Date().toLocaleTimeString();
    setScanHistory(prev => [
      { barcode, timestamp, status: isValid ? 'Valid' : 'Invalid' },
      ...prev.slice(0, 9) // Keep only the 10 most recent scans
    ]);
    
    // Set scan status message
    setScanStatus({
      type: isValid ? 'success' : 'error',
      message: isValid 
        ? `Successfully processed barcode: ${barcode}` 
        : `Invalid barcode format: ${barcode}`
    });
    
    // Clear status message after 5 seconds
    setTimeout(() => {
      setScanStatus(null);
    }, 5000);
  };
  
  return (
    <Box m="20px">
      <Header title="SCANNER DEMO" subtitle="Example implementation of the Scanner Input component" />
      
      <Box mb={4} mt={4} maxWidth="800px" mx="auto">
        <ScannerInput 
          onProcessScan={handleProcessScan}
          title="PCB Scanner"
          description="Scan PCB barcode to update manufacturing stage"
        />
      </Box>
      
      {scanStatus && (
        <Box mb={3} maxWidth="800px" mx="auto">
          <Alert 
            severity={scanStatus.type}
            sx={{ 
              backgroundColor: scanStatus.type === 'success' 
                ? colors.greenAccent[800]
                : colors.redAccent[800],
              color: colors.grey[100]
            }}
          >
            {scanStatus.message}
          </Alert>
        </Box>
      )}
      
      <Box maxWidth="800px" mx="auto">
        <Typography variant="h5" mb={2} color={colors.grey[100]}>
          Recent Scans
        </Typography>
        
        {scanHistory.length === 0 ? (
          <Typography color={colors.grey[400]}>
            No scans yet. Scan a barcode to see the history.
          </Typography>
        ) : (
          <Box 
            backgroundColor={colors.primary[400]}
            p={2}
            borderRadius="4px"
          >
            {scanHistory.map((scan, index) => (
              <Box 
                key={index}
                display="flex" 
                justifyContent="space-between" 
                p={1.5}
                mb={index < scanHistory.length - 1 ? 1 : 0}
                backgroundColor={colors.primary[500]}
                borderRadius="4px"
              >
                <Typography color={colors.grey[100]}>
                  {scan.barcode}
                </Typography>
                <Box display="flex" gap={2}>
                  <Typography color={scan.status === 'Valid' ? colors.greenAccent[400] : colors.redAccent[400]}>
                    {scan.status}
                  </Typography>
                  <Typography color={colors.grey[300]}>
                    {scan.timestamp}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ScannerDemo;
