
import React from "react";
import { Box, TextField, Typography, Card, CardContent, Grid, Chip, Button } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";

const Station = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  return (
    <Box 
      sx={{ 
        minHeight: "100vh",
        backgroundColor: colors.primary[500],
        p: 3,
        overflow: "auto",
        width: "100%"
      }}
    >
      {/* Header */}
      <Box textAlign="center" mb={4}>
        <Typography variant="h2" color={colors.grey[100]} fontWeight="bold" mb={1}>
          Ginix Scanning System
        </Typography>
        <Typography variant="h5" color={colors.grey[300]}>
          Scan PCBs with prefix format: S1#PCB-001, S2#PCB-002, etc.
        </Typography>
        <Typography variant="body1" color={colors.grey[300]} mt={1}>
          Stage is automatically detected from scanner prefix
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} md={6}>
          {/* Current Station */}
          <Card sx={{ backgroundColor: colors.primary[400], mb: 3, border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Typography variant="h4" color={colors.grey[100]} fontWeight="bold" mb={1}>
                Current Station
              </Typography>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Scan a PCB to auto-detect the manufacturing stage
              </Typography>
              <Box 
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 2,
                  borderRadius: 1,
                  border: `1px solid ${colors.blueAccent[700]}`
                }}
              >
                <Typography variant="h6" color={colors.blueAccent[300]} fontWeight="bold">
                  Ready to scan
                </Typography>
                <Typography variant="body2" color={colors.grey[400]} mt={1}>
                  Type a PCB code in the scanner input to see live detection
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Quick Reference */}
          <Card sx={{ backgroundColor: colors.primary[400], mb: 3, border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Typography variant="h4" color={colors.grey[100]} fontWeight="bold" mb={1}>
                Quick Reference
              </Typography>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Scanner prefixes and supported stages
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Box 
                    sx={{ 
                      backgroundColor: colors.primary[600],
                      p: 1.5,
                      borderRadius: 1,
                      border: `1px solid ${colors.blueAccent[700]}`,
                      mb: 1
                    }}
                  >
                    <Typography variant="h6" color={colors.blueAccent[300]} fontWeight="bold">
                      S1
                    </Typography>
                    <Typography variant="body2" color={colors.grey[300]}>
                      PCB Entry
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box 
                    sx={{ 
                      backgroundColor: colors.primary[600],
                      p: 1.5,
                      borderRadius: 1,
                      border: `1px solid ${colors.blueAccent[700]}`,
                      mb: 1
                    }}
                  >
                    <Typography variant="h6" color={colors.blueAccent[300]} fontWeight="bold">
                      S2
                    </Typography>
                    <Typography variant="body2" color={colors.grey[300]}>
                      Solder Paste
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box 
                    sx={{ 
                      backgroundColor: colors.primary[600],
                      p: 1.5,
                      borderRadius: 1,
                      border: `1px solid ${colors.blueAccent[700]}`,
                      mb: 1
                    }}
                  >
                    <Typography variant="h6" color={colors.blueAccent[300]} fontWeight="bold">
                      S3
                    </Typography>
                    <Typography variant="body2" color={colors.grey[300]}>
                      Pick and Place
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box 
                    sx={{ 
                      backgroundColor: colors.primary[600],
                      p: 1.5,
                      borderRadius: 1,
                      border: `1px solid ${colors.blueAccent[700]}`,
                      mb: 1
                    }}
                  >
                    <Typography variant="h6" color={colors.blueAccent[300]} fontWeight="bold">
                      S4
                    </Typography>
                    <Typography variant="body2" color={colors.grey[300]}>
                      Inspection
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} md={6}>
          {/* Scanner Input */}
          <Card sx={{ backgroundColor: colors.primary[400], mb: 3, border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Typography variant="h4" color={colors.grey[100]} fontWeight="bold">
                  🔍 Scanner Input
                </Typography>
              </Box>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Auto-detecting stage from scan input
              </Typography>
              
              <TextField
                defaultValue=""
                autoFocus
                fullWidth
                placeholder="Type: S1#PCB-001, S2#PCB-002, etc."
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: colors.primary[600],
                    fontSize: "18px",
                    "& fieldset": {
                      borderColor: colors.grey[600],
                    },
                    "&:hover fieldset": {
                      borderColor: colors.blueAccent[400],
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: colors.blueAccent[300],
                    }
                  },
                  "& .MuiOutlinedInput-input": {
                    color: colors.grey[100],
                    padding: "12px 14px"
                  }
                }}
              />
              
              <Typography variant="body2" color={colors.grey[400]} mb={2}>
                Enter PCB barcode to process • Format: [Prefix]#[Serial Number]
              </Typography>
              
              <Button
                variant="contained"
                fullWidth
                sx={{
                  backgroundColor: colors.blueAccent[600],
                  color: "#fff",
                  py: 1.5,
                  fontSize: "16px",
                  "&:hover": {
                    backgroundColor: colors.blueAccent[700]
                  }
                }}
              >
                Process Scan
              </Button>
            </CardContent>
          </Card>

          {/* Recent Scans */}
          <Card sx={{ backgroundColor: colors.primary[400], mb: 3, border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Typography variant="h4" color={colors.grey[100]} fontWeight="bold" mb={1}>
                Recent Scans
              </Typography>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Last processed scan results
              </Typography>
              
              <Box sx={{ minHeight: 200 }}>
                <Box 
                  sx={{ 
                    backgroundColor: colors.primary[600],
                    p: 2,
                    borderRadius: 1,
                    mb: 1,
                    border: `1px solid ${colors.greenAccent[700]}`
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body1" color={colors.grey[100]} fontWeight="bold">
                      PCB-001-2024
                    </Typography>
                    <Typography variant="body2" color={colors.grey[400]}>
                      14:32:15
                    </Typography>
                  </Box>
                  <Typography 
                    variant="body2" 
                    color={colors.greenAccent[300]}
                  >
                    S1 → Solder Paste
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    backgroundColor: colors.primary[600],
                    p: 2,
                    borderRadius: 1,
                    mb: 1,
                    border: `1px solid ${colors.greenAccent[700]}`
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body1" color={colors.grey[100]} fontWeight="bold">
                      PCB-002-2024
                    </Typography>
                    <Typography variant="body2" color={colors.grey[400]}>
                      14:31:42
                    </Typography>
                  </Box>
                  <Typography 
                    variant="body2" 
                    color={colors.greenAccent[300]}
                  >
                    S2 → Pick and Place
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    backgroundColor: colors.primary[600],
                    p: 2,
                    borderRadius: 1,
                    mb: 1,
                    border: `1px solid ${colors.redAccent[700]}`
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body1" color={colors.grey[100]} fontWeight="bold">
                      PCB-003-2024
                    </Typography>
                    <Typography variant="body2" color={colors.grey[400]}>
                      14:30:18
                    </Typography>
                  </Box>
                  <Typography 
                    variant="body2" 
                    color={colors.redAccent[300]}
                  >
                    Error: Invalid format
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Bottom Section */}
      <Grid container spacing={3}>
        {/* Scanner Prefixes */}
        <Grid item xs={12} md={6}>
          <Card sx={{ backgroundColor: colors.primary[400], border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Typography variant="h5" color={colors.grey[100]} fontWeight="bold" mb={1}>
                Scanner Prefixes
              </Typography>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Prefix mappings for each manufacturing stage
              </Typography>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={1}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="S1"
                  sx={{ 
                    backgroundColor: "#3B82F6",
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 40
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  PCB Entry
                </Typography>
              </Box>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={1}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="S2"
                  sx={{ 
                    backgroundColor: "#10B981",
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 40
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Solder Paste Preparation
                </Typography>
              </Box>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={1}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="S3"
                  sx={{ 
                    backgroundColor: "#F59E0B",
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 40
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Pick and Place
                </Typography>
              </Box>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={1}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="S4"
                  sx={{ 
                    backgroundColor: "#EF4444",
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 40
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Inspection
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Keyboard Shortcuts */}
        <Grid item xs={12} md={6}>
          <Card sx={{ backgroundColor: colors.primary[400], border: `1px solid ${colors.grey[700]}` }}>
            <CardContent>
              <Typography variant="h5" color={colors.grey[100]} fontWeight="bold" mb={1}>
                Keyboard Shortcuts
              </Typography>
              <Typography variant="body2" color={colors.grey[300]} mb={2}>
                Quick actions while scanning
              </Typography>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={2}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="F2"
                  sx={{ 
                    backgroundColor: colors.blueAccent[600],
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 60
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Toggle Pass/Fail
                </Typography>
              </Box>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={2}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="Esc"
                  sx={{ 
                    backgroundColor: colors.blueAccent[600],
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 60
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Clear Input
                </Typography>
              </Box>
              <Box 
                display="flex" 
                alignItems="center" 
                mb={2}
                sx={{ 
                  backgroundColor: colors.primary[600],
                  p: 1.5,
                  borderRadius: 1
                }}
              >
                <Chip 
                  label="Enter"
                  sx={{ 
                    backgroundColor: colors.blueAccent[600],
                    color: "#fff",
                    fontWeight: "bold",
                    mr: 2,
                    minWidth: 60
                  }}
                />
                <Typography variant="body1" color={colors.grey[100]}>
                  Process scan
                </Typography>
              </Box>
              <Typography variant="body2" color={colors.grey[400]} mt={2} fontStyle="italic">
                Input automatically focused for quick scanning workflow
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Station;
