# Focus Hub

A modern, feature-rich productivity app for managing focus sessions with AI assistance and file upload capabilities.

## Features

### 🎯 Focus Sessions
- Create and manage timed focus sessions
- Customizable duration (15, 25, 45, 60 minutes or custom)
- Pause, resume, and stop sessions
- Session history tracking
- **Collapsible sidebar** - Click logo to hide/show entire sidebar with smooth animation
- Session status tracking (in progress, completed, stopped)

### 🤖 AI Study Assistant
- Real-time chat with AI during sessions
- File content analysis for text files
- Context-aware responses
- Upload study materials and ask questions

### 📁 File Upload System
- Upload files during active sessions
- Secure storage in Supabase Storage
- Support for multiple file types (PDF, DOC, TXT, images, videos, etc.)
- File size limit: 50MB per file
- View all files attached to a session
- **Open/view files** - Images and PDFs open in new tab, other files download
- Delete files easily
- Files automatically organized by user and session
- Files cascade delete when session is removed
- Secure signed URLs with 1-hour expiration

### 👤 User Authentication
- Secure email/password authentication
- Username-based login
- User profiles with custom usernames
- Row-level security for all data

### 🎨 Modern UI
- Glass-morphism design
- Animated background effects
- Responsive mobile layout
- Mobile-friendly navigation
- Beautiful gradients and transitions

## Tech Stack

- **Frontend**: React.js
- **Styling**: Custom CSS with glass-morphism effects
- **Backend**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Authentication**: Supabase Auth
- **AI**: Google AI (Gemini)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Supabase account
- Google AI API key

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd FocusHub/focushub
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `focushub` directory:
```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_GOOGLE_AI_API_KEY=your_google_ai_api_key
```

4. Set up the database:
   - Follow instructions in [`DATABASE_SETUP.md`](./DATABASE_SETUP.md)
   - Run `supabase_setup.sql` in Supabase SQL Editor
   - Create the `session-files` storage bucket
   - Configure storage policies

5. Start the development server:
```bash
npm start
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Setup

The app uses three main tables:

1. **user_profiles**: Stores user information
2. **focus_sessions**: Stores focus session data
3. **session_files**: Stores file upload metadata

For detailed setup instructions, see:
- [`DATABASE_SETUP.md`](./DATABASE_SETUP.md) - Main database setup
- [`FILE_UPLOAD_SETUP.md`](./FILE_UPLOAD_SETUP.md) - File upload system setup

## Project Structure

```
focushub/
├── public/              # Static files
├── src/
│   ├── components/      # React components
│   │   ├── auth.jsx
│   │   ├── dashboard.jsx
│   │   └── ...
│   ├── context/         # React context providers
│   │   └── authcontext.jsx
│   ├── fileUploadService.js  # File upload utilities
│   ├── googleAi.js      # AI integration
│   ├── supabaseClient.jsx    # Supabase client
│   └── ...
├── DATABASE_SETUP.md    # Database setup guide
├── FILE_UPLOAD_SETUP.md # File upload setup guide
├── supabase_setup.sql   # Database schema
└── package.json
```

## Usage

### Creating a Focus Session

1. Click "Start New Session"
2. Enter a session name (e.g., "Deep Work", "Study Math")
3. Select duration or enter custom minutes
4. Click "Start Session"

### Uploading Files

1. Start a focus session
2. Click "Upload Study Materials"
3. Select a file (max 50MB)
4. File will be uploaded and appear in the files list
5. Ask AI questions about the uploaded file

### Chatting with AI

1. During an active session, use the chat interface
2. Upload files for AI to analyze
3. Ask questions about your study materials
4. Get context-aware responses

### Managing Files

- View all uploaded files in the current session
- Click the delete button to remove a file
- Files are automatically deleted when session ends

## File Upload API

The file upload system provides these main functions:

- `uploadSessionFile(file, sessionId, userId)` - Upload a file
- `getSessionFiles(sessionId)` - Get all files for a session
- `deleteSessionFile(fileId)` - Delete a specific file
- `formatFileSize(bytes)` - Format file size
- `getFileIcon(fileType)` - Get file type icon

For detailed API documentation, see [`FILE_UPLOAD_SETUP.md`](./FILE_UPLOAD_SETUP.md).

## Security

- Row-Level Security (RLS) enabled on all tables
- Users can only access their own data
- File paths include user ID for security
- Private storage bucket with proper policies
- Authenticated access required for all operations

## Database Relationships

```
auth.users
    ├── user_profiles (1:1)
    ├── focus_sessions (1:many)
    └── session_files (1:many)

focus_sessions
    └── session_files (1:many, CASCADE delete)
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `REACT_APP_SUPABASE_URL` | Your Supabase project URL | Yes |
| `REACT_APP_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |
| `REACT_APP_GOOGLE_AI_API_KEY` | Google AI API key | Yes |

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm test`
Launches the test runner in interactive watch mode

### `npm run build`
Builds the app for production to the `build` folder

## Deployment

1. Build the production version:
```bash
npm run build
```

2. Deploy the `build` folder to your hosting service (Vercel, Netlify, etc.)

3. Set environment variables in your hosting platform

4. Ensure Supabase project is properly configured with:
   - Database tables created
   - Storage bucket created
   - RLS policies enabled
   - Storage policies configured

## Troubleshooting

### Files not uploading
- Verify storage bucket `session-files` exists
- Check storage policies are configured
- Ensure user is authenticated

### Database errors
- Run `supabase_setup.sql` to create tables
- Verify RLS policies are enabled
- Check foreign key constraints

### AI not responding
- Verify `REACT_APP_GOOGLE_AI_API_KEY` is set
- Check API key is valid
- Ensure network connectivity

For more troubleshooting tips, see [`FILE_UPLOAD_SETUP.md`](./FILE_UPLOAD_SETUP.md).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues or questions:
- Check the documentation files
- Review the troubleshooting sections
- Open an issue on GitHub

## Acknowledgments

- Built with Create React App
- Powered by Supabase
- AI by Google Gemini
- UI inspired by modern glass-morphism design trends
