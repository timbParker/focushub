# Database Setup Instructions

## Setting up the database tables in Supabase

Follow these steps to set up the database tables for Focus Hub:

### 1. Access Supabase SQL Editor

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click on **SQL Editor** in the left sidebar

### 2. Run the SQL Script

1. Copy the contents of `supabase_setup.sql`
2. Paste it into the SQL Editor
3. Click **Run** or press `Ctrl/Cmd + Enter`

### 3. Create Supabase Storage Bucket

1. Click on **Storage** in the left sidebar
2. Click **Create a new bucket**
3. Set the following:
   - **Name**: `session-files`
   - **Public bucket**: Leave unchecked (private bucket)
4. Click **Create bucket**
5. Click on the newly created `session-files` bucket
6. Click on **Policies** tab
7. Create a policy for authenticated users:
   - **Policy name**: `Allow authenticated users to upload files`
   - **Allowed operation**: INSERT
   - **Policy definition**: 
     ```sql
     (bucket_id = 'session-files'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid)
     ```
8. Create another policy:
   - **Policy name**: `Allow users to read their own files`
   - **Allowed operation**: SELECT
   - **Policy definition**: 
     ```sql
     (bucket_id = 'session-files'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid)
     ```
9. Create a third policy:
   - **Policy name**: `Allow users to delete their own files`
   - **Allowed operation**: DELETE
   - **Policy definition**: 
     ```sql
     (bucket_id = 'session-files'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid)
     ```

### 4. Verify the Tables

1. Click on **Table Editor** in the left sidebar
2. You should see three tables:

#### `user_profiles` table:
   - `id` (UUID, Primary Key)
   - `user_id` (UUID, Foreign Key to auth.users)
   - `username` (Text, Unique)
   - `email` (Text)
   - `full_name` (Text)
   - `created_at` (Timestamp)
   - `updated_at` (Timestamp)

#### `focus_sessions` table:
   - `id` (UUID, Primary Key)
   - `user_id` (UUID, Foreign Key to auth.users)
   - `session_name` (Text)
   - `duration_minutes` (Integer)
   - `time_remaining_seconds` (Integer)
   - `status` (Text)
   - `started_at` (Timestamp)
   - `completed_at` (Timestamp)
   - `created_at` (Timestamp)
   - `updated_at` (Timestamp)

#### `session_files` table:
   - `id` (UUID, Primary Key)
   - `session_id` (UUID, Foreign Key to focus_sessions)
   - `user_id` (UUID, Foreign Key to auth.users)
   - `file_name` (Text)
   - `file_type` (Text)
   - `file_size` (BigInt)
   - `storage_path` (Text)
   - `storage_url` (Text)
   - `created_at` (Timestamp)
   - `updated_at` (Timestamp)

### 5. Verify Row Level Security

1. Click on **Authentication** → **Policies** in the left sidebar

#### For `user_profiles` table:
   - Anyone can view user profiles
   - Users can insert their own profile
   - Users can update their own profile

#### For `focus_sessions` table:
   - Users can view their own sessions
   - Users can insert their own sessions
   - Users can update their own sessions
   - Users can delete their own sessions

#### For `session_files` table:
   - Users can view their own files
   - Users can insert their own files
   - Users can delete their own files

## Features Implemented

✅ **User Authentication**
- Sign up with email, password, username, and full name
- Login with either email or username
- Username uniqueness validation
- Secure password authentication

✅ **Timer Functionality**
- Start, pause, and resume timer
- Stop session early
- Auto-complete when timer reaches 0

✅ **Session Saving**
- Sessions are saved to Supabase database
- Each session is linked to the authenticated user
- Tracks session name, duration, status, and timestamps

✅ **Session History**
- View total session count in sidebar
- Latest session display
- Full session history stored in database

✅ **Row Level Security**
- Users can only see and manage their own sessions
- Secure data access with Supabase RLS policies
- Public username lookups for login functionality

✅ **File Upload System**
- Upload files during active sessions
- Files stored securely in Supabase Storage
- File metadata tracked in database with foreign key relationships
- Support for multiple file types (PDF, DOC, TXT, images, videos, etc.)
- File size limit: 50MB per file
- View all files attached to a session
- Delete files from both storage and database
- Files automatically deleted when session is deleted (CASCADE)

## Next Steps

After setting up the database:
1. Make sure your `.env` file has the correct Supabase credentials
2. Restart your development server if needed
3. Log in and start creating focus sessions!
