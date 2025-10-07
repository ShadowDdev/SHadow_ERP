import React, { useState, useEffect } from "react";
import { Box, Typography, Button, Card, CardContent, TextField, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const VisualStation = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // State for PCB serial number input
  const [pcbSerial, setPcbSerial] = useState("");
  const [isSerialScanned, setIsSerialScanned] = useState(false);
  const [failureReason, setFailureReason] = useState("");
  const [defectLocation, setDefectLocation] = useState("");
  
  // State for failed PCB records
  const [failedPcbs, setFailedPcbs] = useState(() => {
    const saved = localStorage.getItem("failedPcbs");
    return saved ? JSON.parse(saved) : [];
  });
  
  // State for notifications
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" // success, error, warning, info
  });
  
  // Dialog state for failure details
  const [failureDialog, setFailureDialog] = useState(false);
  
  // Save failed PCBs to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("failedPcbs", JSON.stringify(failedPcbs));
  }, [failedPcbs]);
  
  // Handle PCB serial input change
  const handlePcbSerialChange = (event) => {
    setPcbSerial(event.target.value.trim().toUpperCase());
  };
  
  // Handle PCB serial scan or submit
  const handlePcbSerialSubmit = () => {
    if (!pcbSerial) {
      setNotification({
        open: true,
        message: "Please enter a PCB serial number",
        severity: "error"
      });
      return;
    }
    
    // Check if the PCB has already been scanned and failed
    const existingRecord = failedPcbs.find(pcb => pcb.serial === pcbSerial);
    if (existingRecord) {
      if (existingRecord.status === "Reworked") {
        setNotification({
          open: true,
          message: `PCB ${pcbSerial} has been reworked and is ready for final inspection`,
          severity: "info"
        });
      } else {
        setNotification({
          open: true,
          message: `PCB ${pcbSerial} is already in the system with status: ${existingRecord.status}`,
          severity: "warning"
        });
      }
    }
    
    setIsSerialScanned(true);
  };
  
  // Handle notification close
  const handleCloseNotification = () => {
    setNotification({
      ...notification,
      open: false
    });
  };
  
  // Handle PCB pass
  const handlePcbPass = () => {
    // Check if this is a reworked PCB that needs to be removed from the failed list
    const existingRecord = failedPcbs.find(pcb => pcb.serial === pcbSerial);
    
    if (existingRecord && existingRecord.status === "Reworked") {
      // Remove the PCB from the failed list since it's now passed after rework
      const updatedPcbs = failedPcbs.filter(pcb => pcb.serial !== pcbSerial);
      setFailedPcbs(updatedPcbs);
      
      setNotification({
        open: true,
        message: `Reworked PCB ${pcbSerial} passed final inspection and has been removed from the list`,
        severity: "success"
      });
    } else {
      setNotification({
        open: true,
        message: `PCB ${pcbSerial} passed visual inspection`,
        severity: "success"
      });
    }
    
    // Reset the form
    resetForm();
  };
  
  // Handle PCB fail
  const handlePcbFail = () => {
    setFailureDialog(true);
  };
  
  // Handle failure dialog close
  const handleFailureDialogClose = () => {
    setFailureDialog(false);
  };
  
  // Handle failure submission
  const handleFailureSubmit = () => {
    if (!defectLocation || !failureReason) {
      setNotification({
        open: true,
        message: "Please provide both defect location and reason",
        severity: "error"
      });
      return;
    }
    
    // Create a new failed PCB record
    const newFailedPcb = {
      serial: pcbSerial,
      date: new Date().toISOString(),
      defectLocation,
      failureReason,
      status: "Failed", // Initial status is Failed
      reworked: false
    };
    
    // Add to failed PCBs list
    setFailedPcbs(prev => [newFailedPcb, ...prev]);
    
    // Close the dialog and reset the form
    setFailureDialog(false);
    resetForm();
    
    // Show success notification
    setNotification({
      open: true,
      message: `PCB ${pcbSerial} has been recorded as failed`,
      severity: "info"
    });
  };
  
  // Reset the form
  const resetForm = () => {
    setPcbSerial("");
    setIsSerialScanned(false);
    setFailureReason("");
    setDefectLocation("");
  };
  
  // Function to directly inspect a reworked PCB
  const inspectReworkedPcb = (serial) => {
    setPcbSerial(serial);
    setIsSerialScanned(true);
    
    setNotification({
      open: true,
      message: `Reworked PCB ${serial} loaded for final inspection`,
      severity: "info"
    });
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
      <Box sx={{ maxWidth: "1400px", margin: "0 auto" }}>
        <Typography
          variant="h2"
          color={colors.grey[100]}
          fontWeight="bold"
          sx={{ mb: 4 }}
        >
          Visual Inspection Station
        </Typography>

        {/* PCB Serial Input Card */}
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
          <CardContent sx={{ p: 0 }}>
            <Box
              sx={{
                p: 3,
                borderBottom: `1px solid ${colors.primary[300]}`,
                background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
              }}
            >
              <Typography
                variant="h4"
                color={colors.blueAccent[300]}
                fontWeight="bold"
                sx={{ letterSpacing: "0.5px" }}
              >
                Scan PCB Serial Number
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <TextField
                  fullWidth
                  label="PCB Serial Number"
                  variant="outlined"
                  value={pcbSerial}
                  onChange={handlePcbSerialChange}
                  autoFocus
                  InputProps={{
                    endAdornment: (
                      <IconButton onClick={handlePcbSerialSubmit}>
                        <QrCodeScannerIcon />
                      </IconButton>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: colors.primary[500],
                    },
                  }}
                />
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handlePcbSerialSubmit}
                  sx={{
                    backgroundColor: colors.blueAccent[700],
                    color: colors.grey[100],
                    "&:hover": {
                      backgroundColor: colors.blueAccent[600],
                    },
                  }}
                >
                  Scan
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Pass/Fail Button Card */}
        {isSerialScanned && (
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
            <CardContent sx={{ p: 0 }}>
              <Box
                sx={{
                  p: 3,
                  borderBottom: `1px solid ${colors.primary[300]}`,
                  background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
                }}
              >
                {failedPcbs.find(pcb => pcb.serial === pcbSerial && pcb.status === "Reworked") ? (
                  <>
                    <Typography
                      variant="h4"
                      color={colors.greenAccent[400]}
                      fontWeight="bold"
                      sx={{ letterSpacing: "0.5px" }}
                    >
                      Final Inspection for Reworked PCB: {pcbSerial}
                    </Typography>
                    <Typography
                      variant="body1"
                      color={colors.grey[300]}
                      sx={{ mt: 1 }}
                    >
                      This PCB has been reworked and needs final inspection
                    </Typography>
                  </>
                ) : (
                  <Typography
                    variant="h4"
                    color={colors.blueAccent[300]}
                    fontWeight="bold"
                    sx={{ letterSpacing: "0.5px" }}
                  >
                    Inspection Result for PCB: {pcbSerial}
                  </Typography>
                )}
              </Box>

              <Box
                sx={{
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  gap: 6
                }}
              >
                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 30 }} />}
                  onClick={handlePcbPass}
                  sx={{
                    backgroundColor: colors.greenAccent[600],
                    color: colors.grey[100],
                    borderRadius: "8px",
                    p: 3,
                    width: "200px",
                    fontSize: "18px",
                    "&:hover": {
                      backgroundColor: colors.greenAccent[500],
                    },
                  }}
                >
                  PASS
                </Button>

                <Button
                  variant="contained"
                  color="error"
                  size="large"
                  startIcon={<CancelOutlinedIcon sx={{ fontSize: 30 }} />}
                  onClick={handlePcbFail}
                  sx={{
                    backgroundColor: colors.redAccent[600],
                    color: colors.grey[100],
                    borderRadius: "8px",
                    p: 3,
                    width: "200px",
                    fontSize: "18px",
                    "&:hover": {
                      backgroundColor: colors.redAccent[500],
                    },
                  }}
                >
                  FAIL
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Failed PCBs Table */}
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
            <Box
              sx={{
                p: 3,
                borderBottom: `1px solid ${colors.primary[300]}`,
                background: `linear-gradient(to right, ${colors.primary[400]}, ${colors.primary[500]})`,
              }}
            >
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                width: '100%'
              }}>
                <Typography
                  variant="h4"
                  color={colors.blueAccent[300]}
                  fontWeight="bold"
                  sx={{ letterSpacing: "0.5px" }}
                >
                  Failed PCBs
                </Typography>
                
                {failedPcbs.some(pcb => pcb.status === "Reworked") && (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      const reworkedPcb = failedPcbs.find(pcb => pcb.status === "Reworked");
                      if (reworkedPcb) {
                        inspectReworkedPcb(reworkedPcb.serial);
                      }
                    }}
                    sx={{ 
                      borderColor: colors.greenAccent[400], 
                      color: colors.greenAccent[400],
                      '&:hover': { 
                        borderColor: colors.greenAccent[300],
                        backgroundColor: 'rgba(76, 206, 172, 0.1)'
                      }
                    }}
                  >
                    Inspect Next Reworked PCB
                  </Button>
                )}
              </Box>
            </Box>

            <Box sx={{ p: 3 }}>
              {failedPcbs.length > 0 ? (
                <TableContainer component={Paper} sx={{ backgroundColor: colors.primary[500] }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Serial Number</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Date</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Defect Location</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Failure Reason</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {failedPcbs.map((pcb, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{ color: colors.grey[100] }}>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                              {pcb.serial}
                              <IconButton
                                size="small"
                                onClick={() => navigator.clipboard.writeText(pcb.serial)}
                                sx={{ ml: 1, color: colors.grey[100] }}
                                title="Copy to clipboard"
                              >
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ color: colors.grey[100] }}>
                            {new Date(pcb.date).toLocaleString()}
                          </TableCell>
                          <TableCell sx={{ color: colors.grey[100] }}>{pcb.defectLocation}</TableCell>
                          <TableCell sx={{ color: colors.grey[100] }}>{pcb.failureReason}</TableCell>
                          <TableCell>
                            <Box sx={{ 
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <Typography sx={{ 
                                color: pcb.status === "Failed" 
                                  ? colors.redAccent[400] 
                                  : pcb.status === "Reworked" 
                                    ? colors.greenAccent[400] 
                                    : colors.yellowAccent[400],
                                fontWeight: "bold",
                                px: 1,
                                py: 0.5,
                                borderRadius: '4px',
                                backgroundColor: pcb.status === "Reworked" ? 'rgba(76, 206, 172, 0.1)' : 'transparent'
                              }}>
                                {pcb.status}
                              </Typography>
                              
                              {pcb.status === "Reworked" && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => inspectReworkedPcb(pcb.serial)}
                                  sx={{ 
                                    borderColor: colors.greenAccent[400], 
                                    color: colors.greenAccent[400],
                                    fontSize: '0.7rem',
                                    p: '2px 8px',
                                    minWidth: 'unset',
                                    '&:hover': { borderColor: colors.greenAccent[300] }
                                  }}
                                >
                                  Inspect
                                </Button>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography
                  variant="body1"
                  color={colors.grey[300]}
                  sx={{ textAlign: "center", p: 3 }}
                >
                  No failed PCBs recorded yet.
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Failure Details Dialog */}
      <Dialog open={failureDialog} onClose={handleFailureDialogClose}>
        <DialogTitle sx={{ backgroundColor: colors.primary[400], color: colors.grey[100] }}>
          Record PCB Failure Details
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.primary[500], pt: 2 }}>
          <TextField
            fullWidth
            label="Defect Location (e.g., C1, R2, U3)"
            margin="dense"
            variant="outlined"
            value={defectLocation}
            onChange={(e) => setDefectLocation(e.target.value)}
            sx={{
              mb: 2,
              "& .MuiOutlinedInput-root": {
                backgroundColor: colors.primary[400],
              },
              "& label": {
                color: colors.grey[300],
              },
            }}
          />
          <TextField
            fullWidth
            label="Failure Reason"
            margin="dense"
            variant="outlined"
            multiline
            rows={4}
            value={failureReason}
            onChange={(e) => setFailureReason(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: colors.primary[400],
              },
              "& label": {
                color: colors.grey[300],
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ backgroundColor: colors.primary[500], p: 2 }}>
          <Button onClick={handleFailureDialogClose} sx={{ color: colors.grey[300] }}>
            Cancel
          </Button>
          <Button 
            onClick={handleFailureSubmit} 
            variant="contained"
            sx={{
              backgroundColor: colors.blueAccent[600],
              "&:hover": { backgroundColor: colors.blueAccent[700] },
            }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default VisualStation;