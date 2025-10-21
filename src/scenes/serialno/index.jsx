import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, TextField, Button, Card, CardContent, Grid, Alert, Snackbar, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Switch, CircularProgress, FormControlLabel } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import QrCodeIcon from "@mui/icons-material/QrCode";
import PrintIcon from '@mui/icons-material/Print';
import { QRCodeCanvas } from "qrcode.react";
import JSZip from "jszip";
import { styled } from '@mui/material/styles';
import { supabase } from "../../utils/supabaseClient";
import { checkDatabaseConnection } from "../../utils/databaseCheck";

// Styled Components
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


const SerialNumber = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);
    
    // State for inputs
    const [modelName, setModelName] = useState("");
    const [batchCount, setBatchCount] = useState(10);
    const [startingNumber, setStartingNumber] = useState(1);
    const [endNumber, setEndNumber] = useState(10);
    const [useEndNumber, setUseEndNumber] = useState(false);
    
    // State for results and history (history is for UI convenience only)
    const [generatedSerials, setGeneratedSerials] = useState([]);
    const [generationHistory, setGenerationHistory] = useState(() => JSON.parse(localStorage.getItem("generationHistory") || "[]"));
    
    // Dialog states
    const [reprintDialog, setReprintDialog] = useState({ open: false, serials: [] });
    const [reprintReason, setReprintReason] = useState("");

    // UI/Notification state
    const [notification, setNotification] = useState({ open: false, message: "", severity: "success" });
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingModel, setIsFetchingModel] = useState(false);
    const [dbStatus, setDbStatus] = useState({ checked: false, connected: false, message: "Checking..." });
    const [showQRCodes, setShowQRCodes] = useState(false);
    const qrCodesRef = useRef({});

    // --- Effects ---
    useEffect(() => {
        localStorage.setItem("generationHistory", JSON.stringify(generationHistory));
    }, [generationHistory]);
    
    useEffect(() => {
        const checkDb = async () => {
            const result = await checkDatabaseConnection();
            setDbStatus({ checked: true, connected: result.connected, canWrite: result.canWrite, message: result.message });
        };
        checkDb();
    }, []);

    // Fetch last number from DATABASE when model name changes
    useEffect(() => {
        const handler = setTimeout(() => {
            if (modelName.length > 2) {
                const fetchLastNumber = async () => {
                    setIsFetchingModel(true);
                    try {
                        const { data, error } = await supabase.rpc('get_last_sequence_for_model', {
                            p_model_name: modelName.toUpperCase()
                        });
                        
                        if (error) throw error;
                        
                        setStartingNumber(data + 1);

                    } catch (error) {
                        handleError(error, "Could not fetch last serial number.");
                    } finally {
                        setIsFetchingModel(false);
                    }
                };
                fetchLastNumber();
            }
        }, 500);

        return () => clearTimeout(handler);
    }, [modelName]);
    
    useEffect(() => {
        if (useEndNumber) {
            setBatchCount(Math.max(0, endNumber - startingNumber + 1));
        } else {
            setEndNumber(startingNumber + batchCount - 1);
        }
    }, [startingNumber, endNumber, batchCount, useEndNumber]);

    // --- Core Logic & Helper Functions ---
    const handleError = (error, customMessage = null) => {
        console.error(customMessage || 'Error:', error);
        setNotification({
            open: true,
            message: customMessage || `Error: ${error.message || 'Unknown error'}`,
            severity: "error"
        });
    };
    
    const generateSerialNumbers = async () => {
        if (!modelName) {
            handleError(new Error("Please enter a model name."));
            return;
        }

        setIsLoading(true);
        setGeneratedSerials([]);
        setShowQRCodes(false);

        try {
            const modelNameUpper = modelName.toUpperCase();
            const end = useEndNumber ? endNumber : startingNumber + batchCount - 1;
            
            if (end < startingNumber) {
                handleError(new Error("End number cannot be less than the starting number."));
                setIsLoading(false);
                return;
            }

            const { data, error } = await supabase.rpc('generate_serial_batch', {
                p_model_name: modelNameUpper,
                p_start_number: startingNumber,
                p_end_number: end,
            });

            if (error) throw error;
            const result = data[0];

            if (result.generated_count > 0) {
                setGeneratedSerials(result.serial_codes);

                setGenerationHistory(prev => [{
                    modelName: modelNameUpper,
                    date: new Date().toISOString(),
                    startingNumber,
                    count: result.generated_count,
                    serials: result.serial_codes,
                }, ...prev]);

                setNotification({
                    open: true,
                    message: `Successfully generated and saved ${result.generated_count} serials.`,
                    severity: "success"
                });
                
                // Automatically update starting number for the next batch
                setStartingNumber(end + 1);

            } else {
                setNotification({
                    open: true,
                    message: `No new serial numbers were generated. Found ${result.month_duplicates || 0} potential duplicates.`,
                    severity: "warning"
                });
            }
        } catch (error) {
            handleError(error, `Error generating serial numbers: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleConfirmReprint = async () => {
        if (!reprintReason || reprintReason.length < 5) {
            handleError(new Error("A descriptive reason is required for reprinting."));
            return;
        }

        setIsLoading(true);
        try {
            const { data, error } = await supabase.rpc('reprint_serials', {
                p_serial_codes: reprintDialog.serials,
                p_reason: reprintReason
            });

            if (error) throw error;

            setGeneratedSerials(data.map(item => item.serial_code));
            setNotification({
                open: true,
                message: `Successfully reprinted ${data.length} serials. The event has been logged.`,
                severity: "success"
            });

        } catch (error) {
            handleError(error, "Failed to reprint serials.");
        } finally {
            setIsLoading(false);
            setReprintDialog({ open: false, serials: [] });
            setReprintReason("");
        }
    };

    // --- Helper UI Functions ---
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
    };
    
    const downloadQRCodesAsZip = async () => {
        if (generatedSerials.length === 0) return;
        const zip = new JSZip();
        const promises = generatedSerials.map(serial => {
            const canvas = qrCodesRef.current[serial];
            return new Promise(resolve => {
                canvas.toBlob(blob => {
                    zip.file(`${serial}.png`, blob);
                    resolve();
                });
            });
        });

        await Promise.all(promises);
        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${modelName}-qrcodes.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const copyAllSerials = () => {
        navigator.clipboard.writeText(generatedSerials.join('\n'));
        setNotification({ open: true, message: `Copied ${generatedSerials.length} serial numbers`, severity: "success" });
    };

    const handleCloseNotification = () => setNotification(p => ({ ...p, open: false }));
    
    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: colors.primary[500], p: 4, width: "100%" }}>
            <Box sx={{ maxWidth: "1400px", margin: "0 auto", display: "flex", flexDirection: "column", gap: 4 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Box>
                        <Typography variant="h2" color={colors.grey[100]} fontWeight="bold">Serial Number Generator</Typography>
                        <Typography variant="body1" color={colors.grey[300]} sx={{ mt: 1 }}>Format: Model + DD + MonthChar(A-L) + YY + Sequence(0001)</Typography>
                    </Box>
                    <Button variant="contained" size="small" sx={{ bgcolor: dbStatus.connected ? (dbStatus.canWrite ? colors.greenAccent[600] : colors.blueAccent[600]) : colors.redAccent[600] }}>
                        {dbStatus.connected ? (dbStatus.canWrite ? "Database Writable" : "Database Read-Only") : "Database Offline"}
                    </Button>
                </Box>

                <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px" }}>
                    <CardContent sx={{ p: 3 }}>
                        <Grid container spacing={3} alignItems="center">
                            <Grid item xs={12} md={5}>
                                <GameTextField label="Model Name" fullWidth value={modelName} onChange={(e) => setModelName(e.target.value.toUpperCase())} colors={colors} />
                            </Grid>
                             <Grid item xs={12} md={7}>
                                <FormControlLabel control={<Switch checked={useEndNumber} onChange={(e) => setUseEndNumber(e.target.checked)}/>} label={useEndNumber ? "Define by Start/End Numbers" : "Define by Start Number & Batch Count"} sx={{ color: colors.grey[100] }} />
                            </Grid>
                        </Grid>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <GameTextField 
                                    label="Starting Number" 
                                    type="number" 
                                    fullWidth 
                                    value={startingNumber} 
                                    onChange={(e) => setStartingNumber(parseInt(e.target.value) || 1)} 
                                    colors={colors} 
                                    InputProps={{ 
                                        inputProps: { min: 1 },
                                        endAdornment: isFetchingModel ? <CircularProgress size={20} /> : null
                                    }} 
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                {useEndNumber ? (
                                    <GameTextField label="End Number" type="number" fullWidth value={endNumber} onChange={(e) => setEndNumber(parseInt(e.target.value) || startingNumber)} colors={colors} InputProps={{ inputProps: { min: startingNumber } }} />
                                ) : (
                                    <GameTextField label="Batch Count" type="number" fullWidth value={batchCount} onChange={(e) => setBatchCount(parseInt(e.target.value) || 1)} colors={colors} InputProps={{ inputProps: { min: 1 } }} />
                                )}
                            </Grid>
                        </Grid>
                        <Box sx={{ mt: 3, display: "flex", alignItems: "center" }}>
                            <Typography variant="body2" color={colors.grey[300]}>
                                {`Will generate ${batchCount} serials from ${startingNumber} to ${endNumber}`}
                            </Typography>
                            <GameButton variant="contained" onClick={generateSerialNumbers} disabled={isLoading || isFetchingModel} colors={colors} sx={{ ml: "auto" }}>
                                {isLoading ? <CircularProgress size={24} color="inherit" /> : "Generate & Save Serials"}
                            </GameButton>
                        </Box>
                    </CardContent>
                </Card>

                {generatedSerials.length > 0 && (
                    <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px" }}>
                        <CardContent>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                <Typography variant="h4" color={colors.blueAccent[300]} fontWeight="bold">Generated/Reprinted Serials</Typography>
                                <Box>
                                    <IconButton onClick={copyAllSerials} title="Copy all"><ContentCopyIcon /></IconButton>
                                    <IconButton onClick={() => downloadSerials(generatedSerials, `${modelName}-serials`)} title="Download as CSV"><DownloadIcon /></IconButton>
                                    <IconButton onClick={() => setShowQRCodes(!showQRCodes)} title="Show/Hide QR codes"><QrCodeIcon /></IconButton>
                                </Box>
                            </Box>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{generatedSerials[0]} ... {generatedSerials[generatedSerials.length - 1]}</Typography>
                            {showQRCodes && (
                                <Box sx={{ mt: 4 }}>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center' }}>
                                        {generatedSerials.slice(0, 8).map(serial => (
                                            <Box key={serial} sx={{ p: 1, backgroundColor: 'white', borderRadius: '8px', textAlign: 'center' }}>
                                                <QRCodeCanvas value={serial} size={128} ref={(el) => (qrCodesRef.current[serial] = el)} />
                                                <Typography variant="caption" sx={{ fontFamily: 'monospace', display:'block', mt:1, color: 'black' }}>{serial}</Typography>
                                            </Box>
                                        ))}
                                        {generatedSerials.length > 8 && <Typography>... and {generatedSerials.length - 8} more</Typography>}
                                    </Box>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                )}

                {generationHistory.length > 0 && (
                    <Card sx={{ backgroundColor: colors.primary[400], borderRadius: "12px" }}>
                        <CardContent>
                            <Typography variant="h4" color={colors.blueAccent[300]} fontWeight="bold" sx={{ mb: 2 }}>Generation History</Typography>
                            <Grid container spacing={2}>
                                {generationHistory.slice(0, 5).map((item, index) => (
                                    <Grid item xs={12} key={index}>
                                        <Box sx={{ p: 2, backgroundColor: colors.primary[500], borderRadius: "8px" }}>
                                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                                                <Typography variant="h6" color={colors.grey[100]}>{item.modelName}</Typography>
                                                <Typography variant="body2" color={colors.grey[300]}>{new Date(item.date).toLocaleString()}</Typography>
                                            </Box>
                                            <Typography variant="body2" color={colors.grey[300]} mb={1}>
                                                Range: {item.startingNumber} to {item.startingNumber + item.count - 1} ({item.count} serials)
                                            </Typography>
                                            <Button size="small" startIcon={<ContentCopyIcon />} onClick={() => navigator.clipboard.writeText(item.serials.join('\n'))}>Copy</Button>
                                            <Button size="small" color="secondary" startIcon={<PrintIcon />} onClick={() => setReprintDialog({ open: true, serials: item.serials })} sx={{ ml: 1 }}>Reprint</Button>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>
                )}
            </Box>
            
            <Snackbar open={notification.open} autoHideDuration={6000} onClose={handleCloseNotification} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%' }}>{notification.message}</Alert>
            </Snackbar>

            <Dialog open={reprintDialog.open} onClose={() => setReprintDialog({ open: false, serials: [] })} fullWidth>
                <DialogTitle>Confirm Reprint</DialogTitle>
                <DialogContent>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        You are about to reprint {reprintDialog.serials.length} serial numbers. Please provide a reason for the audit log.
                    </Typography>
                    <TextField autoFocus margin="dense" label="Reason for Reprint (e.g., 'Damaged labels on shop floor')" type="text" fullWidth variant="outlined" value={reprintReason} onChange={(e) => setReprintReason(e.target.value)} />
                    <Box sx={{ mt: 2, p: 1, border: '1px solid grey', borderRadius: 1, maxHeight: 100, overflowY: 'auto' }}>
                        <Typography variant="caption">{reprintDialog.serials.join(', ')}</Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setReprintDialog({ open: false, serials: [] })}>Cancel</Button>
                    <Button onClick={handleConfirmReprint} variant="contained" color="primary" disabled={isLoading}>
                        {isLoading ? <CircularProgress size={24} /> : "Confirm & Reprint"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SerialNumber;