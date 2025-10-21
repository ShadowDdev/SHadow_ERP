import React from 'react';
import { Box, MenuItem } from '@mui/material';
import SupabaseTableCrud from '../../components/SupabaseTableCrud';
import Header from '../../components/Header';

const ProjectsPage = () => {
  // Define the columns for the DataGrid
  const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Project Name', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 2 },
    { field: 'status', headerName: 'Status', flex: 1 },
    { field: 'start_date', headerName: 'Start Date', flex: 1 },
    { field: 'end_date', headerName: 'End Date', flex: 1 },
  ];

  // Define the form fields
  const formFields = {
    name: {
      label: 'Project Name',
      type: 'text',
    },
    description: {
      label: 'Description',
      type: 'text',
      multiline: true,
      rows: 4,
    },
    status: {
      label: 'Status',
      type: 'text',
      select: true,
      SelectProps: {
        children: [
          <MenuItem key="planned" value="planned">Planned</MenuItem>,
          <MenuItem key="in_progress" value="in_progress">In Progress</MenuItem>,
          <MenuItem key="completed" value="completed">Completed</MenuItem>,
          <MenuItem key="on_hold" value="on_hold">On Hold</MenuItem>,
        ],
      },
    },
    start_date: {
      label: 'Start Date',
      type: 'date',
    },
    end_date: {
      label: 'End Date',
      type: 'date',
    },
  };

  // Initial form values
  const initialFormValues = {
    name: '',
    description: '',
    status: 'planned',
    start_date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
    end_date: '',
  };

  // Form validation
  const validateForm = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Project name is required';
    if (!values.status) errors.status = 'Status is required';
    if (!values.start_date) errors.start_date = 'Start date is required';
    return errors;
  };

  return (
    <Box m="20px">
      <Header title="PROJECTS" subtitle="Managing Projects" />
      <SupabaseTableCrud
        title="Projects"
        subtitle="Manage your projects"
        tableName="projects"
        columns={columns}
        formFields={formFields}
        initialFormValues={initialFormValues}
        validateForm={validateForm}
      />
    </Box>
  );
};

export default ProjectsPage;