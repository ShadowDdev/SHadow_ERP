import React, { useState, useEffect } from "react";
import { Box, Typography, Button, Card, CardContent, TextField, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LoopIcon from "@mui/icons-material/Loop";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SearchIcon from "@mui/icons-material/Search";

const ReworkStation = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // State for PCB serial number input
  const [pcbSerial, setPcbSerial] = useState("");
  const [currentPcb, setCurrentPcb] = useState(null);
  const [isSerialScanned, setIsSerialScanned] = useState(false);
  const [reworkNotes, setReworkNotes] = useState("");
  
  // State for failed PCB records from localStorage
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
  
  // Dialog state for rework details
  const [reworkDialog, setReworkDialog] = useState(false);
  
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
    
    // Check if the PCB is in the failed PCBs list
    const foundPcb = failedPcbs.find(pcb => pcb.serial === pcbSerial);
    if (!foundPcb) {
      setNotification({
        open: true,
        message: `PCB ${pcbSerial} is not in the rework queue`,
        severity: "warning"
      });
      return;
    }
    
    // If PCB is already marked as Reworked
    if (foundPcb.status === "Reworked") {
      setNotification({
        open: true,
        message: `PCB ${pcbSerial} has already been reworked`,
        severity: "info"
      });
    }
    
    // Set current PCB and show rework options
    setCurrentPcb(foundPcb);
    setIsSerialScanned(true);
  };
  
  // Handle notification close
  const handleCloseNotification = () => {
    setNotification({
      ...notification,
      open: false
    });
  };
  
  // Handle rework complete
  const handleReworkComplete = () => {
    setReworkDialog(true);
  };
  
  // Handle rework still in progress
  const handleReworkInProgress = () => {
    // Update the PCB status to "In Rework"
    const updatedPcbs = failedPcbs.map(pcb => 
      pcb.serial === currentPcb.serial 
        ? { ...pcb, status: "In Rework" } 
        : pcb
    );
    
    setFailedPcbs(updatedPcbs);
    
    // Show notification and reset form
    setNotification({
      open: true,
      message: `PCB ${pcbSerial} is marked as In Rework`,
      severity: "info"
    });
    
    resetForm();
  };
  
  // Handle rework dialog close
  const handleReworkDialogClose = () => {
    setReworkDialog(false);
  };
  
  // Handle rework submission
  const handleReworkSubmit = () => {
    // Update the PCB record with rework details
    const updatedPcbs = failedPcbs.map(pcb => 
      pcb.serial === currentPcb.serial 
        ? { 
            ...pcb, 
            status: "Reworked",
            reworked: true,
            reworkNotes: reworkNotes,
            reworkDate: new Date().toISOString()
          } 
        : pcb
    );
    
    setFailedPcbs(updatedPcbs);
    
    // Close dialog and reset form
    setReworkDialog(false);
    resetForm();
    
    // Show success notification
    setNotification({
      open: true,
      message: `PCB ${pcbSerial} has been marked as Reworked`,
      severity: "success"
    });
  };
  
  // Reset the form
  const resetForm = () => {
    setPcbSerial("");
    setCurrentPcb(null);
    setIsSerialScanned(false);
    setReworkNotes("");
  };

  // Filter PCBs that need rework (not marked as Reworked yet)
  const pcbsNeedingRework = failedPcbs.filter(pcb => pcb.status !== "Reworked");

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
          Rework Station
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
                Scan PCB for Rework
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
                  startIcon={<SearchIcon />}
                  sx={{
                    backgroundColor: colors.blueAccent[700],
                    color: colors.grey[100],
                    "&:hover": {
                      backgroundColor: colors.blueAccent[600],
                    },
                  }}
                >
                  Find PCB
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* PCB Details and Rework Status Card */}
        {isSerialScanned && currentPcb && (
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
                  PCB Details: {currentPcb.serial}
                </Typography>
              </Box>

              <Box sx={{ p: 3 }}>
                {/* PCB Defect Information */}
                <Box sx={{ mb: 4, backgroundColor: colors.primary[500], p: 3, borderRadius: "8px" }}>
                  <Typography 
                    variant="h5"
                    color={colors.grey[100]}
                    gutterBottom
                  >
                    Defect Information:
                  </Typography>
                  
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mt: 2 }}>
                    <Box>
                      <Typography variant="subtitle2" color={colors.grey[300]}>
                        Inspection Date:
                      </Typography>
                      <Typography variant="body1" color={colors.grey[100]}>
                        {new Date(currentPcb.date).toLocaleString()}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" color={colors.grey[300]}>
                        Defect Location:
                      </Typography>
                      <Typography variant="body1" color={colors.grey[100]}>
                        {currentPcb.defectLocation}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" color={colors.grey[300]}>
                        Failure Description:
                      </Typography>
                      <Typography variant="body1" color={colors.grey[100]}>
                        {currentPcb.failureReason}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="subtitle2" color={colors.grey[300]}>
                        Current Status:
                      </Typography>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: currentPcb.status === "Failed" 
                            ? colors.redAccent[400] 
                            : currentPcb.status === "Reworked" 
                              ? colors.greenAccent[400] 
                              : colors.yellowAccent[400],
                          fontWeight: "bold"
                        }}
                      >
                        {currentPcb.status}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Rework Action Buttons */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 6,
                    mt: 3
                  }}
                >
                  <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={<CheckCircleIcon sx={{ fontSize: 30 }} />}
                    onClick={handleReworkComplete}
                    sx={{
                      backgroundColor: colors.greenAccent[600],
                      color: colors.grey[100],
                      borderRadius: "8px",
                      p: 3,
                      width: "240px",
                      fontSize: "16px",
                      "&:hover": {
                        backgroundColor: colors.greenAccent[500],
                      },
                    }}
                  >
                    Rework Completed
                  </Button>

                  <Button
                    variant="contained"
                    color="warning"
                    size="large"
                    startIcon={<LoopIcon sx={{ fontSize: 30 }} />}
                    onClick={handleReworkInProgress}
                    sx={{
                      backgroundColor: colors.yellowAccent[600],
                      color: colors.grey[100],
                      borderRadius: "8px",
                      p: 3,
                      width: "240px",
                      fontSize: "16px",
                      "&:hover": {
                        backgroundColor: colors.yellowAccent[500],
                      },
                    }}
                  >
                    Still Working On It
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* PCBs Needing Rework Table */}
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
              <Typography
                variant="h4"
                color={colors.blueAccent[300]}
                fontWeight="bold"
                sx={{ letterSpacing: "0.5px" }}
              >
                PCBs Needing Rework ({pcbsNeedingRework.length})
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              {pcbsNeedingRework.length > 0 ? (
                <TableContainer component={Paper} sx={{ backgroundColor: colors.primary[500] }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Serial Number</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Inspection Date</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Defect Location</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Failure Reason</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Status</TableCell>
                        <TableCell sx={{ color: colors.grey[100], fontWeight: "bold" }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pcbsNeedingRework.map((pcb, index) => (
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
                          <TableCell sx={{ 
                            color: pcb.status === "Failed" 
                              ? colors.redAccent[400] 
                              : pcb.status === "Reworked" 
                                ? colors.greenAccent[400] 
                                : colors.yellowAccent[400],
                            fontWeight: "bold"
                          }}>
                            {pcb.status}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => {
                                setPcbSerial(pcb.serial);
                                handlePcbSerialSubmit();
                              }}
                              sx={{
                                backgroundColor: colors.blueAccent[700],
                                "&:hover": { backgroundColor: colors.blueAccent[600] },
                              }}
                            >
                              Select
                            </Button>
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
                  No PCBs currently need rework.
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Rework Details Dialog */}
      <Dialog open={reworkDialog} onClose={handleReworkDialogClose}>
        <DialogTitle sx={{ backgroundColor: colors.primary[400], color: colors.grey[100] }}>
          Complete PCB Rework
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.primary[500], pt: 2 }}>
          <Typography 
            variant="body2" 
            color={colors.grey[300]}
            sx={{ mb: 2 }}
          >
            Add any notes about the rework performed:
          </Typography>
          <TextField
            fullWidth
            label="Rework Notes"
            margin="dense"
            variant="outlined"
            multiline
            rows={4}
            value={reworkNotes}
            onChange={(e) => setReworkNotes(e.target.value)}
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
          <Button onClick={handleReworkDialogClose} sx={{ color: colors.grey[300] }}>
            Cancel
          </Button>
          <Button 
            onClick={handleReworkSubmit} 
            variant="contained"
            sx={{
              backgroundColor: colors.greenAccent[600],
              "&:hover": { backgroundColor: colors.greenAccent[700] },
            }}
          >
            Mark as Reworked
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

export default ReworkStation;