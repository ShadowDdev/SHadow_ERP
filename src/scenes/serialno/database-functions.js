// This file contains sample functions for database operations
// IMPORTANT: These functions are meant to be integrated into components
// and are NOT meant to be used directly as they depend on component state.
// These are examples only - use SerialNumberDB.js for actual implementation.

// Check if serial numbers already exist in the database
const checkExistingSerials = async (serialNumbers) => {
  try {
    setIsLoading(true);
    
    // Try using the database function first
    try {
      const { data, error } = await supabase.rpc(
        'check_serial_exists',
        { p_serial_codes: serialNumbers }
      );
      
      if (error) {
        throw error;
      }
      
      // Extract duplicate serials from the results
      const duplicates = data
        .filter(item => item.exists_in_db)
        .map(item => item.serial_code);
        
      return duplicates;
    } catch (funcError) {
      console.warn('Function check_serial_exists not available, using regular query');
      
      // Fallback to regular query
      const { data, error } = await supabase
        .from('serial_numbers')
        .select('serial_code')
        .in('serial_code', serialNumbers);
      
      if (error) {
        throw error;
      }
      
      // If we found matches, these are duplicates
      if (data && data.length > 0) {
        const duplicates = data.map(item => item.serial_code);
        return duplicates;
      }
    }
    
    return [];
  } catch (error) {
    console.error("Error checking existing serials:", error);
    setNotification({
      open: true,
      message: `Error checking existing serials: ${error.message}`,
      severity: "error"
    });
    return [];
  } finally {
    setIsLoading(false);
  }
};

// Save serial numbers to the database
const saveSerialsToDB = async (serials, modelName) => {
  try {
    setIsSaving(true);
    
    // Create array of objects for batch insert
    const serialsToInsert = serials.map(serialCode => ({
      serial_code: serialCode,
      model_name: modelName,
      created_at: new Date().toISOString(),
      status: 'available', // Initial status
      product_id: null,    // Can be linked to a product later
    }));
    
    // Insert all serials at once
    const { data, error } = await supabase
      .from('serial_numbers')
      .insert(serialsToInsert)
      .select();
    
    if (error) {
      throw error;
    }
    
    return { success: true, count: data.length };
  } catch (error) {
    console.error("Error saving serials to database:", error);
    setNotification({
      open: true,
      message: `Error saving serials: ${error.message}`,
      severity: "error"
    });
    return { success: false, error };
  } finally {
    setIsSaving(false);
  }
};