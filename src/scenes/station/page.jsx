import React, { useState, useEffect, useRef, useCallback } from "react";
import { Box, Typography, Card, CardContent, Grid, TextField, Button, Snackbar, Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import { supabase } from "../../utils/supabaseClient"; // Ensure this path is correct

const Station = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);
    
    // Notification state
    const [notification, setNotification] = useState({ open: false, message: "", severity: "success" });
    
    // Data state, now initialized with zeros and populated from the database
    const [stageData, setStageData] = useState({
        target: 80, // This can be dynamic later if needed
        stages: [
            { name: "STAGE 1", done: 0 },
            { name: "STAGE 2", done: 0 },
            { name: "FINAL STAGE", done: 0 },
            { name: "REWORK STAGE", done: 0 }
        ]
    });

    // Fetches the latest counts from the database
    const fetchCounts = useCallback(async () => {
        const { data, error } = await supabase.rpc('get_daily_station_counts');
        
        if (error) {
            console.error("Error fetching counts:", error);
            setNotification({ open: true, message: "Could not load daily production counts.", severity: "error" });
            return;
        }

        setStageData(prevData => ({
            ...prevData,
            stages: prevData.stages.map(stage => {
                const dbStage = data.find(d => d.stage_name === stage.name);
                return { ...stage, done: dbStage ? dbStage.done_count : 0 };
            })
        }));
    }, []);

    // Fetch counts on initial load and set up a polling interval to refresh data
    useEffect(() => {
        fetchCounts(); // Initial fetch
        const interval = setInterval(() => {
            fetchCounts(); // Refresh every 30 seconds
        }, 30000);
        return () => clearInterval(interval); // Cleanup on component unmount
    }, [fetchCounts]);
    
    // (Helper functions for UI color and focus management remain the same)
    const getProgressColor = (done, target, stageName = "") => {
        if (stageName.toLowerCase().includes('rework')) return getReworkProgressColor(done);
        const percentage = (done / target) * 100;
        if (percentage <= 50) return `rgb(255, ${Math.round(165 * (percentage / 50))}, 0)`;
        if (percentage <= 100) return `rgb(${Math.round(255 - (255 * ((percentage - 50) / 50)))}, ${Math.round(165 + (90 * ((percentage - 50) / 50)))}, 0)`;
        return 'rgb(0, 255, 0)';
    };
    const getReworkProgressColor = (done, maxRework = 20) => {
        const percentage = Math.min((done / maxRework) * 100, 100);
        if (percentage <= 25) return 'rgb(0, 255, 0)';
        if (percentage <= 50) return `rgb(${Math.round(255 * ((percentage - 25) / 25))}, 255, 0)`;
        if (percentage <= 75) return `rgb(255, ${Math.round(165 - (165 * ((percentage - 50) / 25)))}, 0)`;
        return 'rgb(255, 0, 0)';
    };
    const [scanInput, setScanInput] = useState("");
    const inputRef = useRef(null);
    useEffect(() => {
        const focusInput = () => inputRef.current?.focus();
        focusInput();
        const focusInterval = setInterval(() => {
            if (document.activeElement !== inputRef.current) focusInput();
        }, 500);
        document.addEventListener('click', focusInput);
        return () => {
            clearInterval(focusInterval);
            document.removeEventListener('click', focusInput);
        };
    }, []);

    // MAIN SUBMIT LOGIC - Now calls the database function
    const processSubmit = async () => {
        const scanValue = scanInput.trim();
        setScanInput(""); // Clear input immediately
        
        const scanParts = scanValue.split('*');
        if (scanParts.length !== 2) {
            setNotification({ open: true, message: "Invalid format. Expected: prefix*serialNumber", severity: "error" });
            return;
        }

        const prefix = scanParts[0].toUpperCase();
        const serialNumber = scanParts[1];
        
        try {
            const { data: message, error } = await supabase.rpc('process_station_scan', {
                p_serial_code: serialNumber,
                p_station_prefix: prefix
            });
            
            if (error) throw error;
            
            if (message.startsWith('SUCCESS:')) {
                setNotification({ open: true, message, severity: "success" });
                fetchCounts(); // Refresh the UI with the new count
            } else {
                // Show the specific business logic error from the DB (e.g., "Duplicate scan")
                setNotification({ open: true, message, severity: "error" });
            }
            
        } catch (dbError) {
            console.error("Database call failed:", dbError);
            setNotification({ open: true, message: `Database error: ${dbError.message}`, severity: "error" });
        }
    };

    const handleScanInputChange = (e) => setScanInput(e.target.value);
    const handleScanSubmit = (e) => (e.key === 'Enter' && scanInput.trim()) && processSubmit();
    const handleButtonSubmit = () => scanInput.trim() && processSubmit();
    const handleCloseNotification = () => setNotification({ ...notification, open: false });

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: colors.primary[500], p: 4, width: "100%" }}>
            <Box sx={{ maxWidth: "1400px", margin: "0 auto", display: "flex", flexDirection: "column", gap: 4 }}>
                {/* Input Card */}
                <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px" }}>
                    <CardContent sx={{ p: 4 }}>
                        <Typography variant="h5" color={colors.greenAccent[400]} fontWeight="bold">Scanner Instructions</Typography>
                        <Typography variant="body1" color={colors.grey[300]}>Scan format: <strong>prefix*serialNumber</strong></Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 1, mb: 2, p: 1, backgroundColor: colors.primary[500], borderRadius: "4px" }}>
                            <Typography variant="body2" color={colors.grey[100]}><strong>S1*</strong> = Stage 1</Typography>
                            <Typography variant="body2" color={colors.grey[100]}><strong>S2*</strong> = Stage 2</Typography>
                            <Typography variant="body2" color={colors.grey[100]}><strong>FS*</strong> = Final Stage</Typography>
                            <Typography variant="body2" color={colors.grey[100]}><strong>RW*</strong> = Rework Stage</Typography>
                        </Box>
                        <Box sx={{ display: "flex", gap: 2 }}>
                            <TextField fullWidth variant="outlined" value={scanInput} onChange={handleScanInputChange} onKeyDown={handleScanSubmit} placeholder="Scan or enter code..." autoFocus inputRef={inputRef} InputProps={{ sx: { backgroundColor: colors.primary[500], color: colors.grey[100], fontSize: "1.5rem", height: "70px", borderRadius: "8px" } }}/>
                            <Button variant="contained" onClick={handleButtonSubmit} disabled={!scanInput.trim()} sx={{ minWidth: "120px", height: "70px", fontSize: "1.2rem", backgroundColor: colors.blueAccent[600], '&:hover': { backgroundColor: colors.blueAccent[700] } }}>SUBMIT</Button>
                        </Box>
                    </CardContent>
                </Card>

                {/* Target Display */}
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Box sx={{ px: 6, py: 2, border: `2px solid ${colors.blueAccent[400]}`, borderRadius: "8px" }}>
                        <Typography variant="h2" fontWeight="bold" color={colors.grey[100]} textAlign="center">TARGET: {stageData.target} UNITS</Typography>
                    </Box>
                </Box>

                {/* Production Stages Grid */}
                <Grid container spacing={3}>
                    {stageData.stages.map((stage) => {
                        const isRework = stage.name.toLowerCase().includes('rework');
                        const borderColor = getProgressColor(stage.done, stageData.target, stage.name);
                        const percentage = stageData.target > 0 ? Math.round((stage.done / stageData.target) * 100) : 0;
                        
                        return (
                            <Grid item xs={12} sm={6} md={3} key={stage.name}>
                                <Card sx={{ backgroundColor: colors.primary[500], border: `2px solid ${borderColor}`, borderRadius: "12px", height: "260px", display: "flex", flexDirection: "column", boxShadow: `0 8px 32px ${borderColor}40` }}>
                                    <Box sx={{ backgroundColor: colors.primary[400], p: 1.5 }}>
                                        <Typography variant="h4" fontWeight="bold" color={colors.grey[100]} textAlign="center">{stage.name}</Typography>
                                    </Box>
                                    <Box sx={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", p: 2 }}>
                                        <Typography variant="h1" fontWeight="bold" color={colors.grey[100]} sx={{ fontSize: "5rem", textAlign: "center", mb: 3 }}>{stage.done}</Typography>
                                    </Box>
                                    <Box sx={{ p: 2, pt: 0 }}>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                                            <Typography variant="body2" sx={{ color: colors.grey[300] }}>Target: {stageData.target}</Typography>
                                            <Typography variant="body2" fontWeight="bold" sx={{ color: borderColor }}>{isRework ? `${stage.done} items` : `${percentage}%`}</Typography>
                                        </Box>
                                        <Box sx={{ height: "6px", backgroundColor: colors.grey[700], borderRadius: "3px", overflow: "hidden" }}>
                                            <Box sx={{ height: "100%", width: isRework ? `${Math.min((stage.done / 20) * 100, 100)}%` : `${Math.min(percentage, 100)}%`, backgroundColor: borderColor }}/>
                                        </Box>
                                    </Box>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            </Box>
            
            <Snackbar open={notification.open} autoHideDuration={4000} onClose={handleCloseNotification} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%', fontWeight: 'bold' }}>{notification.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default Station;