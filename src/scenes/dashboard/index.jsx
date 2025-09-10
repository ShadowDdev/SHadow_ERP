import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { tokens } from "../../theme";
import { 
  mockProductionOrders, 
  mockPcbModels, 
  mockProductionMetrics,
  mockProductionLineData,
  generateProductionStageData,
  getStageById
} from "../../data/mockData";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import InventoryIcon from "@mui/icons-material/Inventory";
import VerifiedIcon from "@mui/icons-material/Verified";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LineChart from "../../components/LineChart";
import BarChart from "../../components/BarChart";
import StatBox from "../../components/StatBox";
import ProgressCircle from "../../components/ProgressCircle";

const Dashboard = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const handleKPIClick = (route) => {
    navigate(route);
  };

  return (
    <Box m="20px">
      {/* GRID & CHARTS */}
      <Box
        display="grid"
        gridTemplateColumns="repeat(12, 1fr)"
        gridAutoRows="140px"
        gap="25px"
      >
        {/* ROW 1 */}
        <Box
          gridColumn="span 3"
          backgroundColor={colors.primary[400]}
          display="flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="15px"
          onClick={() => handleKPIClick('/daily-production')}
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            cursor: "pointer",
            "&:hover": {
              transform: "translateY(-5px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <StatBox
            title={`${mockProductionMetrics.daily_production.today}`}
            subtitle="Daily Production"
            progress={mockProductionMetrics.daily_production.progress.toString()}
            increase=""
            icon={
              <PrecisionManufacturingIcon
                sx={{ color: colors.greenAccent[600], fontSize: "26px" }}
              />
            }
          />
        </Box>
        <Box
          gridColumn="span 3"
          backgroundColor={colors.primary[400]}
          display="flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="15px"
          onClick={() => handleKPIClick('/in-production')}
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            cursor: "pointer",
            "&:hover": {
              transform: "translateY(-5px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <StatBox
            title={`${mockProductionMetrics.in_production.count}`}
            subtitle="In Production"
            progress={mockProductionMetrics.in_production.progress.toString()}
            increase=""
            icon={
              <InventoryIcon
                sx={{ color: colors.greenAccent[600], fontSize: "26px" }}
              />
            }
          />
        </Box>
                <Box
          gridColumn="span 3"
          backgroundColor={colors.primary[400]}
          display="flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="15px"
          onClick={() => handleKPIClick('/quality-rate')}
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            cursor: "pointer",
            "&:hover": {
              transform: "translateY(-5px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <StatBox
            title={`${mockProductionMetrics.quality_rate.rate}%`}
            subtitle="Quality Rate"
            progress={mockProductionMetrics.quality_rate.progress.toString()}
            increase=""
            icon={
              <VerifiedIcon
                sx={{ color: colors.greenAccent[600], fontSize: "26px" }}
              />
            }
          />
        </Box>
        <Box
          gridColumn="span 3"
          backgroundColor={colors.primary[400]}
          display="flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="15px"
          onClick={() => handleKPIClick('/on-time-delivery')}
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            cursor: "pointer",
            "&:hover": {
              transform: "translateY(-5px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <StatBox
            title={`${mockProductionMetrics.delivery_success_rate}%`}
            subtitle="On-Time Delivery"
            progress="0.94"
            increase={`${mockProductionMetrics.completed_orders_today} Today`}
            icon={
              <LocalShippingIcon
                sx={{ color: colors.greenAccent[600], fontSize: "26px" }}
              />
            }
          />
        </Box>

        {/* ROW 2 */}
        <Box
          gridColumn="span 8"
          gridRow="span 2"
          backgroundColor={colors.primary[400]}
          borderRadius="15px"
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <Box
            mt="25px"
            p="0 30px"
            display="flex "
            justifyContent="space-between"
            alignItems="center"
          >
            <Box>
              <Typography
                variant="h5"
                fontWeight="600"
                color={colors.grey[100]}
              >
                Production Analytics
              </Typography>
              <Typography
                variant="h3"
                fontWeight="bold"
                color={colors.greenAccent[500]}
                sx={{
                  background: `linear-gradient(135deg, ${colors.greenAccent[500]} 0%, ${colors.greenAccent[300]} 100%)`,
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Daily Production Trends
              </Typography>
            </Box>
            <Box>
              <IconButton
                sx={{
                  backgroundColor: colors.greenAccent[500],
                  borderRadius: "12px",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: colors.greenAccent[400],
                    transform: "scale(1.1)",
                  }
                }}
              >
                <DownloadOutlinedIcon
                  sx={{ fontSize: "26px", color: colors.grey[100] }}
                />
              </IconButton>
            </Box>
          </Box>
          <Box height="250px" m="-20px 0 0 0">
            <LineChart isDashboard={true} data={mockProductionLineData} />
          </Box>
        </Box>
        <Box
          gridColumn="span 4"
          gridRow="span 2"
          backgroundColor={colors.primary[400]}
          overflow="auto"
          borderRadius="15px"
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            borderBottom={`4px solid ${colors.primary[500]}`}
            colors={colors.grey[100]}
            p="20px"
            sx={{
              background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.primary[600]} 100%)`,
            }}
          >
            <Typography color={colors.grey[100]} variant="h5" fontWeight="600">
              Production Queue
            </Typography>
          </Box>
          {mockProductionOrders.filter(order => order.status === "In Progress").map((order, i) => {
            const pcbModel = mockPcbModels.find(model => model.id === order.pcb_model_id);
            const currentStage = getStageById(order.current_stage_id);
            const isDelayed = new Date(order.expected_completion) < new Date();
            
            return (
              <Box
                key={`${order.order_number}-${i}`}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                borderBottom={`1px solid ${colors.primary[500]}`}
                p="15px"
                sx={{
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: colors.primary[500],
                    transform: "translateX(5px)",
                  }
                }}
              >
                <Box>
                  <Typography
                    color={colors.greenAccent[500]}
                    variant="h5"
                    fontWeight="600"
                  >
                    {order.order_number}
                  </Typography>
                  <Typography color={colors.grey[100]}>
                    {pcbModel?.model_name} - {order.customer_name}
                  </Typography>
                  <Typography color={colors.grey[300]} fontSize="12px">
                    Qty: {order.quantity} | Priority: {order.priority}
                  </Typography>
                </Box>
                <Box textAlign="center">
                  <Typography color={colors.grey[100]} fontSize="12px">
                    {currentStage?.stage_name}
                  </Typography>
                  <Typography color={colors.grey[300]} fontSize="10px">
                    Due: {order.expected_completion}
                  </Typography>
                </Box>
                <Box
                  backgroundColor={isDelayed ? colors.redAccent[500] : currentStage?.color || colors.greenAccent[500]}
                  p="8px 15px"
                  borderRadius="25px"
                  fontWeight="bold"
                  fontSize="12px"
                  sx={{
                    background: isDelayed 
                      ? `linear-gradient(135deg, ${colors.redAccent[500]} 0%, ${colors.redAccent[400]} 100%)`
                      : `linear-gradient(135deg, ${currentStage?.color || colors.greenAccent[500]} 0%, ${colors.greenAccent[400]} 100%)`,
                    boxShadow: `0 4px 15px 0 rgba(76, 206, 172, 0.35)`,
                  }}
                >
                  {isDelayed ? 'DELAYED' : 'ON TRACK'}
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* ROW 3 */}
        <Box
          gridColumn="span 4"
          gridRow="span 2"
          backgroundColor={colors.primary[400]}
          p="30px"
          borderRadius="15px"
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <Typography variant="h5" fontWeight="600">
            Daily Production Target
          </Typography>
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            mt="25px"
          >
            <ProgressCircle size="125" progress={mockProductionMetrics.daily_production.progress} />
            <Typography
              variant="h5"
              color={colors.greenAccent[500]}
              sx={{ mt: "15px" }}
            >
              {mockProductionMetrics.daily_production.today}/{mockProductionMetrics.daily_production.target} PCBs produced
            </Typography>
            <Typography>
              {Math.round(mockProductionMetrics.daily_production.progress * 100)}% of daily target achieved
            </Typography>
          </Box>
        </Box>
        <Box
          gridColumn="span 8"
          gridRow="span 2"
          backgroundColor={colors.primary[400]}
          borderRadius="15px"
          sx={{
            boxShadow: `0 8px 32px 0 rgba(31, 38, 135, 0.25)`,
            backdropFilter: "blur(4px)",
            border: `1px solid rgba(255, 255, 255, 0.1)`,
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: `0 15px 45px 0 rgba(31, 38, 135, 0.4)`,
            }
          }}
        >
          <Typography
            variant="h5"
            fontWeight="600"
            sx={{ padding: "30px 30px 0 30px" }}
          >
            Production by Stage
          </Typography>
          <Box height="250px" mt="-20px">
            <BarChart isDashboard={true} data={generateProductionStageData()} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
