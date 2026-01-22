-- Create session_files table to store file uploads for each session
CREATE TABLE IF NOT EXISTS session_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES focus_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    storage_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_session_files_session_id ON session_files(session_id);
CREATE INDEX IF NOT EXISTS idx_session_files_user_id ON session_files(user_id);
CREATE INDEX IF NOT EXISTS idx_session_files_created_at ON session_files(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE session_files ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to view only their own files
CREATE POLICY "Users can view their own files"
    ON session_files FOR SELECT
    USING (auth.uid() = user_id);

-- Create policy to allow users to insert their own files
CREATE POLICY "Users can insert their own files"
    ON session_files FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Create policy to allow users to delete their own files
CREATE POLICY "Users can delete their own files"
    ON session_files FOR DELETE
    USING (auth.uid() = user_id);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at timestamp
DROP TRIGGER IF EXISTS update_session_files_updated_at ON session_files;
CREATE TRIGGER update_session_files_updated_at
    BEFORE UPDATE ON session_files
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Note: You need to create a storage bucket named 'session-files' in Supabase Storage
-- Go to Storage > Create a new bucket > Name: 'session-files' > Public: false
