// Stage Data Manager - Utility functions for managing manufacturing stages
// This simulates a database layer for stage management

import { mockManufacturingStages } from './mockData';

// Local storage key for stages
const STAGES_STORAGE_KEY = 'manufacturing_stages';

// Get stages from localStorage or fallback to mock data
export const getStages = () => {
  try {
    const stored = localStorage.getItem(STAGES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [...mockManufacturingStages];
  } catch (error) {
    console.error('Error loading stages from storage:', error);
    return [...mockManufacturingStages];
  }
};

// Save stages to localStorage
export const saveStages = (stages) => {
  try {
    localStorage.setItem(STAGES_STORAGE_KEY, JSON.stringify(stages));
    return true;
  } catch (error) {
    console.error('Error saving stages to storage:', error);
    return false;
  }
};

// Reset stages to default (mock data)
export const resetStages = () => {
  try {
    localStorage.removeItem(STAGES_STORAGE_KEY);
    return [...mockManufacturingStages];
  } catch (error) {
    console.error('Error resetting stages:', error);
    return [...mockManufacturingStages];
  }
};

// Generate code string for mockData.js
export const generateStageCode = (stages) => {
  let code = "export const mockManufacturingStages = [\n";
  stages.forEach((stage, index) => {
    code += `  { id: ${stage.id}, stage_name: "${stage.stage_name}", stage_order: ${stage.stage_order}, color: "${stage.color}" }${index < stages.length - 1 ? ',' : ''}\n`;
  });
  code += "];";
  return code;
};

// Validate stage data
export const validateStage = (stage) => {
  const errors = [];
  
  if (!stage.stage_name || stage.stage_name.trim().length === 0) {
    errors.push("Stage name is required");
  }
  
  if (stage.stage_name && stage.stage_name.trim().length > 50) {
    errors.push("Stage name must be 50 characters or less");
  }
  
  if (!stage.color || !/^#[0-9A-F]{6}$/i.test(stage.color)) {
    errors.push("Valid color code is required");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Generate default colors for new stages
export const getNextStageColor = (existingStages) => {
  const defaultColors = [
    "#3da58a", "#4cceac", "#70d8bd", "#94e2cd", 
    "#b7ebde", "#dbf5ee", "#ff6b6b", "#4ecdc4",
    "#45b7d1", "#96ceb4", "#feca57", "#ff9ff3",
    "#a8e6cf", "#dcedc8", "#f8bbd9", "#e1bee7"
  ];
  
  const usedColors = existingStages.map(stage => stage.color);
  const availableColors = defaultColors.filter(color => !usedColors.includes(color));
  
  return availableColors.length > 0 ? availableColors[0] : defaultColors[0];
};

// Get stage by ID
export const getStageById = (stages, stageId) => {
  return stages.find(stage => stage.id === stageId);
};

// Get stage by name
export const getStageByName = (stages, stageName) => {
  return stages.find(stage => stage.stage_name.toLowerCase() === stageName.toLowerCase());
};

// Export stage data as JSON
export const exportStagesAsJSON = (stages) => {
  const dataStr = JSON.stringify(stages, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `manufacturing_stages_${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};
