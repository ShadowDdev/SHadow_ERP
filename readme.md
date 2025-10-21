# Ginix Admin Dashboard

A comprehensive manufacturing administration dashboard built with React and Electron for desktop deployment. This application provides manufacturing insights, quality control workflows, and production management tools.
  
## Features 

### Dashboard and Analytics
- Real-time manufacturing KPI tracking
- Visual data representation with charts and graphs
- Production tracking and monitoring
- Quality rate analysis

### Serial Number Generator
- Generate and track serial numbers for manufactured products
- Store serial number history with timestamps
- Export serial number data

### PCB Quality Control Workflow
- **Visual Station**: Initial PCB inspection with pass/fail tracking
  - Scan PCBs for visual inspection
  - Record defect locations and failure reasons
  - Pass/fail decision tracking
  - Final inspection for reworked PCBs

- **Rework Station**: PCB rework tracking and management
  - Track PCBs that failed visual inspection
  - Record rework notes and status updates
  - Mark PCBs as reworked for final inspection
  - Manage the complete rework cycle

### Production Management
- Stage and station management
- Team tracking and assignment
- Production scheduling
- On-time delivery monitoring

## Technology Stack

- **Frontend**: React 18, Material UI
- **Desktop Packaging**: Electron
- **Visualization**: Nivo Charts
- **State Management**: React Hooks, Context API
- **Persistence**: Local Storage (Electron File System)

## Development Setup

### Prerequisites
- Node.js (v14+)
- npm (v6+)

### Installation

1. Clone the repository
```bash
git clone https://your-repo-url/ginix-admin-dashboard.git
cd ginix-admin-dashboard
```

2. Install dependencies
```bash
npm install
```

3. Configure Supabase Authentication
```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your Supabase credentials
# See SUPABASE_AUTH_SETUP.md for detailed instructions
```

4. Verify your Supabase configuration
```bash
npm run check:env
```

5. Start the development server
```bash
npm run electron:dev
```

### Build for Production
```bash
npm run electron:build
```

## Usage Instructions

### PCB Quality Control Workflow

1. **Visual Station Process**:
   - Scan PCB serial number
   - Inspect the PCB
   - Mark as Pass or Fail
   - For failures, record defect location and reason
   - For reworked PCBs, perform final inspection

2. **Rework Station Process**:
   - Scan PCB serial number of failed unit
   - Begin rework process by marking "In Rework"
   - Complete rework and add notes
   - Mark as "Reworked" to send back for final inspection

3. **Final Inspection**:
   - Scan reworked PCB at Visual Station
   - Perform final inspection
   - When passed, PCB is removed from the failed list
   - If failed again, the cycle repeats

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests to the project.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
