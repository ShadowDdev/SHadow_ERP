# Serial Number Database Integration

This document explains how the serial number generator has been integrated with the Supabase database to ensure uniqueness and persistence of generated serial numbers.

## Database Schema

The serial numbers are stored in a `serial_numbers` table with the following structure:

```sql
CREATE TABLE serial_numbers (
  serial_code TEXT PRIMARY KEY,
  model_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  used_at TIMESTAMP WITH TIME ZONE,
  product_id TEXT,
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb
);
```

### Key Features:

1. **Primary Key**: The `serial_code` itself is the primary key, ensuring uniqueness across the entire system
2. **Usage Tracking**: Serial numbers track when they are used via the `used_at` timestamp
3. **Product Association**: Can be linked to product records via `product_id`
4. **Metadata**: Flexible JSON storage for additional attributes
5. **Notes**: Text field for any additional information

## Implementation Details

### Generation Process

When generating serial numbers, the application:

1. Creates potential serial numbers based on the model name and date format
2. Checks the database for any existing serial numbers that match
3. If duplicates exist, shows an error and prevents generation
4. If all serial numbers are unique, saves them to the database

### Code Implementation

The serial number generation function now includes database operations:

```javascript
const generateSerialNumbers = async () => {
  // Input validation
  
  try {
    // Generate potential serial numbers
    
    // Check for duplicates in the database
    const duplicates = await checkExistingSerials(newSerials);
    
    if (duplicates.length > 0) {
      setDuplicateSerials(duplicates);
      // Show error notification
      return;
    }
    
    // Save to database
    const saveResult = await saveSerialsToDB(newSerials, modelNameUpper);
    
    // Update UI and local state
    
  } catch (error) {
    // Handle errors
  }
};
```

## Error Handling

- If serial numbers already exist in the database, the user is shown which specific serial numbers are duplicates
- Network errors or database errors are caught and displayed to the user
- Loading states indicate when database operations are in progress

## Future Enhancements

1. **Bulk Operations**: Enable bulk operations for marking serial numbers as used
2. **Search and Filter**: Add search functionality to find specific serial numbers
3. **Export Options**: Allow exporting filtered database results
4. **Scanning Interface**: Add QR code scanning to quickly lookup serial number information
5. **History Tracking**: Track all changes to serial number data over time

## Database Setup

To set up the required database table, run the SQL script in `database/serial_numbers_table.sql` through the Supabase SQL editor.