import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import { 
  mockQualityRecords, 
  mockProductionOrders, 
  mockPcbModels 
} from "../../data/mockData";
import Header from "../../components/Header";

const QualityRate = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Extended quality data with more records
  const extendedQualityData = [
    ...mockQualityRecords,
    // Add more mock quality records
    {
      id: 4,
      production_order_id: 1004,
      test_date: "2024-09-10",
      total_tested: 35,
      passed: 32,
      failed: 3,
      pass_rate: 91.4,
      defect_types: "Component placement, Trace width",
      inspector: "QC003",
      notes: "Minor issues with component alignment"
    },
    {
      id: 5,
      production_order_id: 1005,
      test_date: "2024-09-09",
      total_tested: 60,
      passed: 59,
      failed: 1,
      pass_rate: 98.3,
      defect_types: "Soldering",
      inspector: "QC001",
      notes: "Single unit with cold solder joint"
    },
    {
      id: 6,
      production_order_id: 1006,
      test_date: "2024-09-08",
      total_tested: 80,
      passed: 76,
      failed: 4,
      pass_rate: 95.0,
      defect_types: "Component placement, Missing components",
      inspector: "QC002",
      notes: "4 units missing resistors, production line issue identified"
    }
  ];

  // Transform data for the DataGrid
  const qualityData = extendedQualityData.map((record) => {
    const order = mockProductionOrders.find(order => order.id === record.production_order_id);
    const pcbModel = mockPcbModels.find(model => model.id === order?.pcb_model_id);
    
    return {
      id: record.id,
      orderNumber: order?.order_number || 'Unknown',
      pcbModel: pcbModel?.model_name || 'Unknown',
      customer: order?.customer_name || 'Unknown',
      testDate: record.test_date,
      totalTested: record.total_tested,
      approved: record.passed,
      rejected: record.failed,
      passRate: record.pass_rate,
      defectTypes: record.defect_types || 'None',
      inspector: record.inspector,
      notes: record.notes || 'No additional notes'
    };
  });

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
      field: "customer",
      headerName: "Customer",
      flex: 1,
    },
    {
      field: "testDate",
      headerName: "Test Date",
      flex: 0.8,
    },
    {
      field: "totalTested",
      headerName: "Total Tested",
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.6,
    },
    {
      field: "approved",
      headerName: "Approved",
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.6,
      renderCell: ({ row: { approved } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={colors.greenAccent[600]}
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {approved}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "rejected",
      headerName: "Rejected",
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.6,
      renderCell: ({ row: { rejected } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={rejected > 0 ? colors.redAccent[600] : colors.grey[700]}
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {rejected}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "passRate",
      headerName: "Pass Rate %",
      flex: 0.8,
      renderCell: ({ row: { passRate } }) => {
        return (
          <Box
            width="100%"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              passRate >= 98
                ? colors.greenAccent[600]
                : passRate >= 95
                ? colors.blueAccent[600]
                : passRate >= 90
                ? colors.redAccent[700]
                : colors.redAccent[600]
            }
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {passRate}%
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "defectTypes",
      headerName: "Defect Types",
      flex: 1.5,
      renderCell: ({ row: { defectTypes } }) => {
        const hasDefects = defectTypes && defectTypes !== 'None';
        return (
          <Typography 
            color={hasDefects ? colors.redAccent[400] : colors.greenAccent[400]}
            sx={{ fontSize: "0.9rem" }}
          >
            {defectTypes}
          </Typography>
        );
      },
    },
    {
      field: "inspector",
      headerName: "Inspector",
      flex: 0.7,
    },
    {
      field: "notes",
      headerName: "Notes",
      flex: 2,
      renderCell: ({ row: { notes } }) => {
        return (
          <Typography 
            color={colors.grey[200]}
            sx={{ fontSize: "0.85rem" }}
          >
            {notes}
          </Typography>
        );
      },
    },
  ];

  return (
    <Box m="20px">
      <Header
        title="QUALITY CONTROL"
        subtitle="PCB Testing Results & Quality Metrics"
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
          rows={qualityData} 
          columns={columns} 
          checkboxSelection
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  );
};

export default QualityRate;
