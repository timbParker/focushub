# YouTube Music Integration Setup

This guide will help you set up the YouTube Music integration for FocusHub, allowing users to play focus music during their study sessions.

## Features

- 🎵 Search for focus music from YouTube
- 🔥 Browse trending music videos
- ▶️ Play music in an embedded player
- 🎨 Beautiful purple-themed music UI
- 📱 Fully responsive on all devices

## Prerequisites

1. A Google Cloud Platform (GCP) account
2. YouTube Data API v3 enabled
3. OAuth 2.0 credentials (optional, for user playlists)

## Setup Instructions

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **YouTube Data API v3**:
   - Navigate to **APIs & Services** → **Library**
   - Search for "YouTube Data API v3"
   - Click **Enable**

### Step 2: Get API Key

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **API Key**
3. Copy the generated API key
4. (Optional) Restrict the key to YouTube Data API v3 for security

### Step 3: Create OAuth 2.0 Client ID (Optional)

**Note:** Only needed if you want users to access their personal playlists.

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Choose **Web application**
4. Add authorized redirect URIs:
   - For development: `http://localhost:3000`
   - For production: `https://yourdomain.com`
5. Copy the Client ID

### Step 4: Configure Environment Variables

Create a `.env` file in the `focushub` directory (if it doesn't exist):

```bash
# Existing Supabase and Google AI keys
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_key
REACT_APP_GOOGLE_AI_API_KEY=your_google_ai_key

# YouTube Music Configuration
REACT_APP_YOUTUBE_API_KEY=your_youtube_api_key_here
REACT_APP_YOUTUBE_CLIENT_ID=your_youtube_oauth_client_id_here
REACT_APP_YOUTUBE_REDIRECT_URI=http://localhost:3000
```

**Important:** Never commit your `.env` file to version control!

### Step 5: Install Dependencies

The required dependency (`axios`) should already be installed. If not:

```bash
cd focushub
npm install axios
```

### Step 6: Test the Integration

1. Start your development server:
   ```bash
   npm start
   ```

2. Log in to FocusHub

3. Look for the **Focus Music** section in the sidebar (purple music icon)

4. Try searching for music:
   - Type "lofi study music" in the search bar
   - Click on any video to play it
   - The player will appear in the bottom-right corner

## Usage

### Searching for Music

1. Open the sidebar
2. Scroll to the **Focus Music** section
3. Enter a search query (e.g., "ambient music", "concentration music")
4. Click the search button or press Enter
5. Click on any video thumbnail to play it

### Playing Music

- Click any music item to open the player
- The player appears as a floating modal in the bottom-right
- Click the X button to close the player
- Music will continue playing in the background

### Default Content

By default, the app loads **Trending Music** from the Music category. Users can search to find specific focus music.

## API Quota Management

YouTube Data API has a daily quota limit (10,000 units by default):

- **Search operation:** ~100 units per request
- **Get trending videos:** ~1 unit per request

**Tips to conserve quota:**
- Cache search results when possible
- Limit the number of results returned
- Consider implementing server-side caching for trending music

## Troubleshooting

### "Loading music..." never finishes

**Solution:** Check that your YouTube API key is correct in `.env`

### Videos won't play

**Solution:** Ensure your API key has proper permissions for YouTube Data API v3

### CORS errors

**Solution:** This shouldn't happen with the YouTube Data API, but if it does:
- Check that your domain is authorized in Google Cloud Console
- Make sure you're using the correct API endpoints

### Quota exceeded errors

**Solution:**
- Wait for the quota to reset (daily at midnight Pacific Time)
- Request a quota increase from Google Cloud Console
- Implement caching to reduce API calls

## Features Implemented

✅ Music search functionality
✅ Trending music display
✅ YouTube player integration
✅ Responsive design (mobile, tablet, desktop)
✅ Beautiful purple-themed UI
✅ Smooth animations
✅ Sidebar integration

## Future Enhancements

- 🔐 OAuth integration for personal playlists
- 💾 Save favorite music
- 📋 Create custom playlists
- 🔄 Autoplay next video
- 🎚️ Volume control
- ⏭️ Skip/previous controls
- 📊 Music playback statistics

## Security Notes

1. **Never expose your API keys** in client-side code or version control
2. **Restrict your API keys** to specific APIs and domains in GCP
3. **Monitor your API usage** in Google Cloud Console
4. **Use OAuth 2.0** for accessing user-specific data

## Support

If you encounter any issues:

1. Check the browser console for error messages
2. Verify all environment variables are set correctly
3. Ensure YouTube Data API v3 is enabled in your GCP project
4. Check API quota usage in Google Cloud Console

## Resources

- [YouTube Data API Documentation](https://developers.google.com/youtube/v3)
- [Google Cloud Console](https://console.cloud.google.com/)
- [YouTube API Quota Calculator](https://developers.google.com/youtube/v3/determine_quota_cost)

---

**Happy focusing with music! 🎵✨**
