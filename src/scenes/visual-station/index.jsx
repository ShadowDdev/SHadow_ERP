import React, { useState, useEffect, useCallback } from "react";
import { Box, Typography, Button, Card, CardContent, TextField, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { supabase } from "../../utils/supabaseClient"; // Ensure this path is correct

const VisualStation = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);

    // State for PCB serial number input
    const [pcbSerial, setPcbSerial] = useState("");
    const [isSerialScanned, setIsSerialScanned] = useState(false);
    const [failureReason, setFailureReason] = useState("");
    const [defectLocation, setDefectLocation] = useState("");

    // State for failed PCB records, now fetched from DB
    const [failedPcbs, setFailedPcbs] = useState([]);

    // State for notifications & dialogs
    const [notification, setNotification] = useState({ open: false, message: "", severity: "success" });
    const [failureDialog, setFailureDialog] = useState(false);

    // Fetch all pending failed/reworked PCBs from the database
    const fetchFailedPcbs = useCallback(async () => {
        const { data, error } = await supabase.rpc('get_pending_failures');
        if (error) {
            console.error("Error fetching failed PCBs:", error);
            handleError("Could not load the list of failed PCBs.");
        } else {
            setFailedPcbs(data);
        }
    }, []);

    // Fetch data on initial component load
    useEffect(() => {
        fetchFailedPcbs();
    }, [fetchFailedPcbs]);
    
    const handleError = (message) => {
        setNotification({ open: true, message, severity: "error" });
    };

    // *** FIX IS HERE: Add the missing function definition ***
    const handlePcbSerialChange = (event) => {
        setPcbSerial(event.target.value.trim().toUpperCase());
    };

    // Handle PCB serial scan or submit
    const handlePcbSerialSubmit = () => {
        if (!pcbSerial) {
            handleError("Please enter a PCB serial number.");
            return;
        }
        setIsSerialScanned(true);
    };
    
    // Handle PCB pass
    const handlePcbPass = async () => {
        const existingRecord = failedPcbs.find(pcb => pcb.serial === pcbSerial && pcb.status === "Reworked");
        
        if (existingRecord) {
            const { data, error } = await supabase.rpc('pass_reworked_pcb', { p_serial_code: pcbSerial });
            if (error || data.startsWith('ERROR:')) {
                handleError(error?.message || data);
            } else {
                setNotification({ open: true, message: data, severity: "success" });
                fetchFailedPcbs(); // Refresh the list
            }
        } else {
            setNotification({ open: true, message: `PCB ${pcbSerial} passed visual inspection.`, severity: "success" });
        }
        resetForm();
    };

    // Handle PCB fail button click
    const handlePcbFail = () => {
        setFailureDialog(true);
    };
    
    // Handle submitting the failure details from the dialog
    const handleFailureSubmit = async () => {
        if (!defectLocation || !failureReason) {
            handleError("Please provide both defect location and reason.");
            return;
        }
        
        const { data, error } = await supabase.rpc('log_visual_failure', {
            p_serial_code: pcbSerial,
            p_defect_location: defectLocation,
            p_failure_reason: failureReason
        });

        if (error || data.startsWith('ERROR:')) {
            handleError(error?.message || data);
        } else {
            setNotification({ open: true, message: data, severity: "info" });
            fetchFailedPcbs(); // Refresh the list from the DB
            setFailureDialog(false);
            resetForm();
        }
    };

    const resetForm = () => {
        setPcbSerial("");
        setIsSerialScanned(false);
        setFailureReason("");
        setDefectLocation("");
    };

    const inspectReworkedPcb = (serial) => {
        setPcbSerial(serial.toUpperCase());
        setIsSerialScanned(true);
        setNotification({ open: true, message: `Reworked PCB ${serial} loaded for final inspection.`, severity: "info" });
    };

    const handleCloseNotification = () => setNotification({ ...notification, open: false });

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: colors.primary[500], p: 4 }}>
            <Box sx={{ maxWidth: "1400px", margin: "0 auto" }}>
                <Typography variant="h2" color={colors.grey[100]} fontWeight="bold" sx={{ mb: 4 }}>
                    Visual Inspection Station
                </Typography>

                <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px", mb: 4 }}>
                    <CardContent sx={{ p: 3 }}>
                         <Typography variant="h4" color={colors.blueAccent[300]} fontWeight="bold" sx={{ mb: 2 }}>Scan PCB</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <TextField 
                                fullWidth 
                                label="PCB Serial Number" 
                                variant="outlined" 
                                value={pcbSerial} 
                                onChange={handlePcbSerialChange} // This now works
                                autoFocus 
                                InputProps={{ endAdornment: (<IconButton onClick={handlePcbSerialSubmit}><QrCodeScannerIcon /></IconButton>) }} 
                            />
                            <Button variant="contained" color="primary" onClick={handlePcbSerialSubmit}>Scan</Button>
                        </Box>
                    </CardContent>
                </Card>

                {isSerialScanned && (
                    <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px", mb: 4 }}>
                        <CardContent>
                            <Typography variant="h4" color={colors.blueAccent[300]} fontWeight="bold">Inspection Result for: {pcbSerial}</Typography>
                            <Box sx={{ p: 4, display: "flex", justifyContent: "center", gap: 6 }}>
                                <Button variant="contained" color="success" size="large" startIcon={<CheckCircleOutlineIcon/>} onClick={handlePcbPass} sx={{ width: "200px", p: 2, fontSize: "18px" }}>PASS</Button>
                                <Button variant="contained" color="error" size="large" startIcon={<CancelOutlinedIcon/>} onClick={handlePcbFail} sx={{ width: "200px", p: 2, fontSize: "18px" }}>FAIL</Button>
                            </Box>
                        </CardContent>
                    </Card>
                )}

                <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px" }}>
                    <CardContent>
                        <Typography variant="h4" color={colors.blueAccent[300]} fontWeight="bold" sx={{ mb: 2 }}>PCBs Pending Rework or Inspection</Typography>
                        {failedPcbs.length > 0 ? (
                            <TableContainer component={Paper} sx={{ backgroundColor: colors.primary[500] }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Serial Number</TableCell>
                                            <TableCell>Date Failed</TableCell>
                                            <TableCell>Defect Location</TableCell>
                                            <TableCell>Failure Reason</TableCell>
                                            <TableCell>Status</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {failedPcbs.map((pcb) => (
                                            <TableRow key={pcb.serial}>
                                                <TableCell>{pcb.serial} <IconButton size="small" onClick={() => navigator.clipboard.writeText(pcb.serial)}><ContentCopyIcon fontSize="small" /></IconButton></TableCell>
                                                <TableCell>{new Date(pcb.date).toLocaleString()}</TableCell>
                                                <TableCell>{pcb.defectLocation}</TableCell>
                                                <TableCell>{pcb.failureReason}</TableCell>
                                                <TableCell>
                                                    <Typography sx={{ color: pcb.status === "Failed" ? colors.redAccent[400] : colors.greenAccent[400], fontWeight: "bold" }}>
                                                        {pcb.status}
                                                    </Typography>
                                                    {pcb.status === "Reworked" && <Button size="small" variant="outlined" onClick={() => inspectReworkedPcb(pcb.serial)}>Inspect</Button>}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (
                            <Typography color={colors.grey[300]} sx={{ textAlign: "center", p: 3 }}>No failed PCBs recorded.</Typography>
                        )}
                    </CardContent>
                </Card>
            </Box>

            <Dialog open={failureDialog} onClose={() => setFailureDialog(false)}>
                <DialogTitle>Record PCB Failure Details</DialogTitle>
                <DialogContent>
                    <TextField fullWidth label="Defect Location (e.g., C1, R2, U3)" margin="dense" variant="outlined" value={defectLocation} onChange={(e) => setDefectLocation(e.target.value)} sx={{ mt: 2, mb: 2 }}/>
                    <TextField fullWidth label="Failure Reason" margin="dense" variant="outlined" multiline rows={4} value={failureReason} onChange={(e) => setFailureReason(e.target.value)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setFailureDialog(false)}>Cancel</Button>
                    <Button onClick={handleFailureSubmit} variant="contained">Submit</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={notification.open} autoHideDuration={4000} onClose={handleCloseNotification} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: "100%" }}>{notification.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default VisualStation;