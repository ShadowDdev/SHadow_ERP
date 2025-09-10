import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import { 
  mockProductionOrders, 
  mockPcbModels, 
  getCurrentStages
} from "../../data/mockData";
import Header from "../../components/Header";

const DailyProduction = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const stages = getCurrentStages();

  // Group orders by PCB model and count PCBs in each stage
  const getProductionSummary = () => {
    const summary = {};
    
    // Initialize summary structure
    mockPcbModels.forEach(model => {
      summary[model.id] = {
        id: model.id,
        pcbModel: model.model_name,
        modelCode: model.model_code,
        totalQuantity: 0,
        customer: 'Various', // Will be updated if single customer
        ...Object.fromEntries(stages.map(stage => [stage.stage_name, 0]))
      };
    });

    // Count PCBs in each stage for each model
    mockProductionOrders
      .filter(order => order.status === "In Progress")
      .forEach(order => {
        const modelSummary = summary[order.pcb_model_id];
        if (modelSummary) {
          modelSummary.totalQuantity += order.quantity;
          
          // Find the current stage name
          const currentStage = stages.find(stage => stage.id === order.current_stage_id);
          if (currentStage) {
            modelSummary[currentStage.stage_name] += order.quantity;
          }
          
          // If only one customer for this model, show customer name
          if (modelSummary.customer === 'Various') {
            modelSummary.customer = order.customer_name;
          } else if (modelSummary.customer !== order.customer_name) {
            modelSummary.customer = 'Multiple Customers';
          }
        }
      });

    return Object.values(summary).filter(item => item.totalQuantity > 0);
  };

  const productionData = getProductionSummary();

  const columns = [
    {
      field: "orderNumber",
      headerName: "Order Number",
      flex: 1,
      cellClassName: "name-column--cell",
    },
    {
      field: "pcbModel",
      headerName: "PCB Model",
      flex: 1,
    },
    {
      field: "modelCode",
      headerName: "Model Code",
      flex: 0.8,
    },
    {
      field: "customer",
      headerName: "Customer",
      flex: 1,
    },
    {
      field: "quantity",
      headerName: "Quantity",
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.5,
    },
    {
      field: "currentStage",
      headerName: "Current Stage",
      flex: 1,
      renderCell: ({ row: { currentStage, stageId } }) => {
        // Get the current stage data to access its color
        const currentStageData = getStageById(stageId);
        const stageColor = currentStageData ? currentStageData.color : colors.grey[700];
        
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={stageColor}
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {currentStage}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "progress",
      headerName: "Progress %",
      flex: 0.6,
      renderCell: ({ row: { progress } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              progress >= 80
                ? colors.greenAccent[600]
                : progress >= 50
                ? colors.blueAccent[600]
                : colors.redAccent[600]
            }
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {progress}%
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "priority",
      headerName: "Priority",
      flex: 0.6,
      renderCell: ({ row: { priority } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              priority === "High"
                ? colors.redAccent[600]
                : priority === "Medium"
                ? colors.blueAccent[600]
                : colors.greenAccent[600]
            }
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {priority}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "expectedCompletion",
      headerName: "Expected Completion",
      flex: 1,
    },
    {
      field: "status",
      headerName: "Status",
      flex: 0.8,
      renderCell: ({ row: { status } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              status === "On Track" ? colors.greenAccent[600] : colors.redAccent[600]
            }
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {status}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "complexity",
      headerName: "Complexity",
      flex: 0.7,
    },
  ];

  return (
    <Box m="20px">
      <Header
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
        title="DAILY PRODUCTION SUMMARY"
        subtitle="PCB count by model and manufacturing stage"
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
=======
        title="DAILY PRODUCTION"
        subtitle="Current PCBs in Production Pipeline"
>>>>>>> Stashed changes
      />
      <Box
        m="40px 0 0 0"
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .name-column--cell": {
            color: colors.greenAccent[300],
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
          "& .MuiCheckbox-root": {
            color: `${colors.greenAccent[200]} !important`,
          },
          "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
            color: `${colors.grey[100]} !important`,
          },
        }}
      >
        <DataGrid 
          rows={productionData} 
          columns={columns} 
          checkboxSelection
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  );
};

export default DailyProduction;
