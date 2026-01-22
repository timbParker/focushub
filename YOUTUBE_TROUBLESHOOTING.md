# YouTube Music - Troubleshooting Guide

## Common Error: 403 Forbidden

If you're seeing a **403 error** when loading music, follow these steps to fix it:

### Step 1: Check if API Key is Set

1. Open your `focushub` directory
2. Look for a file named `.env` (it starts with a dot!)
3. If it doesn't exist, create it

### Step 2: Add Your YouTube API Key

Add this line to your `.env` file:

```bash
REACT_APP_YOUTUBE_API_KEY=YOUR_API_KEY_HERE
```

**Important:** Replace `YOUR_API_KEY_HERE` with your actual API key from Google Cloud Console.

### Step 3: Get a YouTube API Key

If you don't have an API key yet:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing one)
3. Click "Enable APIs and Services"
4. Search for "YouTube Data API v3"
5. Click **Enable**
6. Go to "Credentials" (left sidebar)
7. Click "Create Credentials" → "API Key"
8. Copy the key that appears

### Step 4: Remove API Key Restrictions (for Development)

If you're getting 403 even with an API key:

1. Go to [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your API key
3. Under "API restrictions":
   - Select "Don't restrict key" (for development only!)
   - **OR** Select "Restrict key" and choose "YouTube Data API v3"
4. Under "Application restrictions":
   - For development: Select "None"
   - For production: Add your domain to "HTTP referrers"
5. Click **Save**

### Step 5: Restart Your Development Server

After adding/changing your `.env` file:

1. Stop your server (Ctrl+C in terminal)
2. Restart it:
   ```bash
   npm start
   ```

### Step 6: Verify It Works

1. Open FocusHub in your browser
2. Look at the sidebar "Focus Music" section
3. You should see trending music videos appear
4. Try searching for "lofi music"

---

## Still Not Working?

### Check Browser Console

1. Press F12 to open Developer Tools
2. Go to "Console" tab
3. Look for error messages
4. Common errors:

**"YouTube API key not configured"**
- Your .env file is missing or incorrect
- Make sure the file is named exactly `.env` (with the dot)
- Make sure the variable is named exactly `REACT_APP_YOUTUBE_API_KEY`

**"403: The request is missing a valid API key"**
- Your API key is not in the .env file
- The .env file is in the wrong location (should be in `focushub/` folder)
- You didn't restart the server after adding the key

**"403: API key not valid"**
- Your API key is incorrect
- Copy the key again from Google Cloud Console
- Make sure there are no extra spaces before/after the key

**"403: YouTube Data API has not been used in project"**
- You need to enable YouTube Data API v3 in Google Cloud Console
- Go to "Enable APIs and Services" and search for it

**"403: User Rate Limit Exceeded"**
- You've used up your daily quota (10,000 units)
- Wait for quota to reset (midnight Pacific Time)
- Or request a quota increase

### Check .env File Location

Your .env file should be at:
```
FocusHub/
└── focushub/           ← .env goes here!
    ├── src/
    ├── public/
    ├── package.json
    └── .env           ← This file!
```

NOT here:
```
FocusHub/
├── focushub/
└── .env              ← Wrong location!
```

### Example .env File

Your complete `.env` file should look like this:

```bash
# Supabase (you should already have these)
REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google AI (you should already have this)
REACT_APP_GOOGLE_AI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# YouTube Music (add this line!)
REACT_APP_YOUTUBE_API_KEY=AIzaSyYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY
```

---

## Production Deployment Notes

When deploying to production (Vercel, Netlify, etc.):

1. **Add environment variables** in your hosting platform's dashboard
2. **Restrict API key** to your production domain
3. **Monitor API usage** to avoid quota issues
4. Consider implementing **rate limiting** on the client side

---

## Need More Help?

1. Check the full setup guide: `YOUTUBE_MUSIC_SETUP.md`
2. Review YouTube API docs: https://developers.google.com/youtube/v3
3. Check your API quota: https://console.cloud.google.com/apis/dashboard

---

## Quick Fix Checklist

- [ ] Created `.env` file in `focushub/` directory
- [ ] Added `REACT_APP_YOUTUBE_API_KEY=your_key` to .env
- [ ] Enabled YouTube Data API v3 in Google Cloud Console
- [ ] Removed API restrictions (or restricted to YouTube Data API v3)
- [ ] Restarted development server (npm start)
- [ ] Cleared browser cache (Ctrl+Shift+R)
- [ ] Checked browser console for errors

If you've done all these steps and it still doesn't work, the issue might be with your Google Cloud project. Try creating a new project and a new API key.
