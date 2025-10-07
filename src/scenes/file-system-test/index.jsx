import React from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import { tokens } from '../../theme';
import Header from '../../components/Header';

const FileSystemTest = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const handleSaveFile = async () => {
    try {
      if (!window.electron) {
        alert("Electron API not available. Are you running in Electron?");
        return;
      }

      // Show save dialog
      const filePath = await window.electron.saveFileDialog({
        title: 'Save Test File',
        defaultPath: 'test-file.txt',
        filters: [{ name: 'Text Files', extensions: ['txt'] }]
      });

      if (!filePath) {
        console.log("Save dialog was canceled");
        return;
      }

      // Write test file
      const testContent = "This is a test file created on " + new Date().toString();
      await window.electron.writeFile(filePath, testContent);
      console.log(`Test file created at: ${filePath}`);
      
      // Try to open file location with our new methods
      try {
        console.log(`Opening location for file: ${filePath}`);
        
        if (window.electron.openContainingFolder) {
          await window.electron.openContainingFolder(filePath);
          console.log('File location opened successfully using openContainingFolder');
        } else if (window.electron.openInExplorer) {
          await window.electron.openInExplorer(filePath);
          console.log('File location opened successfully using openInExplorer');
        } else {
          console.warn('No file location opening methods available');
          alert('No file location opening methods available');
        }
      } catch (openError) {
        console.error(`Error opening file location: ${openError.message}`);
        alert(`Error opening file location: ${openError.message}`);
      }
      
    } catch (error) {
      console.error("Error in file system test:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleOpenFile = async () => {
    try {
      if (!window.electron) {
        alert("Electron API not available. Are you running in Electron?");
        return;
      }

      // Show open dialog
      const filePaths = await window.electron.openFileDialog({
        title: 'Open Text File',
        filters: [{ name: 'Text Files', extensions: ['txt'] }],
        properties: ['openFile']
      });

      if (!filePaths || filePaths.length === 0) {
        console.log("Open dialog was canceled");
        return;
      }

      // Read file content
      const filePath = filePaths[0];
      const content = await window.electron.readFile(filePath);
      alert(`File content: ${content}`);
      
    } catch (error) {
      console.error("Error in file system test:", error);
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <Box m="20px">
      <Header title="File System Test" subtitle="Test Electron file system functionality" />
      
      <Box display="flex" gap="20px" mt="20px">
        <Button
          variant="contained"
          sx={{
            backgroundColor: colors.blueAccent[700],
            "&:hover": { backgroundColor: colors.blueAccent[800] },
          }}
          onClick={handleSaveFile}
        >
          Save & Open Location
        </Button>
        
        <Button
          variant="contained"
          sx={{
            backgroundColor: colors.greenAccent[700],
            "&:hover": { backgroundColor: colors.greenAccent[800] },
          }}
          onClick={handleOpenFile}
        >
          Open & Read File
        </Button>
      </Box>
      
      <Typography mt="20px">
        Check the console for detailed logs.
      </Typography>
    </Box>
  );
};

export default FileSystemTest;