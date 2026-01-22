const CLIENT_ID = process.env.REACT_APP_YOUTUBE_CLIENT_ID
const REDIRECT_URI = process.env.REACT_APP_YOUTUBE_REDIRECT_URI
const SCOPE = 'https://www.googleapis.com/auth/youtube.readonly'

export const getAuthUrl = () => {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'token',
    scope: SCOPE
  })
  
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export const getTokenFromUrl = () => {
  return window.location.hash
    .substring(1)
    .split('&')
    .reduce((initial, item) => {
      let parts = item.split('=')
      initial[parts[0]] = decodeURIComponent(parts[1])
      return initial
    }, {})
}

export const setTokenToStorage = (token) => {
  window.localStorage.setItem('youtube_token', token)
  window.localStorage.setItem('youtube_token_timestamp', Date.now())
}

export const getTokenFromStorage = () => {
  const token = window.localStorage.getItem('youtube_token')
  const timestamp = window.localStorage.getItem('youtube_token_timestamp')
  
  // Token expires after 1 hour
  if (timestamp && Date.now() - timestamp > 3600000) {
    window.localStorage.removeItem('youtube_token')
    window.localStorage.removeItem('youtube_token_timestamp')
    return null
  }
  
  return token
}

export const logout = () => {
  window.localStorage.removeItem('youtube_token')
  window.localStorage.removeItem('youtube_token_timestamp')
}