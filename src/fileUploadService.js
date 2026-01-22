import { supabase } from './supabaseClient';

const STORAGE_BUCKET = 'session-files';

/**
 * Upload a file to Supabase Storage and save metadata to database
 * @param {File} file - The file to upload
 * @param {string} sessionId - The session ID this file belongs to
 * @param {string} userId - The user ID who owns the file
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export const uploadSessionFile = async (file, sessionId, userId) => {
  try {
    if (!file || !sessionId || !userId) {
      return {
        success: false,
        error: 'Missing required parameters: file, sessionId, or userId'
      };
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      return {
        success: false,
        error: 'File size exceeds 50MB limit'
      };
    }

    // Create a unique file path: userId/sessionId/timestamp-filename
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filePath = `${userId}/${sessionId}/${timestamp}-${sanitizedFileName}`;

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return {
        success: false,
        error: uploadError.message || 'Failed to upload file to storage'
      };
    }

    // Get public URL for the file
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    if (!urlData || !urlData.publicUrl) {
      // If public URL fails, try to clean up the uploaded file
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([filePath]);
      
      return {
        success: false,
        error: 'Failed to generate file URL'
      };
    }

    // Save file metadata to database
    const { data: dbData, error: dbError } = await supabase
      .from('session_files')
      .insert([
        {
          session_id: sessionId,
          user_id: userId,
          file_name: file.name,
          file_type: file.type || 'application/octet-stream',
          file_size: file.size,
          storage_path: filePath,
          storage_url: urlData.publicUrl
        }
      ])
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      
      // Clean up the uploaded file from storage
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([filePath]);
      
      return {
        success: false,
        error: dbError.message || 'Failed to save file metadata'
      };
    }

    return {
      success: true,
      data: dbData
    };
  } catch (error) {
    console.error('Unexpected error during file upload:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};

/**
 * Get all files for a specific session
 * @param {string} sessionId - The session ID to get files for
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export const getSessionFiles = async (sessionId) => {
  try {
    if (!sessionId) {
      return {
        success: false,
        error: 'Session ID is required'
      };
    }

    const { data, error } = await supabase
      .from('session_files')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching session files:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch session files'
      };
    }

    return {
      success: true,
      data: data || []
    };
  } catch (error) {
    console.error('Unexpected error fetching session files:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};

/**
 * Delete a file from both storage and database
 * @param {string} fileId - The file ID to delete
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const deleteSessionFile = async (fileId) => {
  try {
    if (!fileId) {
      return {
        success: false,
        error: 'File ID is required'
      };
    }

    // First, get the file metadata to know the storage path
    const { data: fileData, error: fetchError } = await supabase
      .from('session_files')
      .select('storage_path')
      .eq('id', fileId)
      .single();

    if (fetchError || !fileData) {
      console.error('Error fetching file metadata:', fetchError);
      return {
        success: false,
        error: 'File not found'
      };
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([fileData.storage_path]);

    if (storageError) {
      console.error('Error deleting from storage:', storageError);
      // Continue to delete from database even if storage deletion fails
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('session_files')
      .delete()
      .eq('id', fileId);

    if (dbError) {
      console.error('Error deleting from database:', dbError);
      return {
        success: false,
        error: dbError.message || 'Failed to delete file record'
      };
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Unexpected error during file deletion:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};

/**
 * Delete all files for a specific session
 * @param {string} sessionId - The session ID to delete files for
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const deleteAllSessionFiles = async (sessionId) => {
  try {
    if (!sessionId) {
      return {
        success: false,
        error: 'Session ID is required'
      };
    }

    // Get all files for this session
    const { data: files, error: fetchError } = await supabase
      .from('session_files')
      .select('id, storage_path')
      .eq('session_id', sessionId);

    if (fetchError) {
      console.error('Error fetching session files:', fetchError);
      return {
        success: false,
        error: 'Failed to fetch session files'
      };
    }

    if (!files || files.length === 0) {
      return { success: true }; // No files to delete
    }

    // Delete all files from storage
    const storagePaths = files.map(f => f.storage_path);
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(storagePaths);

    if (storageError) {
      console.error('Error deleting files from storage:', storageError);
      // Continue to delete from database even if storage deletion fails
    }

    // Delete all records from database
    const { error: dbError } = await supabase
      .from('session_files')
      .delete()
      .eq('session_id', sessionId);

    if (dbError) {
      console.error('Error deleting from database:', dbError);
      return {
        success: false,
        error: dbError.message || 'Failed to delete file records'
      };
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Unexpected error during session files deletion:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};

/**
 * Format file size to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Get file icon based on file type
 * @param {string} fileType - MIME type of the file
 * @returns {string} Icon identifier
 */
export const getFileIcon = (fileType) => {
  if (fileType.startsWith('image/')) return 'image';
  if (fileType.startsWith('video/')) return 'video';
  if (fileType.startsWith('audio/')) return 'audio';
  if (fileType.includes('pdf')) return 'pdf';
  if (fileType.includes('word') || fileType.includes('document')) return 'document';
  if (fileType.includes('sheet') || fileType.includes('excel')) return 'spreadsheet';
  if (fileType.includes('presentation') || fileType.includes('powerpoint')) return 'presentation';
  if (fileType.includes('text')) return 'text';
  if (fileType.includes('zip') || fileType.includes('rar') || fileType.includes('archive')) return 'archive';
  return 'file';
};

/**
 * Get a signed URL for accessing a file (valid for 1 hour)
 * @param {string} storagePath - The storage path of the file
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
export const getFileUrl = async (storagePath) => {
  try {
    if (!storagePath) {
      return {
        success: false,
        error: 'Storage path is required'
      };
    }

    // Get a signed URL valid for 1 hour
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(storagePath, 3600); // 3600 seconds = 1 hour

    if (error) {
      console.error('Error creating signed URL:', error);
      return {
        success: false,
        error: error.message || 'Failed to get file URL'
      };
    }

    return {
      success: true,
      url: data.signedUrl
    };
  } catch (error) {
    console.error('Unexpected error getting file URL:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};

/**
 * Open or download a file
 * @param {string} storagePath - The storage path of the file
 * @param {string} fileName - The name of the file
 * @param {string} fileType - The MIME type of the file
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const openFile = async (storagePath, fileName, fileType) => {
  try {
    const result = await getFileUrl(storagePath);
    
    if (!result.success) {
      return result;
    }

    // Check if file can be viewed in browser
    const viewableTypes = [
      'image/',
      'application/pdf',
      'text/',
      'video/',
      'audio/'
    ];
    
    const canViewInBrowser = viewableTypes.some(type => fileType.startsWith(type));

    if (canViewInBrowser) {
      // Open in new tab for viewable files
      window.open(result.url, '_blank');
    } else {
      // Download for other file types
      const link = document.createElement('a');
      link.href = result.url;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Unexpected error opening file:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred'
    };
  }
};
