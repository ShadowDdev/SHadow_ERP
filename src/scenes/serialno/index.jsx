import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { tokens } from "../../theme";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const SerialNo = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [modelName, setModelName] = useState("");
  const [batchCount, setBatchCount] = useState(1);
  const [endNumber, setEndNumber] = useState(1);
  const [generatedSerials, setGeneratedSerials] = useState([]);
  const [generationHistory, setGenerationHistory] = useState([]);
  const [allGeneratedSerials, setAllGeneratedSerials] = useState([]);
  const [startingNumber, setStartingNumber] = useState(10001);
  const [showDialog, setShowDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem("generationHistory")) || [];
    const savedAll = JSON.parse(localStorage.getItem("allGeneratedSerials")) || [];
    const savedStarting = parseInt(localStorage.getItem("startingNumber"), 10) || 10001;

    setGenerationHistory(savedHistory);
    setAllGeneratedSerials(savedAll);
    setStartingNumber(savedStarting);
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    localStorage.setItem("generationHistory", JSON.stringify(generationHistory));
    localStorage.setItem("allGeneratedSerials", JSON.stringify(allGeneratedSerials));
    localStorage.setItem("startingNumber", startingNumber.toString());
  }, [generationHistory, allGeneratedSerials, startingNumber]);

  const generateUniqueSerialNumber = (model, batch, num) => {
    return `${model}-${batch}-${num}`;
  };

  const handleGenerateSerials = () => {
    const newSerials = [];
    for (let i = 0; i < endNumber; i++) {
      const serialNum = startingNumber + allGeneratedSerials.length + i;
      const serial = generateUniqueSerialNumber(modelName, batchCount, serialNum);
      if (!allGeneratedSerials.includes(serial)) {
        newSerials.push(serial);
      }
    }

    if (newSerials.length > 0) {
      setGeneratedSerials(newSerials);
      setGenerationHistory((prev) => [
        ...prev,
        { modelName, batchCount, serials: newSerials },
      ]);
      setAllGeneratedSerials((prev) => [...prev, ...newSerials]);
      setBatchCount(batchCount + 1);
      setEndNumber(1);
    }
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(generatedSerials.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Box m="20px">
      <Typography variant="h3" mb="20px" color={colors.grey[100]}>
        Serial Number Generator
      </Typography>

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
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" gap="15px" flexWrap="wrap" mb="20px">
            <TextField
              label="Model Name"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              variant="outlined"
              sx={{ flex: "1" }}
            />
            <TextField
              type="number"
              label="How Many?"
              value={endNumber}
              onChange={(e) => setEndNumber(Number(e.target.value))}
              variant="outlined"
              sx={{ width: "150px" }}
            />
            <Button
              variant="contained"
              color="secondary"
              onClick={handleGenerateSerials}
              sx={{ height: "56px" }}
            >
              Generate
            </Button>
          </Box>

          {generatedSerials.length > 0 && (
            <Box>
              <Typography variant="h5" mb="10px" color={colors.grey[100]}>
                Generated Serials:
              </Typography>
              <Box
                sx={{
                  backgroundColor: colors.primary[500],
                  borderRadius: "8px",
                  padding: "15px",
                  border: `1px solid ${colors.primary[300]}`,
                  maxHeight: "250px",
                  overflowY: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                {generatedSerials.map((serial, idx) => (
                  <Typography key={idx} color={colors.grey[100]}>
                    {serial}
                  </Typography>
                ))}
              </Box>
              <Button
                startIcon={<ContentCopyIcon />}
                onClick={handleCopyAll}
                sx={{ mt: 2 }}
                variant="outlined"
                color="secondary"
              >
                {copied ? "Copied!" : "Copy All"}
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* History */}
      <Box mt="30px">
        <Typography variant="h4" mb="15px" color={colors.grey[100]}>
          Generation History
        </Typography>
        {generationHistory.length === 0 ? (
          <Typography color={colors.grey[300]}>No history yet.</Typography>
        ) : (
          generationHistory.map((gen, idx) => (
            <Card
              key={idx}
              sx={{
                mb: 2,
                backgroundColor: colors.primary[400],
                border: `1px solid ${colors.primary[300]}`,
              }}
            >
              <CardContent>
                <Typography variant="h6" color={colors.grey[100]}>
                  {gen.modelName} — Batch {gen.batchCount}
                </Typography>
<<<<<<< Updated upstream
                {gen.serials.map((serial, i) => (
                  <Typography key={i} color={colors.grey[300]}>
                    {serial}
                  </Typography>
                ))}
              </CardContent>
            </Card>
          ))
=======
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
                  Generation History
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<FileDownloadIcon />}
                  onClick={() => exportDataAsJson(generationHistory, "serial-numbers-history")}
                  sx={{
                    backgroundColor: colors.blueAccent[600],
                    color: colors.grey[100],
                    "&:hover": {
                      backgroundColor: colors.blueAccent[700],
                    }
                  }}
                >
                  Export History JSON
                </Button>
              </Box>
              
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
          </Card>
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
>>>>>>> Stashed changes
        )}
      </Box>

      {/* Next Day Dialog */}
      <Dialog open={showDialog} onClose={() => setShowDialog(false)}>
        <DialogTitle>Next Day Setup</DialogTitle>
        <DialogContent>
          <Typography>
            Do you want to continue from the last number or set a new starting
            number?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setStartingNumber(startingNumber + 1);
              setShowDialog(false);
            }}
          >
            Continue
          </Button>
          <Button
            onClick={() => {
              setStartingNumber(10001);
              setShowDialog(false);
            }}
          >
            Reset
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SerialNo;