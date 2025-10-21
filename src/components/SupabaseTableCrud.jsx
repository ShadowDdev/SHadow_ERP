import React, { useState, useEffect } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, 
  CircularProgress, Typography, useTheme } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { tokens } from '../theme';
import { db } from '../utils/supabaseUtils';
import Header from '../components/Header';

// Generic CRUD component for any Supabase table
const SupabaseTableCrud = ({ 
  title,
  subtitle, 
  tableName, 
  columns, 
  formFields,
  formFieldToColumn = {},
  initialFormValues = {},
  validateForm = () => true,
  onRowSelected = () => {},
}) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [formValues, setFormValues] = useState(initialFormValues);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  
  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await db.fetch(tableName);
      
      if (error) {
        throw error;
      }
      
      setRows(data);
    } catch (err) {
      console.error(`Error fetching ${tableName}:`, err);
      setError(`Failed to fetch data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleOpenForm = (edit = false, rowId = null) => {
    setOpenForm(true);
    setIsEditing(edit);
    setSelectedRowId(rowId);
    
    if (edit && rowId) {
      const rowToEdit = rows.find(row => row.id === rowId);
      
      if (rowToEdit) {
        const editValues = { ...initialFormValues };
        
        for (const field in formFields) {
          if (rowToEdit[formFieldToColumn[field] || field] !== undefined) {
            editValues[field] = rowToEdit[formFieldToColumn[field] || field];
          }
        }
        
        setFormValues(editValues);
      }
    } else {
      setFormValues({ ...initialFormValues });
    }
  };
  
  const handleCloseForm = () => {
    setOpenForm(false);
    setValidationErrors({});
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async () => {
    // Validate form
    const errors = validateForm(formValues);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors({});
    setLoading(true);
    
    try {
      // Prepare data for submission
      const dataToSubmit = {};
      for (const field in formValues) {
        const columnName = formFieldToColumn[field] || field;
        dataToSubmit[columnName] = formValues[field];
      }
      
      // Create or update
      if (isEditing) {
        await db.update(tableName, selectedRowId, dataToSubmit);
      } else {
        await db.create(tableName, dataToSubmit);
      }
      
      // Refresh data
      await fetchData();
      handleCloseForm();
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} record:`, err);
      setError(`Failed to ${isEditing ? 'update' : 'create'} record: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) {
      return;
    }
    
    setLoading(true);
    
    try {
      await db.delete(tableName, id);
      await fetchData();
    } catch (err) {
      console.error('Error deleting record:', err);
      setError(`Failed to delete record: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  // Add action column if not provided
  const columnsWithActions = [...columns];
  
  if (!columns.some(col => col.field === 'actions')) {
    columnsWithActions.push({
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" gap="10px">
          <Button 
            variant="contained" 
            color="secondary" 
            size="small"
            onClick={() => handleOpenForm(true, params.row.id)}
          >
            Edit
          </Button>
          <Button 
            variant="contained" 
            color="error" 
            size="small"
            onClick={() => handleDelete(params.row.id)}
          >
            Delete
          </Button>
        </Box>
      ),
    });
  }
  
  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title={title} subtitle={subtitle} />
        <Button
          variant="contained"
          color="secondary"
          onClick={() => handleOpenForm(false)}
          sx={{
            backgroundColor: colors.blueAccent[700],
            color: colors.grey[100],
            fontSize: "14px",
            fontWeight: "bold",
            padding: "10px 20px",
          }}
        >
          Add New Record
        </Button>
      </Box>
      
      {error && (
        <Box mt={2} mb={2}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}
      
      <Box
        height="75vh"
        mt="20px"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .name-column--cell": {
            color: colors.greenAccent[300],
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
          },
        }}
      >
        <DataGrid
          rows={rows}
          columns={columnsWithActions}
          loading={loading}
          onRowClick={(params) => onRowSelected(params.row)}
          components={{
            NoRowsOverlay: () => (
              <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                {loading ? <CircularProgress /> : 'No records found'}
              </Box>
            )
          }}
        />
      </Box>
      
      {/* Form Dialog */}
      <Dialog open={openForm} onClose={handleCloseForm} maxWidth="md" fullWidth>
        <DialogTitle>{isEditing ? 'Edit Record' : 'Add New Record'}</DialogTitle>
        <DialogContent>
          <Box 
            component="form" 
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}
          >
            {Object.entries(formFields).map(([fieldName, fieldConfig]) => (
              <TextField
                key={fieldName}
                name={fieldName}
                label={fieldConfig.label}
                value={formValues[fieldName] || ''}
                onChange={handleInputChange}
                error={!!validationErrors[fieldName]}
                helperText={validationErrors[fieldName]}
                type={fieldConfig.type || 'text'}
                multiline={fieldConfig.multiline}
                rows={fieldConfig.rows}
                select={fieldConfig.select}
                SelectProps={fieldConfig.SelectProps}
                fullWidth
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm} color="primary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} color="primary" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SupabaseTableCrud;