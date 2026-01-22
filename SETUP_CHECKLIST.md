# Focus Hub Setup Checklist

Quick reference guide to set up Focus Hub with file upload functionality.

## ✅ Prerequisites Setup

- [ ] Node.js installed (v14+)
- [ ] Supabase account created
- [ ] Google AI API key obtained
- [ ] Git repository cloned

## ✅ Step 1: Install Dependencies

```bash
cd FocusHub/focushub
npm install
```

## ✅ Step 2: Environment Variables

Create `.env` file in the `focushub` directory:

```env
REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
REACT_APP_GOOGLE_AI_API_KEY=your_google_ai_key_here
```

Get Supabase credentials:
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Copy **Project URL** and **anon/public key**

## ✅ Step 3: Database Setup

### 3.1 Run SQL Script

1. Open Supabase Dashboard
2. Click **SQL Editor**
3. Copy contents of `supabase_setup.sql`
4. Paste and click **Run**

**Expected result:** 3 tables created
- `user_profiles`
- `focus_sessions`
- `session_files`

### 3.2 Verify Tables

1. Go to **Table Editor**
2. Confirm all 3 tables exist
3. Check that RLS is enabled (shield icon)

## ✅ Step 4: Storage Bucket Setup

### 4.1 Create Bucket

1. Click **Storage** in Supabase sidebar
2. Click **Create a new bucket**
3. Settings:
   - **Name**: `session-files`
   - **Public bucket**: ❌ (leave unchecked)
   - **File size limit**: 50 MB
   - **Allowed MIME types**: Leave empty (allow all)
4. Click **Create bucket**

### 4.2 Configure Storage Policies

Click on the `session-files` bucket, then **Policies** tab.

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

**Quick way to add policies:**
1. Click **New policy**
2. Select **For full customization** → **Create policy**
3. Paste the SQL
4. Click **Review**
5. Click **Save policy**

## ✅ Step 5: Verify RLS Policies

### Database Tables

Go to **Authentication** → **Policies**

#### user_profiles
- [x] Anyone can view user profiles (SELECT)
- [x] Users can insert their own profile (INSERT)
- [x] Users can update their own profile (UPDATE)

#### focus_sessions
- [x] Users can view their own sessions (SELECT)
- [x] Users can insert their own sessions (INSERT)
- [x] Users can update their own sessions (UPDATE)
- [x] Users can delete their own sessions (DELETE)

#### session_files
- [x] Users can view their own files (SELECT)
- [x] Users can insert their own files (INSERT)
- [x] Users can delete their own files (DELETE)

## ✅ Step 6: Start Development Server

```bash
npm start
```

The app should open at [http://localhost:3000](http://localhost:3000)

## ✅ Step 7: Test the Application

### 7.1 Test Authentication
- [ ] Create a new account
- [ ] Sign out
- [ ] Sign in with email
- [ ] Sign in with username

### 7.2 Test Focus Sessions
- [ ] Create a new session
- [ ] Pause session
- [ ] Resume session
- [ ] Stop session
- [ ] View session in sidebar

### 7.3 Test File Upload
- [ ] Start a session
- [ ] Click "Upload Study Materials"
- [ ] Upload a text file
- [ ] Verify file appears in list
- [ ] Upload a PDF file
- [ ] Upload an image
- [ ] Check file size is displayed
- [ ] Try uploading file > 50MB (should fail with error)

### 7.4 Test File Management
- [ ] View all uploaded files
- [ ] Click "Open" button on an image (should open in new tab)
- [ ] Click "Open" button on a PDF (should open in new tab)
- [ ] Click "Open" button on a DOC file (should download)
- [ ] Delete a file
- [ ] Verify file is removed from list
- [ ] End session and start new one
- [ ] Verify old session files don't appear

### 7.5 Test AI Assistant
- [ ] Upload a text file
- [ ] Wait for AI analysis
- [ ] Send a message to AI
- [ ] Ask question about uploaded file
- [ ] Verify AI responds

### 7.6 Verify Database
1. Go to Supabase **Table Editor**
2. Open `session_files` table
3. Verify uploaded files appear
4. Note the `session_id` foreign key
5. Delete a session from `focus_sessions`
6. Refresh `session_files`
7. Verify files were cascade deleted

### 7.7 Verify Storage
1. Go to Supabase **Storage**
2. Open `session-files` bucket
3. Navigate to your user ID folder
4. Verify uploaded files exist
5. Delete a file from dashboard
6. Refresh storage bucket
7. Verify file was removed

## 🎉 Success Criteria

All of the following should work:
- ✅ User registration and login
- ✅ Creating and managing focus sessions
- ✅ Uploading files during sessions
- ✅ Viewing uploaded files list
- ✅ Deleting files
- ✅ Files organized by user/session in storage
- ✅ Cascade deletion (session delete → files delete)
- ✅ AI chat with file context
- ✅ Proper error handling

## 🐛 Common Issues

### Issue: "Missing Supabase environment variables"
**Solution:** Create `.env` file with correct variables

### Issue: "Failed to upload file: storage bucket not found"
**Solution:** Create `session-files` bucket in Supabase Storage

### Issue: "Failed to upload file: access denied"
**Solution:** Configure storage policies (Step 4.2)

### Issue: Files upload but don't appear in list
**Solution:** Check RLS policies on `session_files` table

### Issue: "Please start a session before uploading files"
**Solution:** Click "Start New Session" first

### Issue: Foreign key constraint error
**Solution:** Run `supabase_setup.sql` to create proper schema

### Issue: Files not deleted from storage
**Solution:** Verify storage DELETE policy is configured

## 📚 Additional Resources

- [`DATABASE_SETUP.md`](./DATABASE_SETUP.md) - Detailed database setup
- [`FILE_UPLOAD_SETUP.md`](./FILE_UPLOAD_SETUP.md) - File upload system guide
- [`README.md`](./README.md) - Full project documentation

## 🚀 Deployment Checklist

When deploying to production:

- [ ] Environment variables set in hosting platform
- [ ] Database tables created in production Supabase
- [ ] Storage bucket created in production
- [ ] Storage policies configured
- [ ] RLS policies enabled on all tables
- [ ] Test all functionality in production
- [ ] Monitor error logs
- [ ] Set up backups for database
- [ ] Configure CORS if needed

## 🔒 Security Checklist

- [ ] RLS enabled on all tables ✓
- [ ] Storage bucket is private ✓
- [ ] Storage policies validate user ID ✓
- [ ] File paths include user ID ✓
- [ ] Foreign key constraints enforce relationships ✓
- [ ] Cascade deletes configured ✓
- [ ] API keys stored in environment variables ✓
- [ ] No sensitive data in client-side code ✓

---

**Need help?** Check the detailed guides:
- Database issues → [`DATABASE_SETUP.md`](./DATABASE_SETUP.md)
- File upload issues → [`FILE_UPLOAD_SETUP.md`](./FILE_UPLOAD_SETUP.md)
- General info → [`README.md`](./README.md)
