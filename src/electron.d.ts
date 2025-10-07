/// <reference types="react-scripts" />

interface ElectronAPI {
  openFileDialog: (options: {
    title?: string;
    defaultPath?: string;
    buttonLabel?: string;
    filters?: Array<{ name: string; extensions: string[] }>;
    properties?: Array<
      | 'openFile'
      | 'openDirectory'
      | 'multiSelections'
      | 'showHiddenFiles'
      | 'createDirectory'
      | 'promptToCreate'
      | 'noResolveAliases'
      | 'treatPackageAsDirectory'
      | 'dontAddToRecent'
    >;
  }) => Promise<string[]>;
  
  saveFileDialog: (options: {
    title?: string;
    defaultPath?: string;
    buttonLabel?: string;
    filters?: Array<{ name: string; extensions: string[] }>;
    properties?: Array<
      | 'showHiddenFiles'
      | 'createDirectory'
      | 'treatPackageAsDirectory'
      | 'showOverwriteConfirmation'
      | 'dontAddToRecent'
    >;
  }) => Promise<string | null>;
  
  readFile: (filePath: string) => Promise<string>;
  writeFile: (filePath: string, data: string | ArrayBuffer | Uint8Array) => Promise<boolean>;
  showItemInFolder: (filePath: string) => Promise<boolean>;
  platform: string;
}

declare global {
  interface Window {
    electron?: ElectronAPI;
  }
}