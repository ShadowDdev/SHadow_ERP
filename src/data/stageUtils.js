// Stage-related utility functions
// This ensures all pages automatically sync with stage changes

import { mockManufacturingStages } from './mockData';

// Get the maximum stage order (total number of stages)
export const getMaxStageOrder = (stages = mockManufacturingStages) => {
  return Math.max(...stages.map(stage => stage.stage_order));
};

// Calculate progress percentage based on current stage
export const calculateStageProgress = (currentStageId, stages = mockManufacturingStages) => {
  const maxStageOrder = getMaxStageOrder(stages);
  return Math.round((currentStageId / maxStageOrder) * 100);
};

// Get stage by ID
export const getStageById = (stageId, stages = mockManufacturingStages) => {
  return stages.find(stage => stage.id === stageId);
};

// Get stage by order
export const getStageByOrder = (stageOrder, stages = mockManufacturingStages) => {
  return stages.find(stage => stage.stage_order === stageOrder);
};

// Generate dynamic color mapping for stages
export const getStageColorMapping = (colors, stages = mockManufacturingStages) => {
  const colorMapping = {};
  stages.forEach((stage, index) => {
    // Use the stage's own color if available, otherwise use a default color scheme
    if (stage.color) {
      colorMapping[stage.stage_order] = stage.color;
    } else {
      // Fallback color scheme
      const colorOptions = [
        colors.blueAccent[600],
        colors.blueAccent[500], 
        colors.greenAccent[600],
        colors.greenAccent[500],
        colors.greenAccent[400],
        colors.greenAccent[300],
        colors.greenAccent[200],
        colors.purpleAccent[500],
        colors.orangeAccent[500]
      ];
      colorMapping[stage.stage_order] = colorOptions[index % colorOptions.length];
    }
  });
  return colorMapping;
};

// Generate dynamic production stage data for charts
export const generateProductionStageData = (stages = mockManufacturingStages, productionOrders = []) => {
  return stages.map(stage => {
    // Count orders in each stage for different PCB models
    const stageData = {
      stage: stage.stage_name
    };
    
    // Sample PCB models for demo data
    const pcbModels = ["ESP32-DEV", "ARDUINO-UNO", "STM32-NUCLEO", "SENSOR-NODE"];
    const colors = ["hsl(184, 70%, 50%)", "hsl(200, 70%, 50%)", "hsl(220, 70%, 50%)", "hsl(240, 70%, 50%)"];
    
    pcbModels.forEach((model, index) => {
      // Generate some sample data based on stage order (early stages have fewer items)
      const baseCount = Math.max(1, 40 - (stage.stage_order * 5));
      const randomVariation = Math.floor(Math.random() * 10) - 5;
      const count = Math.max(0, baseCount + randomVariation);
      
      stageData[model] = count;
      stageData[`${model}Color`] = colors[index];
    });
    
    return stageData;
  });
};

// Get stage names array (for dropdowns, filters, etc.)
export const getStageNames = (stages = mockManufacturingStages) => {
  return stages
    .sort((a, b) => a.stage_order - b.stage_order)
    .map(stage => stage.stage_name);
};

// Get stage options for select inputs
export const getStageOptions = (stages = mockManufacturingStages) => {
  return stages
    .sort((a, b) => a.stage_order - b.stage_order)
    .map(stage => ({
      value: stage.id,
      label: stage.stage_name,
      order: stage.stage_order,
      color: stage.color
    }));
};

// Check if a stage exists
export const stageExists = (stageId, stages = mockManufacturingStages) => {
  return stages.some(stage => stage.id === stageId);
};

// Get next stage in the pipeline
export const getNextStage = (currentStageId, stages = mockManufacturingStages) => {
  const currentStage = getStageById(currentStageId, stages);
  if (!currentStage) return null;
  
  return stages.find(stage => stage.stage_order === currentStage.stage_order + 1);
};

// Get previous stage in the pipeline
export const getPreviousStage = (currentStageId, stages = mockManufacturingStages) => {
  const currentStage = getStageById(currentStageId, stages);
  if (!currentStage) return null;
  
  return stages.find(stage => stage.stage_order === currentStage.stage_order - 1);
};

// Validate stage order consistency
export const validateStageOrder = (stages = mockManufacturingStages) => {
  const sortedStages = [...stages].sort((a, b) => a.stage_order - b.stage_order);
  const errors = [];
  
  for (let i = 0; i < sortedStages.length; i++) {
    if (sortedStages[i].stage_order !== i + 1) {
      errors.push(`Stage "${sortedStages[i].stage_name}" has order ${sortedStages[i].stage_order}, expected ${i + 1}`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
