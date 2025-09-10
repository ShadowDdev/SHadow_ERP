import React, { useState } from "react";
import { 
  Box, 
  Typography, 
  useTheme, 
  Button, 
  TextField, 
  IconButton,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { mockManufacturingStages } from "../../data/mockData";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";

const StagesManagement = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  // Local state for stages (in real app, this would be connected to backend/context)
  const [stages, setStages] = useState(mockManufacturingStages);
  const [editingStage, setEditingStage] = useState(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newStageName, setNewStageName] = useState("");

  // Generate automatic colors based on stage count
  const generateStageColor = (index, total) => {
    const hue = (index / total) * 240; // Range from 0 to 240 degrees (blue to red spectrum)
    return `hsl(${hue}, 70%, 60%)`;
  };

  const handleEditStage = (stageId) => {
    const stage = stages.find(s => s.id === stageId);
    setEditingStage({
      ...stage,
      originalName: stage.stage_name
    });
  };

  const handleSaveEdit = () => {
    setStages(prevStages => 
      prevStages.map(stage => 
        stage.id === editingStage.id 
          ? { ...stage, stage_name: editingStage.stage_name }
          : stage
      )
    );
    setEditingStage(null);
  };

  const handleCancelEdit = () => {
    setEditingStage(null);
  };

  const handleDeleteStage = (stageId) => {
    if (stages.length <= 1) {
      alert("Cannot delete the last stage. At least one stage is required.");
      return;
    }
    
    if (window.confirm("Are you sure you want to delete this stage? This action cannot be undone.")) {
      const newStages = stages
        .filter(stage => stage.id !== stageId)
        .map((stage, index) => ({
          ...stage,
          stage_order: index + 1,
          color: generateStageColor(index, stages.length - 1)
        }));
      setStages(newStages);
    }
  };

  const handleAddStage = () => {
    if (!newStageName.trim()) {
      alert("Please enter a stage name.");
      return;
    }

    const newStageId = Math.max(...stages.map(s => s.id)) + 1;
    const newStageOrder = stages.length + 1;
    
    const newStage = {
      id: newStageId,
      stage_name: newStageName.trim(),
      stage_order: newStageOrder,
      color: generateStageColor(stages.length, newStageOrder)
    };

    setStages([...stages, newStage]);
    setNewStageName("");
    setIsAddDialogOpen(false);
  };

  const handleMoveStage = (stageId, direction) => {
    const currentIndex = stages.findIndex(s => s.id === stageId);
    if (
      (direction === "up" && currentIndex === 0) ||
      (direction === "down" && currentIndex === stages.length - 1)
    ) {
      return; // Can't move further
    }

    const newStages = [...stages];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    
    // Swap stages
    [newStages[currentIndex], newStages[targetIndex]] = [newStages[targetIndex], newStages[currentIndex]];
    
    // Update stage orders
    newStages.forEach((stage, index) => {
      stage.stage_order = index + 1;
    });

    setStages(newStages);
  };

  const columns = [
    { 
      field: "stage_order", 
      headerName: "Order", 
      width: 80,
      type: "number"
    },
    { 
      field: "stage_name", 
      headerName: "Stage Name", 
      flex: 1,
      renderCell: ({ row }) => {
        if (editingStage && editingStage.id === row.id) {
          return (
            <TextField
              value={editingStage.stage_name}
              onChange={(e) => setEditingStage({...editingStage, stage_name: e.target.value})}
              size="small"
              autoFocus
              sx={{ width: "100%" }}
            />
          );
        }
        return row.stage_name;
      }
    },
    { 
      field: "color", 
      headerName: "Color", 
      width: 120,
      renderCell: ({ row }) => (
        <Box display="flex" alignItems="center">
          <Box
            width="20px"
            height="20px"
            backgroundColor={row.color}
            borderRadius="4px"
            marginRight="8px"
          />
          <Typography variant="body2">{row.color}</Typography>
        </Box>
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 200,
      renderCell: ({ row }) => (
        <Box>
          {editingStage && editingStage.id === row.id ? (
            <>
              <IconButton onClick={handleSaveEdit} color="primary" size="small">
                <SaveIcon />
              </IconButton>
              <IconButton onClick={handleCancelEdit} color="secondary" size="small">
                <CancelIcon />
              </IconButton>
            </>
          ) : (
            <>
              <IconButton onClick={() => handleEditStage(row.id)} color="primary" size="small">
                <EditIcon />
              </IconButton>
              <IconButton onClick={() => handleDeleteStage(row.id)} color="error" size="small">
                <DeleteIcon />
              </IconButton>
              <IconButton 
                onClick={() => handleMoveStage(row.id, "up")} 
                disabled={row.stage_order === 1}
                size="small"
              >
                ↑
              </IconButton>
              <IconButton 
                onClick={() => handleMoveStage(row.id, "down")} 
                disabled={row.stage_order === stages.length}
                size="small"
              >
                ↓
              </IconButton>
            </>
          )}
        </Box>
      )
    }
  ];

  return (
    <Box m="20px">
      <Header
        title="MANUFACTURING STAGES MANAGEMENT"
        subtitle="Edit stage names, order, and manage your production workflow"
      />

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ backgroundColor: colors.primary[400] }}>
            <CardContent>
              <Typography variant="h4" color={colors.greenAccent[500]}>
                {stages.length}
              </Typography>
              <Typography variant="h6">
                Total Stages
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Card sx={{ backgroundColor: colors.primary[400] }}>
            <CardContent>
              <Typography variant="h6" mb={1}>
                Current Production Flow:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {stages.map((stage, index) => (
                  <React.Fragment key={stage.id}>
                    <Chip 
                      label={stage.stage_name}
                      sx={{ 
                        backgroundColor: stage.color,
                        color: colors.grey[100]
                      }}
                    />
                    {index < stages.length - 1 && (
                      <Typography variant="body1" sx={{ alignSelf: "center" }}>
                        →
                      </Typography>
                    )}
                  </React.Fragment>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add New Stage Button */}
      <Box mb={2}>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => setIsAddDialogOpen(true)}
          sx={{ 
            backgroundColor: colors.blueAccent[700],
            "&:hover": { backgroundColor: colors.blueAccent[800] }
          }}
        >
          Add New Stage
        </Button>
      </Box>

      {/* DataGrid */}
      <Box
        height="60vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
          },
        }}
      >
        <DataGrid
          rows={stages}
          columns={columns}
          disableRowSelectionOnClick
          hideFooterPagination
        />
      </Box>

      {/* Add Stage Dialog */}
      <Dialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)}>
        <DialogTitle>Add New Manufacturing Stage</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Stage Name"
            fullWidth
            variant="outlined"
            value={newStageName}
            onChange={(e) => setNewStageName(e.target.value)}
            placeholder="e.g., Final Inspection, Shipping Prep"
          />
          <Typography variant="body2" color="textSecondary" mt={1}>
            The new stage will be added at the end of the production flow.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddStage} variant="contained">Add Stage</Button>
        </DialogActions>
      </Dialog>

      {/* Warning Box */}
      <Box 
        mt={3} 
        p={2} 
        backgroundColor={colors.redAccent[800]} 
        borderRadius="8px"
        border={`1px solid ${colors.redAccent[500]}`}
      >
        <Typography variant="h6" color={colors.redAccent[100]} mb={1}>
          ⚠️ Important Notice
        </Typography>
        <Typography variant="body2" color={colors.redAccent[100]}>
          Changes made here will update the production workflow across all dashboard pages. 
          In a production environment, this would update the database and all related production orders.
          <br/><br/>
          <strong>Note:</strong> This is a demo interface. In the current implementation, changes are only 
          stored locally and will reset when you refresh the page. To make changes persistent, 
          modify the `mockManufacturingStages` array directly in `/src/data/mockData.js`.
        </Typography>
      </Box>
    </Box>
  );
};

export default StagesManagement;
