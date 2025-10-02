// Utility functions for managing daily target achievements
import { mockDailyTargetRecords } from './mockData';

// Local storage key for daily target records
const DAILY_TARGETS_STORAGE_KEY = 'daily_target_records';

// Get records from localStorage or fallback to mock data
export const getDailyTargetRecords = () => {
  try {
    const stored = localStorage.getItem(DAILY_TARGETS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [...mockDailyTargetRecords];
  } catch (error) {
    console.error('Error loading daily target records from storage:', error);
    return [...mockDailyTargetRecords];
  }
};

// Save records to localStorage
export const saveDailyTargetRecords = (records) => {
  try {
    localStorage.setItem(DAILY_TARGETS_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Error saving daily target records to storage:', error);
    return false;
  }
};

// Get today's record or create new if doesn't exist
export const getTodayRecord = () => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const records = getDailyTargetRecords();
  
  const todayRecord = records.find(record => record.date === today);
  
  if (todayRecord) {
    return todayRecord;
  } else {
    // Create a new record for today with default values
    return {
      id: records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1,
      date: today,
      stages: [
        { stageId: 1, stageName: "Stage 1", target: 80, achieved: 0, percentage: 0 },
        { stageId: 2, stageName: "Stage 2", target: 80, achieved: 0, percentage: 0 },
        { stageId: 3, stageName: "Final Stage", target: 80, achieved: 0, percentage: 0 },
        { stageId: 4, stageName: "Rework Stage", target: 10, achieved: 0, percentage: 0 }
      ]
    };
  }
};

// Update today's achievement for a specific stage
export const updateTodayAchievement = (stageId, increment = 1) => {
  const records = getDailyTargetRecords();
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  
  // Find today's record or create new
  let todayRecordIndex = records.findIndex(record => record.date === today);
  let todayRecord;
  
  if (todayRecordIndex === -1) {
    // Create new record for today
    todayRecord = getTodayRecord();
    records.push(todayRecord);
    todayRecordIndex = records.length - 1;
  } else {
    todayRecord = records[todayRecordIndex];
  }
  
  // Find and update the specific stage
  const stageIndex = todayRecord.stages.findIndex(stage => stage.stageId === stageId);
  
  if (stageIndex !== -1) {
    const stage = todayRecord.stages[stageIndex];
    stage.achieved += increment;
    stage.percentage = (stage.achieved / stage.target) * 100;
    
    // Update the record
    records[todayRecordIndex] = todayRecord;
    saveDailyTargetRecords(records);
    
    return todayRecord;
  } else {
    console.error(`Stage with ID ${stageId} not found in today's record`);
    return null;
  }
};

// Get records for a specific date range
export const getRecordsInRange = (startDate, endDate) => {
  const records = getDailyTargetRecords();
  
  return records.filter(record => {
    const recordDate = new Date(record.date);
    return recordDate >= new Date(startDate) && recordDate <= new Date(endDate);
  });
};

// Calculate average achievement percentage across all stages for a specific date range
export const getAverageAchievement = (startDate, endDate) => {
  const rangeRecords = getRecordsInRange(startDate, endDate);
  
  if (rangeRecords.length === 0) {
    return 0;
  }
  
  let totalPercentage = 0;
  let count = 0;
  
  rangeRecords.forEach(record => {
    record.stages.forEach(stage => {
      totalPercentage += stage.percentage;
      count++;
    });
  });
  
  return count > 0 ? totalPercentage / count : 0;
};

// Reset today's achievements to zero
export const resetTodayAchievements = () => {
  const records = getDailyTargetRecords();
  const today = new Date().toISOString().split('T')[0];
  
  const todayRecordIndex = records.findIndex(record => record.date === today);
  
  if (todayRecordIndex !== -1) {
    records[todayRecordIndex].stages.forEach(stage => {
      stage.achieved = 0;
      stage.percentage = 0;
    });
    
    saveDailyTargetRecords(records);
    return records[todayRecordIndex];
  }
  
  return null;
};

// Export records as CSV
export const exportRecordsAsCSV = () => {
  const records = getDailyTargetRecords();
  let csvContent = "date,stage_id,stage_name,target,achieved,percentage\n";
  
  records.forEach(record => {
    record.stages.forEach(stage => {
      csvContent += `${record.date},${stage.stageId},${stage.stageName},${stage.target},${stage.achieved},${stage.percentage}\n`;
    });
  });
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `target_achievements_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
