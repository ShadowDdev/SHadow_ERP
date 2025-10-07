// React hook for daily target achievement management
import { useState, useEffect, useCallback } from 'react';
import { 
  getDailyTargetRecords, 
  // saveDailyTargetRecords, // Commented out as it's not currently used in this file
  getTodayRecord, 
  updateTodayAchievement,
  getRecordsInRange,
  getAverageAchievement
} from './targetUtils';

export const useDailyTargets = () => {
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load records on mount
  useEffect(() => {
    try {
      const loadedRecords = getDailyTargetRecords();
      setRecords(loadedRecords);
      
      const today = getTodayRecord();
      setTodayRecord(today);
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  // Update a stage achievement
  const updateStageAchievement = useCallback((stageId, increment = 1) => {
    try {
      const updatedRecord = updateTodayAchievement(stageId, increment);
      
      if (updatedRecord) {
        setTodayRecord(updatedRecord);
        
        // Update the records array with the new today record
        const updatedRecords = [...records];
        const todayIndex = updatedRecords.findIndex(record => record.date === updatedRecord.date);
        
        if (todayIndex !== -1) {
          updatedRecords[todayIndex] = updatedRecord;
        } else {
          updatedRecords.push(updatedRecord);
        }
        
        setRecords(updatedRecords);
      }
      
      return updatedRecord;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [records]);

  // Get records for a date range
  const getRecordsForRange = useCallback((startDate, endDate) => {
    try {
      return getRecordsInRange(startDate, endDate);
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, []);

  // Calculate averages
  const calculateAverages = useCallback((startDate, endDate) => {
    try {
      return getAverageAchievement(startDate, endDate);
    } catch (err) {
      setError(err.message);
      return 0;
    }
  }, []);

  // Format data for charts
  const getChartData = useCallback((days = 7) => {
    const chartData = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      const record = records.find(r => r.date === dateString);
      
      if (record) {
        // Format for charting
        const dayData = {
          date: dateString,
          "Stage 1": record.stages.find(s => s.stageId === 1)?.percentage || 0,
          "Stage 2": record.stages.find(s => s.stageId === 2)?.percentage || 0,
          "Final Stage": record.stages.find(s => s.stageId === 3)?.percentage || 0,
          "Rework Stage": record.stages.find(s => s.stageId === 4)?.percentage || 0,
        };
        chartData.push(dayData);
      } else {
        // No data for this date
        chartData.push({
          date: dateString,
          "Stage 1": 0,
          "Stage 2": 0,
          "Final Stage": 0,
          "Rework Stage": 0
        });
      }
    }
    
    return chartData;
  }, [records]);

  return {
    // State
    records,
    todayRecord,
    loading,
    error,
    
    // Actions
    updateStageAchievement,
    getRecordsForRange,
    calculateAverages,
    getChartData,
    
    // Computed values
    totalRecords: records.length,
    recordDates: records.map(r => r.date),
    hasToday: todayRecord !== null
  };
};
