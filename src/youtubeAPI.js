import axios from 'axios'

const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY
const BASE_URL = 'https://www.googleapis.com/youtube/v3'

const getHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`
  }
})

// Check if API key is configured
const checkApiKey = () => {
  if (!API_KEY || API_KEY === 'undefined') {
    console.warn('YouTube API key is not configured. Please add REACT_APP_YOUTUBE_API_KEY to your .env file.');
    return false;
  }
  return true;
}

// Search for music videos (doesn't require auth)
export const searchMusic = async (query) => {
  if (!checkApiKey()) {
    throw new Error('YouTube API key not configured');
  }

  try {
    const params = {
      part: 'snippet',
      q: query,
      type: 'video',
      videoCategoryId: '10', // Music category
      maxResults: 20,
      key: API_KEY
    }
    
    const response = await axios.get(`${BASE_URL}/search`, { params })
    return response.data
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    throw error;
  }
}

// Get trending music videos
export const getTrendingMusic = async () => {
  if (!checkApiKey()) {
    throw new Error('YouTube API key not configured');
  }

  try {
    const params = {
      part: 'snippet,contentDetails',
      chart: 'mostPopular',
      videoCategoryId: '10',
      regionCode: 'US',
      maxResults: 20,
      key: API_KEY
    }
    
    const response = await axios.get(`${BASE_URL}/videos`, { params })
    return response.data
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    throw error;
  }
}

// Get user's playlists (requires auth)
export const getUserPlaylists = async (token) => {
  const params = {
    part: 'snippet,contentDetails',
    mine: true,
    maxResults: 25,
    key: API_KEY
  }
  
  const response = await axios.get(`${BASE_URL}/playlists`, {
    params,
    ...getHeaders(token)
  })
  
  return response.data
}

// Get playlist items
export const getPlaylistItems = async (playlistId) => {
  const params = {
    part: 'snippet,contentDetails',
    playlistId: playlistId,
    maxResults: 50,
    key: API_KEY
  }
  
  const response = await axios.get(`${BASE_URL}/playlistItems`, { params })
  return response.data
}