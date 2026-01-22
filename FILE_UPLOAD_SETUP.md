# File Upload System Setup Guide

## Overview

The file upload system allows users to upload study materials during active focus sessions. Files are stored in Supabase Storage, and their metadata is tracked in the database with proper foreign key relationships.

## Architecture

### Database Schema

The `session_files` table stores file metadata:
- **id**: UUID primary key
- **session_id**: Foreign key to `focus_sessions(id)` with CASCADE delete
- **user_id**: Foreign key to `auth.users(id)` with CASCADE delete
- **file_name**: Original filename
- **file_type**: MIME type of the file
- **file_size**: File size in bytes
- **storage_path**: Path in Supabase Storage
- **storage_url**: Public URL to access the file
- **created_at**: Timestamp of upload
- **updated_at**: Auto-updated timestamp

### Storage Structure

Files are organized in Supabase Storage with the following path structure:
```
session-files/
  └── {user_id}/
      └── {session_id}/
          └── {timestamp}-{sanitized_filename}
```

This structure ensures:
- Files are organized by user and session
- No filename conflicts (timestamp prefix)
- Easy cleanup when users/sessions are deleted

## Setup Instructions

### Step 1: Run Database Migration

1. Open Supabase SQL Editor
2. Run the `supabase_setup.sql` file (includes session_files table)
3. Verify the table is created in Table Editor

### Step 2: Create Storage Bucket

1. Go to **Storage** in Supabase Dashboard
2. Click **Create a new bucket**
3. Configure:
   - Name: `session-files`
   - Public: **Unchecked** (private bucket)
4. Click **Create bucket**

### Step 3: Configure Storage Policies

Add these RLS policies to the `session-files` bucket:

#### Policy 1: Upload Files
```sql
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'session-files' AND
  auth.uid() = (storage.foldername(name))[1]::uuid
);
```

#### Policy 2: Read Files
```sql
CREATE POLICY "Allow users to read their own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'session-files' AND
  auth.uid() = (storage.foldername(name))[1]::uuid
);
```

#### Policy 3: Delete Files
```sql
CREATE POLICY "Allow users to delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'session-files' AND
  auth.uid() = (storage.foldername(name))[1]::uuid
);
```

### Step 4: Verify Setup

1. Start a focus session
2. Click "Upload Study Materials"
3. Select a file (max 50MB)
4. Verify:
   - File appears in the uploaded files list
   - File is visible in Supabase Storage
   - File metadata is in `session_files` table

## Features

### File Upload
- **Supported Types**: PDF, DOC, DOCX, TXT, images, videos, audio, and more
- **Size Limit**: 50MB per file
- **Requirements**: Must have an active session
- **Process**:
  1. User clicks "Upload Study Materials"
  2. Selects a file
  3. File is uploaded to Supabase Storage
  4. Metadata is saved to database
  5. File appears in session's file list
  6. AI acknowledges the upload

### File Management
- **View Files**: All files for current session displayed
- **Open Files**: Click to view/download uploaded files
  - Images and PDFs open in new tab
  - Other files download automatically
- **Delete Files**: Remove file from storage and database
- **File Info**: Shows filename, size, and type icon
- **Automatic Cleanup**: Files deleted when session is deleted (CASCADE)

### Security
- **Authentication Required**: Only authenticated users can upload
- **User Isolation**: Users can only access their own files
- **Path Validation**: File paths contain user ID for security
- **RLS Policies**: Database and storage protected by RLS

## API Functions

### uploadSessionFile(file, sessionId, userId)
Uploads a file to storage and saves metadata.

**Parameters:**
- `file`: File object from input
- `sessionId`: UUID of the current session
- `userId`: UUID of the authenticated user

**Returns:**
```javascript
{
  success: boolean,
  data?: {
    id: string,
    session_id: string,
    user_id: string,
    file_name: string,
    file_type: string,
    file_size: number,
    storage_path: string,
    storage_url: string,
    created_at: string,
    updated_at: string
  },
  error?: string
}
```

### getSessionFiles(sessionId)
Retrieves all files for a specific session.

