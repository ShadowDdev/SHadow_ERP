import { supabase } from './supabaseClient';
import { supabaseAdmin } from './supabaseAdmin';

/**
 * Enhanced Serial Number Database Manager
 * This module provides functions for managing serial numbers in the database
 */
export const SerialNumberDB = {
  /**
   * Check database connection status
   * @returns {Promise<Object>} Connection status object
   */
  async checkConnection() {
    try {
      // Try a simple query to check if database is accessible
      const { data, error } = await supabase
        .from('serial_numbers')
        .select('count(*)', { count: 'exact', head: true });
      
      if (error) {
        // Try with admin client as fallback
        try {
          const { data: adminData, error: adminError } = await supabaseAdmin
            .from('serial_numbers')
            .select('count(*)', { count: 'exact', head: true });
            
          if (adminError) {
            return {
              connected: false,
              canRead: false,
              canWrite: false,
              useAdminClient: false,
              message: `Database connection failed: ${adminError.message}`,
              error: adminError
            };
          }
          
          return {
            connected: true,
            canRead: true,
            canWrite: true,
            useAdminClient: true,
            count: adminData.count,
            message: 'Connected using admin client'
          };
        } catch (adminClientError) {
          return {
            connected: false,
            canRead: false,
            canWrite: false,
            useAdminClient: false,
            message: `Database connection failed: ${error.message}`,
            error: error
          };
        }
      }
      
      // Now check write access with a dummy insert+delete operation
      const testSerial = `TEST-${Date.now()}`;
      const { error: writeError } = await supabase
        .from('serial_numbers')
        .insert({ 
          serial_code: testSerial, 
          model_name: 'TEST',
          status: 'available'
        })
        .select();
        
      // If inserted successfully, delete the test record
      if (!writeError) {
        await supabase
          .from('serial_numbers')
          .delete()
          .eq('serial_code', testSerial);
      }
      
      return {
        connected: true,
        canRead: true,
        canWrite: !writeError,
        useAdminClient: false,
        count: data.count,
        message: writeError 
          ? `Connected but cannot write: ${writeError.message}` 
          : 'Connected with full access'
      };
    } catch (error) {
      console.error('Database connection check failed:', error);
      return {
        connected: false,
        canRead: false,
        canWrite: false,
        useAdminClient: false,
        message: `Error checking database: ${error.message}`,
        error
      };
    }
  },
  
  /**
   * Get the appropriate database client based on the connection status
   * @returns {Promise<Object>} Database client and connection status
   */
  async getClient() {
    const status = await this.checkConnection();
    const client = status.useAdminClient ? supabaseAdmin : supabase;
    return { client, status };
  },
  
  /**
   * Generate serial numbers using the database function
   * @param {string} modelName - The model name prefix
   * @param {number} startNumber - Starting sequence number
   * @param {number} endNumber - Ending sequence number
   * @returns {Promise<Object>} Generation results
   */
  async generateSerialBatch(modelName, startNumber, endNumber) {
    try {
      const { client, status } = await this.getClient();
      
      if (!status.connected) {
        throw new Error(`Cannot generate serials: ${status.message}`);
      }
      
      // Get current user ID
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id;
      
      // Call the database function to generate serials
      const { data, error } = await client.rpc(
        'generate_serial_batch', 
        { 
          p_model_name: modelName,
          p_start_number: startNumber,
          p_end_number: endNumber,
          p_user_id: userId
        }
      );
      
      if (error) {
        console.error('Error generating serial batch:', error);
        throw error;
      }
      
      return {
        success: true,
        batchId: data[0].batch_id,
        generatedCount: data[0].generated_count,
        duplicates: data[0].duplicates,
        serials: data[0].serial_codes
      };
    } catch (error) {
      console.error('Failed to generate serial batch:', error);
      return {
        success: false,
        error: error.message || 'Unknown error generating serials',
        details: error
      };
    }
  },
  
  /**
   * Check if serial numbers already exist in the database
   * @param {Array<string>} serialCodes - Array of serial codes to check
   * @returns {Promise<Array<string>>} Array of existing serial codes
   */
  async checkExistingSerials(serialCodes) {
    try {
      const { client, status } = await this.getClient();
      
      if (!status.connected || !status.canRead) {
        console.warn('Database not available for checking existing serials:', status.message);
        return []; // Return empty array to allow generation to continue without DB check
      }
      
      // Use batch processing to avoid query size limits
      const batchSize = 100;
      const results = [];
      
      for (let i = 0; i < serialCodes.length; i += batchSize) {
        const batch = serialCodes.slice(i, i + batchSize);
        
        // Option 1: Use the database function if available
        try {
          const { data, error } = await client.rpc(
            'check_serial_exists',
            { p_serial_codes: batch }
          );
          
          if (error) {
            throw error;
          }
          
          // Filter out existing serials, also collect reasons if available
          const existingSerials = data.filter(item => item.exists_in_db);
          results.push(...existingSerials.map(item => ({
            serial_code: item.serial_code,
            reason: item.reason || 'Already exists'
          })));
        } catch (funcError) {
          // Fallback to regular query if function doesn't exist
          console.warn('Function check_serial_exists not available, using regular query');
          
          const { data, error } = await client
            .from('serial_numbers')
            .select('serial_code')
            .in('serial_code', batch);
            
          if (error) {
            throw error;
          }
          
          results.push(...data.map(item => ({
            serial_code: item.serial_code,
            reason: 'Already exists'
          })));
        }
      }

      return results;
    } catch (error) {
      console.error('Error checking existing serials:', error);
      return [];
    }
  },
  
  /**
   * Save serial numbers to the database
   * @param {Array<string>} serials - Array of serial codes
   * @param {string} modelName - Model name
   * @returns {Promise<Object>} Result of the save operation
   */
  async saveSerialNumbers(serials, modelName) {
    try {
      // Instead of manually inserting, use the new database function
      // This will be more efficient and handle batch processing server-side
      const startNumber = parseInt(serials[0].slice(-4)) || 1;
      const endNumber = parseInt(serials[serials.length - 1].slice(-4)) || startNumber + serials.length - 1;
      
      return await this.generateSerialBatch(
        modelName, 
        startNumber, 
        endNumber
      );
    } catch (error) {
      console.error('Error saving serial numbers:', error);
      return {
        success: false,
        error: error.message || 'Unknown error saving serials',
        details: error
      };
    }
  },
  
  /**
   * Mark a serial number as used
   * @param {string} serialCode - Serial code to update
   * @param {Object} options - Additional options (productId, notes)
   * @returns {Promise<boolean>} Success indicator
   */
  async useSerialNumber(serialCode, options = {}) {
    try {
      const { client, status: connStatus } = await this.getClient();
      
      if (!connStatus.connected) {
        throw new Error(`Cannot mark serial as used: ${connStatus.message}`);
      }
      
      // Use the database function if available
      try {
        const { data, error } = await client.rpc(
          'use_serial_number',
          { 
            p_serial_code: serialCode,
            p_product_id: options.productId || null,
            p_notes: options.notes || null
          }
        );
        
        if (error) {
          throw error;
        }
        
        return data; // Should be true if successful
      } catch (funcError) {
        // Fallback to regular update if function doesn't exist
        console.warn('Function use_serial_number not available, using regular update');
        
        const { error } = await client
          .from('serial_numbers')
          .update({
            used_at: new Date().toISOString(),
            product_id: options.productId,
            notes: options.notes,
            last_updated: new Date().toISOString()
          })
          .eq('serial_code', serialCode);
          
        if (error) {
          throw error;
        }
        
        return true;
      }
    } catch (error) {
      console.error('Error updating serial status:', error);
      return false;
    }
  },
  
  /**
   * Get the last used sequence number for each model
   * @returns {Promise<Object>} Model sequence tracker
   */
  async getModelSequenceTracker() {
    try {
      const { client, status } = await this.getClient();
      
      if (!status.connected) {
        throw new Error(`Cannot get model sequence tracker: ${status.message}`);
      }
      
      // Try using the database function
      try {
        const { data, error } = await client.rpc('get_model_sequence_tracker');
        
        if (error) {
          throw error;
        }
        
        // Convert array to object
        const tracker = {};
        data.forEach(item => {
          tracker[item.model_name] = {
            lastNumber: item.last_number,
            lastDate: item.last_date
          };
        });
        
        return tracker;
      } catch (funcError) {
        // Fallback to regular query if function doesn't exist
        console.warn('Function get_model_sequence_tracker not available, using regular query');
        
        // This fallback query is simplified and may not exactly match the function's logic
        const { data, error } = await client
          .from('serial_numbers')
          .select('model_name, serial_code, created_at')
          .order('created_at', { ascending: false });
          
        if (error) {
          throw error;
        }
        
        // Process the data to extract last number for each model
        const tracker = {};
        data.forEach(item => {
          const modelName = item.model_name;
          if (!tracker[modelName]) {
            // Try to extract the number part (last 4 digits)
            const match = item.serial_code.match(/(\d{4})$/);
            const number = match ? parseInt(match[1]) : 0;
            
            tracker[modelName] = {
              lastNumber: number,
              lastDate: new Date(item.created_at).toISOString().split('T')[0]
            };
          }
        });
        
        return tracker;
      }
    } catch (error) {
      console.error('Error getting model sequence tracker:', error);
      return {};
    }
  },
  
  /**
   * Get serial number statistics by model and status
   * @returns {Promise<Array>} Statistics data
   */
  async getSerialNumberStats() {
    try {
      const { client, status } = await this.getClient();
      
      if (!status.connected) {
        throw new Error(`Cannot get serial number stats: ${status.message}`);
      }
      
      const { data, error } = await client
        .from('serial_number_stats')
        .select('*');
        
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error getting serial number stats:', error);
      return [];
    }
  },
  
  /**
   * Get recent serial batches
   * @param {number} limit - Maximum number of batches to return
   * @returns {Promise<Array>} Batch data
   */
  async getRecentBatches(limit = 10) {
    try {
      const { client, status } = await this.getClient();
      
      if (!status.connected) {
        throw new Error(`Cannot get recent batches: ${status.message}`);
      }
      
      const { data, error } = await client
        .from('serial_batches')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
        
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error getting recent batches:', error);
      return [];
    }
  }
};

export default SerialNumberDB;