# Serial Number Generator Module - Documentation

## Overview

The Serial Number Generator module is an enhanced system for creating, managing, and tracking product serial numbers. It features a robust database schema with server-side processing and an improved UI that supports analytics, history tracking, and QR code generation.

## Key Features

- **Efficient Serial Number Generation**: Create batches of unique serial numbers with model-specific prefixes
- **Database Integration**: Store and track serial numbers with usage tracking
- **QR Code Support**: Generate, download, and print QR codes for all serial numbers
- **Analytics Dashboard**: View statistics on serial number usage and distribution
- **History Tracking**: Maintain a complete history of all generated serial numbers
- **Duplicate Detection**: Automatically detect and prevent duplicate serial numbers
- **Model Sequence Tracking**: Track the last used sequence number for each model
- **Batch Processing**: Generate and save large batches of serial numbers efficiently

## Improved Database Schema

The enhanced database schema includes:

1. **serial_numbers table**: Stores individual serial numbers with metadata
   - Unique serial codes with model name and creation date
   - Usage tracking (when the serial number was used)
   - Product linking capabilities
   - Notes and metadata

2. **serial_batches table**: Tracks batch generation operations
   - Records batch creation details
   - Maintains start and end numbers
   - Stores generation statistics

3. **Database Functions**:
   - `generate_serial_batch`: Server-side batch generation with validation
   - `check_serial_exists`: Efficiently check for duplicate serial numbers
   - `use_serial_number`: Mark a serial number as used and associate with a product
   - `get_model_sequence_tracker`: Track sequence numbers by model

4. **Row-Level Security**: Enhanced security with proper RLS policies
   - Users can only access their own generated serial numbers
   - Admin users have broader access permissions

## How to Use

### Generate Serial Numbers

1. Enter a model name (will be converted to uppercase)
2. Specify either:
   - Starting number and batch count, OR
   - Starting number and end number
3. Click "Generate Serial Numbers"
4. View the generated serial numbers in the results panel
5. Click "Save to DB" to store them in the database

### Work with QR Codes

1. Generate serial numbers
2. Click the QR Code icon to show QR codes
3. Download QR codes as a ZIP file or print them directly

### View Analytics

1. Navigate to the "Analytics" tab
2. View statistics by model and status
3. See recent batch generation history

### Access History

1. Navigate to the "History" tab
2. View complete generation history
3. Use the more actions menu to:
   - Load historical batches back to the generator
   - Download serial numbers as text
   - Generate QR codes from historical batches
   - Save historical batches to the database

## SQL Schema Installation

To set up the database schema:

1. Connect to your Supabase project
2. Open the SQL Editor
3. Run the SQL script from `database/improved_serial_numbers_schema.sql`
4. The script will:
   - Create required tables and indexes
   - Set up database functions
   - Configure RLS policies
   - Grant necessary permissions

## Implementation Details

### Serial Number Format

Serial numbers follow the format: `MODELDDMYYNNN`

Where:
- `MODEL`: Model name (uppercase)
- `DD`: Two-digit day
- `M`: Month as uppercase letter (A-L for Jan-Dec)
- `YY`: Two-digit year
- `NNN`: Sequential number (padded with zeros)

Example: `ENGINE10A2500012` represents Engine model, 10th day of January 2025, sequence number 12.

### Uniqueness Enforcement

The system enforces uniqueness by Model+Month+Year+Sequence, regardless of day. This means:

- If serial "GBA09J250001" is generated on October 9th, 2025
- Then "GBA10J250001" CANNOT be generated on October 10th, 2025
- Because the model (GBA), month (J), year (25), and sequence (0001) combination must be unique

This prevents accidentally regenerating the same serial number on different days within the same month.

### Usage Tracking

Serial numbers have a simple tracking mechanism:
- A serial number without a `used_at` timestamp is considered available
- When used, the `used_at` timestamp is recorded along with product information
- The system reports status as either 'available' or 'used' based on this timestamp

## Technical Considerations

1. **Database Functions**: The module uses database functions for better performance and security.
2. **Error Handling**: Comprehensive error handling ensures robust operation.
3. **Batch Processing**: Large operations are divided into smaller batches to avoid timeouts.
4. **Caching**: Local storage is used to cache generation history and model tracking.
5. **Responsive Design**: The UI works well on various screen sizes.

## Migration Notes

If you're migrating from the previous version:

1. Run the SQL script to set up the new database schema
2. Replace the old component with the improved version
3. Add the new `serialNumberDB.js` utility file
4. Update any references to the serial number generator