**Parameters:**
- `sessionId`: UUID of the session

**Returns:**
```javascript
{
  success: boolean,
  data?: Array<FileMetadata>,
  error?: string
}
```

### deleteSessionFile(fileId)
Deletes a file from both storage and database.

**Parameters:**
- `fileId`: UUID of the file to delete

**Returns:**
```javascript
{
  success: boolean,
  error?: string
}
```

### getFileUrl(storagePath)
Gets a signed URL for accessing a file (valid for 1 hour).

**Parameters:**
- `storagePath`: Path of the file in storage

**Returns:**
```javascript
{
  success: boolean,
  url?: string,
  error?: string
}
```

### openFile(storagePath, fileName, fileType)
Opens or downloads a file based on its type.

**Parameters:**
- `storagePath`: Path of the file in storage
- `fileName`: Name of the file
- `fileType`: MIME type of the file

**Returns:**
```javascript
{
  success: boolean,
  error?: string
}
```

**Behavior:**
- Images, PDFs, videos, audio, and text files open in new tab
- Other file types are downloaded

### Helper Functions
- `formatFileSize(bytes)`: Converts bytes to human-readable format
- `getFileIcon(fileType)`: Returns appropriate icon identifier for file type

## Database Relationships

```
auth.users (1) ──< (many) session_files
                      ↓ (foreign key: user_id)
                      
focus_sessions (1) ──< (many) session_files
                      ↓ (foreign key: session_id)
```

**Cascade Behavior:**
- When a user is deleted → all their files are deleted
- When a session is deleted → all its files are deleted
- When a file is deleted → removed from both storage and database

## Error Handling

The system handles various error scenarios:

1. **No Active Session**: Prompts user to start a session first
2. **File Too Large**: Shows error if file exceeds 50MB
3. **Upload Failed**: Cleans up partial uploads
4. **Storage Error**: Removes database record if storage fails
5. **Database Error**: Removes storage file if database insert fails

## Usage Example

```javascript
// Upload a file
const result = await uploadSessionFile(
  file,           // File object from input
  sessionId,      // Current session UUID
  userId          // Current user UUID
);

if (result.success) {
  console.log('File uploaded:', result.data);
} else {
  console.error('Upload failed:', result.error);
}

// Get session files
const filesResult = await getSessionFiles(sessionId);
if (filesResult.success) {
  console.log('Session files:', filesResult.data);
}

// Delete a file
const deleteResult = await deleteSessionFile(fileId);
if (deleteResult.success) {
  console.log('File deleted successfully');
}
```

## Troubleshooting

### Files not uploading
- Check if storage bucket `session-files` exists
- Verify storage policies are configured correctly
- Check browser console for errors
- Ensure user is authenticated

### Files not appearing in list
- Verify `session_files` table exists
- Check RLS policies on `session_files` table
- Ensure foreign key constraints are properly set

### Storage access denied
- Check storage bucket policies
- Verify bucket is set to private
- Ensure user ID matches in file path

### Database foreign key errors
- Ensure `focus_sessions` table exists
- Verify session ID is valid
- Check user is authenticated

## Best Practices

1. **Always validate file size** before upload (50MB limit)
2. **Clean up files** when sessions are deleted (handled automatically)
3. **Sanitize filenames** to prevent path traversal (handled automatically)
4. **Use unique filenames** to prevent conflicts (timestamp prefix added)
5. **Check upload success** before updating UI
6. **Handle errors gracefully** with user-friendly messages

## Performance Considerations

- Files are uploaded directly to Supabase Storage (no server intermediary)
- Metadata queries are indexed on `session_id` and `user_id`
- File list is loaded only when a session is active
- File deletion removes both storage and database records in one operation

## Future Enhancements

Potential improvements for the file upload system:

- [x] File preview/download functionality ✅ **Implemented**
- [ ] Drag-and-drop file upload
- [ ] Multiple file upload at once
- [ ] File type restrictions per session
- [ ] Image thumbnail generation
- [ ] File sharing between users
- [ ] File version history
- [ ] Compression for large files
- [ ] In-app document viewer