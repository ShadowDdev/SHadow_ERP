const testFileSystemHandler = async () => {
  try {
    console.log("Starting file system test...");
    
    // Check if electron is available
    if (!window.electron) {
      console.error("Electron API is not available");
      alert("Error: Electron API is not available. Are you running in Electron?");
      return;
    }
    
    // Check available methods
    console.log("Available electron methods:", Object.keys(window.electron));
    
    // Test if the showItemInFolder handler is registered
    if (!window.electron.showItemInFolder) {
      console.error("showItemInFolder handler is not available");
      alert("Error: showItemInFolder handler is not available");
      return;
    }

    // Test save dialog
    console.log("Opening save file dialog...");
    const tempFilePath = await window.electron.saveFileDialog({
      title: 'Save Test File',
      defaultPath: 'test-file.txt',
      filters: [{ name: 'Text Files', extensions: ['txt'] }]
    });
    
    if (!tempFilePath) {
      console.log("Save dialog was canceled");
      return;
    }
    
    console.log(`File will be saved at: ${tempFilePath}`);
    
    // Write test file
    try {
      const testContent = "This is a test file created on " + new Date().toString();
      console.log("Writing test content to file...");
      await window.electron.writeFile(tempFilePath, testContent);
      console.log(`Test file created at: ${tempFilePath}`);
    } catch (writeError) {
      console.error("Error writing file:", writeError);
      alert(`Error writing file: ${writeError.message}`);
      return;
    }
    
    // Try to open the file location with our new methods
    try {
      console.log("Attempting to open file location using new methods...");
      if (window.electron.openContainingFolder) {
        const result = await window.electron.openContainingFolder(tempFilePath);
        console.log("openContainingFolder result:", result);
        console.log("File location opened successfully using openContainingFolder");
      } else if (window.electron.openInExplorer) {
        const result = await window.electron.openInExplorer(tempFilePath);
        console.log("openInExplorer result:", result);
        console.log("File location opened successfully using openInExplorer");
      } else {
        throw new Error("No file location opening methods available");
      }
      alert(`File location opened successfully: ${tempFilePath}`);
    } catch (openError) {
      console.error("Error opening file location:", openError);
      alert(`Error opening file location: ${openError.message}`);
    }
  } catch (error) {
    console.error("Error testing file system handler:", error);
    alert(`Error testing file system handler: ${error.message}`);
  }
};

// Export the test function
export default testFileSystemHandler;