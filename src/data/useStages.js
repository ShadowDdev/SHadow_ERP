// React hook for stage management
// This provides a centralized way to manage stages across all components

import { useState, useEffect, useCallback } from 'react';
import { getStages, saveStages } from './stageManager';
import { 
  calculateStageProgress, 
  getStageColorMapping, 
  getMaxStageOrder,
  getStageById,
  getStageByOrder 
} from './stageUtils';

export const useStages = () => {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load stages on mount
  useEffect(() => {
    try {
      const loadedStages = getStages();
      setStages(loadedStages);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  // Save stages whenever they change
  const updateStages = useCallback((newStages) => {
    try {
      setStages(newStages);
      saveStages(newStages);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Helper functions that use current stages
  const getStageProgress = useCallback((currentStageId) => {
    return calculateStageProgress(currentStageId, stages);
  }, [stages]);

  const getColorMapping = useCallback((colors) => {
    return getStageColorMapping(colors, stages);
  }, [stages]);

  const findStageById = useCallback((stageId) => {
    return getStageById(stageId, stages);
  }, [stages]);

  const findStageByOrder = useCallback((stageOrder) => {
    return getStageByOrder(stageOrder, stages);
  }, [stages]);

  const getMaxOrder = useCallback(() => {
    return getMaxStageOrder(stages);
  }, [stages]);

  // Generate dynamic production data
  const getDynamicStageData = useCallback(() => {
    return stages.map(stage => {
      const stageData = {
        stage: stage.stage_name
      };
      
      const pcbModels = ["ESP32-DEV", "ARDUINO-UNO", "STM32-NUCLEO", "SENSOR-NODE"];
      const colors = ["hsl(184, 70%, 50%)", "hsl(200, 70%, 50%)", "hsl(220, 70%, 50%)", "hsl(240, 70%, 50%)"];
      
      pcbModels.forEach((model, index) => {
        const baseCount = Math.max(1, 40 - (stage.stage_order * 5));
        const randomVariation = Math.floor(Math.random() * 10) - 5;
        const count = Math.max(0, baseCount + randomVariation);
        
        stageData[model] = count;
        stageData[`${model}Color`] = colors[index];
      });
      
      return stageData;
    });
  }, [stages]);

  return {
    // State
    stages,
    loading,
    error,
    
    // Actions
    updateStages,
    
    // Helper functions
    getStageProgress,
    getColorMapping,
    findStageById,
    findStageByOrder,
    getMaxOrder,
    getDynamicStageData,
    
    // Computed values
    stageCount: stages.length,
    stageNames: stages.map(s => s.stage_name),
    stageOptions: stages.map(s => ({
      value: s.id,
      label: s.stage_name,
      order: s.stage_order,
      color: s.color
    }))
  };
};
