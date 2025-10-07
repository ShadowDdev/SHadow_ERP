import { useCallback } from 'react';

export const useElectron = () => {
  const isElectron = window.electron !== undefined;

  const openFileDialog = useCallback(async (options = {}) => {
    if (!isElectron) return [];
    return window.electron?.openFileDialog(options) || [];
  }, [isElectron]);

  const saveFileDialog = useCallback(async (options = {}) => {
    if (!isElectron) return null;
    return window.electron?.saveFileDialog(options) || null;
  }, [isElectron]);

  const readFile = useCallback(async (filePath) => {
    if (!isElectron) throw new Error('Electron API not available');
    return window.electron?.readFile(filePath) || '';
  }, [isElectron]);

  const writeFile = useCallback(async (filePath, data) => {
    if (!isElectron) throw new Error('Electron API not available');
    return window.electron?.writeFile(filePath, data) || false;
  }, [isElectron]);
  
  const showItemInFolder = useCallback(async (filePath) => {
    if (!isElectron) throw new Error('Electron API not available');
    return window.electron?.showItemInFolder(filePath) || false;
  }, [isElectron]);

  const getPlatform = useCallback(() => {
    return isElectron ? window.electron?.platform : 'web';
  }, [isElectron]);

  return {
    isElectron,
    openFileDialog,
    saveFileDialog,
    readFile,
    writeFile,
    showItemInFolder,
    getPlatform
  };
};