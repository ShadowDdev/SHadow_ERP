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
                {gen.serials.map((serial, i) => (
                  <Typography key={i} color={colors.grey[300]}>
                    {serial}
                  </Typography>
                ))}
              </CardContent>
            </Card>
          ))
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