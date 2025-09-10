import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { mockProductionOrders } from "../../data/mockData";

const InProductionPage = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Filter for orders currently in production
  const inProductionData = mockProductionOrders.filter(
    order => order.status === "In Production"
  );

  const columns = [
    { field: "id", headerName: "Order ID", flex: 0.5 },
    { field: "pcb_model_id", headerName: "PCB Model", flex: 0.7 },
    { 
      field: "priority", 
      headerName: "Priority", 
      flex: 0.5,
      renderCell: ({ row: { priority } }) => {
        const colors_priority = {
          "High": colors.redAccent[500],
          "Medium": colors.blueAccent[500],
          "Low": colors.greenAccent[500]
        };
        return (
          <Box
            width="80px"
            m="0 auto"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={colors_priority[priority]}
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
      field: "quantity", 
      headerName: "Quantity", 
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.5
    },
    { 
      field: "progress", 
      headerName: "Progress", 
      flex: 0.7,
      renderCell: ({ row: { progress } }) => {
        const progressValue = parseInt(progress.replace('%', ''));
        const progressColor = progressValue >= 80 ? colors.greenAccent[500] :
                            progressValue >= 50 ? colors.blueAccent[500] :
                            colors.redAccent[500];
        return (
          <Box display="flex" alignItems="center" width="100%">
            <Box 
              width="70%" 
              height="8px" 
              backgroundColor={colors.grey[700]} 
              borderRadius="4px"
              mr="10px"
            >
              <Box
                width={progress}
                height="100%"
                backgroundColor={progressColor}
                borderRadius="4px"
              />
            </Box>
            <Typography>{progress}</Typography>
          </Box>
        );
      },
    },
    { field: "estimated_completion", headerName: "Est. Completion", flex: 1 },
    { 
      field: "assigned_line", 
      headerName: "Production Line", 
      flex: 0.8,
      renderCell: ({ row: { assigned_line } }) => {
        return (
          <Box
            width="100px"
            m="0 auto"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={colors.blueAccent[700]}
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]}>
              {assigned_line}
            </Typography>
          </Box>
        );
      },
    },
  ];

  return (
    <Box m="20px">
      <Header
        title="PCBs IN PRODUCTION"
        subtitle="Current manufacturing pipeline status"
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
          rows={inProductionData}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 10 },
            },
          }}
          pageSizeOptions={[5, 10, 20]}
          checkboxSelection
        />
      </Box>
    </Box>
  );
};

export default InProductionPage;
