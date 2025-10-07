import React, { useState, useEffect } from 'react';
import { Box, IconButton, Tooltip, useTheme } from '@mui/material';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import { tokens } from '../theme';

const FullscreenControl = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    // Check if running in Electron
    setIsElectron(window.electron !== undefined);
    
    // Initialize fullscreen state if in Electron
    const checkFullscreenState = async () => {
      if (window.electron?.isFullscreen) {
        const fullscreenState = await window.electron.isFullscreen();
        setIsFullscreen(fullscreenState);
      }
    };
    
    checkFullscreenState();
    
    // Add event listener for fullscreen changes
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    if (isElectron && window.electron?.toggleFullscreen) {
      // Use Electron API if available
      const newState = await window.electron.toggleFullscreen();
      setIsFullscreen(newState);
    } else {
      // Fallback to browser fullscreen API
      if (!document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
        } catch (e) {
          console.error("Error attempting to enable fullscreen:", e);
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
          setIsFullscreen(false);
        }
      }
    }
  };

  // Only render in Electron or if browser supports fullscreen
  if (!isElectron && !document.fullscreenEnabled) {
    return null;
  }

  return (
    <Box>
      <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}>
        <IconButton onClick={toggleFullscreen} sx={{ color: colors.grey[100] }}>
          {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default FullscreenControl;