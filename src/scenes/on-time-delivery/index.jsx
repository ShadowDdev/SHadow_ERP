import { Box, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { mockProductionOrders } from "../../data/mockData";

const OnTimeDeliveryPage = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Filter and transform data for delivery tracking
  const deliveryData = mockProductionOrders
    .filter(order => order.status === "Completed" || order.status === "Shipped")
    .map(order => {
      // Simulate delivery tracking data
      const estimatedDate = new Date(order.estimated_completion);
      const actualDate = new Date(estimatedDate.getTime() + (Math.random() - 0.5) * 7 * 24 * 60 * 60 * 1000);
      const isOnTime = actualDate <= estimatedDate;
      const daysDifference = Math.ceil((actualDate - estimatedDate) / (1000 * 60 * 60 * 24));
      
      return {
        ...order,
        estimated_delivery: estimatedDate.toLocaleDateString(),
        actual_delivery: actualDate.toLocaleDateString(),
        delivery_status: isOnTime ? "On Time" : "Delayed",
        days_difference: daysDifference,
        customer_name: `Customer ${Math.floor(Math.random() * 50) + 1}`,
        delivery_method: ["Express", "Standard", "Overnight"][Math.floor(Math.random() * 3)]
      };
    });

  const columns = [
    { field: "id", headerName: "Order ID", flex: 0.5 },
    { field: "pcb_model_id", headerName: "PCB Model", flex: 0.7 },
    { field: "customer_name", headerName: "Customer", flex: 0.8 },
    { 
      field: "quantity", 
      headerName: "Qty", 
      type: "number",
      headerAlign: "left",
      align: "left",
      flex: 0.4
    },
    { field: "estimated_delivery", headerName: "Est. Delivery", flex: 0.8 },
    { field: "actual_delivery", headerName: "Actual Delivery", flex: 0.8 },
    { 
      field: "delivery_status", 
      headerName: "Status", 
      flex: 0.6,
      renderCell: ({ row: { delivery_status } }) => {
        return (
          <Box
            width="80px"
            m="0 auto"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              delivery_status === "On Time"
                ? colors.greenAccent[600]
                : colors.redAccent[600]
            }
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {delivery_status}
            </Typography>
          </Box>
        );
      },
    },
    { 
      field: "days_difference", 
      headerName: "Days +/-", 
      flex: 0.5,
      renderCell: ({ row: { days_difference, delivery_status } }) => {
        const displayValue = days_difference === 0 ? "0" : 
                           delivery_status === "On Time" ? `${Math.abs(days_difference)}` :
                           `+${Math.abs(days_difference)}`;
        const textColor = days_difference <= 0 ? colors.greenAccent[400] : colors.redAccent[400];
        
        return (
          <Typography sx={{ color: textColor, fontWeight: "bold" }}>
            {displayValue}
          </Typography>
        );
      },
    },
    { 
      field: "delivery_method", 
      headerName: "Method", 
      flex: 0.6,
      renderCell: ({ row: { delivery_method } }) => {
        const methodColors = {
          "Express": colors.orangeAccent[600],
          "Standard": colors.blueAccent[600],
          "Overnight": colors.purpleAccent[600]
        };
        return (
          <Box
            width="90px"
            m="0 auto"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={methodColors[delivery_method]}
            borderRadius="4px"
          >
            <Typography color={colors.grey[100]} sx={{ fontSize: "12px" }}>
              {delivery_method}
            </Typography>
          </Box>
        );
      },
    },
  ];

  // Calculate on-time delivery rate
  const onTimeCount = deliveryData.filter(order => order.delivery_status === "On Time").length;
  const totalDelivered = deliveryData.length;
  const onTimeRate = totalDelivered > 0 ? ((onTimeCount / totalDelivered) * 100).toFixed(1) : 0;

  return (
    <Box m="20px">
      <Header
        title="ON-TIME DELIVERY TRACKING"
        subtitle={`Current on-time delivery rate: ${onTimeRate}% (${onTimeCount}/${totalDelivered} orders)`}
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
          rows={deliveryData}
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

export default OnTimeDeliveryPage;
