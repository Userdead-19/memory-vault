# Cloud-Based Personal Memory Vault - Setup Guide

## Project Overview

This is a fully integrated **Cloud-Based Personal Memory Vault** built with:
- **Frontend**: Next.js (App Router) with React
- **Storage**: Vercel Blob (media files)
- **Database**: Neon PostgreSQL (metadata, tags, summaries)
- **AI Processing**: Vercel AI Gateway + OpenAI (auto-tagging, summarization)
- **Serverless**: Next.js API Routes

## Architecture

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
│  - Upload Component (MemoryUpload)                          │
│  - Gallery View (MemoryGallery)                             │
│  - Search & Filter (SearchBar)                              │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
   ┌─────────┐  ┌─────────┐  ┌──────────┐
   │ Blob    │  │ Neon    │  │ AI SDK   │
   │ Storage │  │ Database│  │ (OpenAI) │
   └─────────┘  └─────────┘  └──────────┘
\`\`\`

## Step 1: Connect Integrations

### Neon Database
1. Go to **Connect** section in v0 sidebar
2. Click **Neon** and authorize
3. Create a new Neon project or select existing
4. Copy the `DATABASE_URL` environment variable

### Vercel Blob
1. Go to **Connect** section in v0 sidebar
2. Click **Blob** and authorize
3. The `BLOB_READ_WRITE_TOKEN` will be automatically set

### Vercel AI Gateway
- Already configured! No setup needed. Uses OpenAI by default.

## Step 2: Initialize Database

Run the SQL migration to create tables:

\`\`\`bash
# Option A: Run via v0 Scripts
# The migration script is in: scripts/init-db.sql
# You can execute it directly in Neon dashboard or via v0

# Option B: Manual execution
# Copy the SQL from scripts/init-db.sql and run in Neon dashboard
\`\`\`

**Tables Created:**
- `users` - User profiles
- `memories` - Media metadata (file URL, title, description, timestamps)
- `tags` - Auto-generated tags with confidence scores
- `summaries` - AI-generated summaries and transcripts

## Step 3: Test the Application

### Upload a Memory
1. Click **Add a Memory** card
2. Select an image, video, or audio file
3. Add title and optional description
4. Click **Save Memory**

**What happens:**
- File uploads to Vercel Blob
- Metadata stored in Neon
- AI generates tags automatically
- Summary created from description

### Search Memories
1. Use the **Search & Filter** card
2. Search by keywords, tags, or dates
3. Results filtered in real-time

### View Gallery
- All memories displayed with thumbnails
- Tags shown as badges
- AI-generated summaries visible
- Delete option available

## API Endpoints

### Upload Memory
\`\`\`
POST /api/memories/upload
Content-Type: multipart/form-data

Fields:
- file: File (image, video, or audio)
- userId: string
- title: string
- description: string (optional)

Response:
{
  "success": true,
  "data": {
    "memoryId": "uuid",
    "fileUrl": "blob-url",
    "tags": ["tag1", "tag2"],
    "summary": "AI-generated summary"
  }
}
\`\`\`

### Get Memories
\`\`\`
GET /api/memories?userId={userId}&limit=50&offset=0

Response:
{
  "success": true,
  "data": {
    "memories": [
      {
        "id": "uuid",
        "title": "Summer Vacation",
        "fileType": "image",
        "fileUrl": "blob-url",
        "tags": ["vacation", "beach"],
        "summary": "...",
        "createdAt": 1234567890
      }
    ]
  }
}
\`\`\`

### Search Memories
\`\`\`
GET /api/memories/search?userId={userId}&keyword=vacation&tag=beach&limit=20

Response:
{
  "success": true,
  "data": {
    "memories": [...],
    "total": 42
  }
}
\`\`\`

### Delete Memory
\`\`\`
DELETE /api/memories/delete
Content-Type: application/json

Body:
{
  "memoryId": "uuid",
  "userId": "string"
}

Response:
{
  "success": true
}
\`\`\`

## Features Implemented

✅ **Media Storage**
- Upload photos, videos, audio files
- Secure storage in Vercel Blob
- File type detection (image/video/audio)

✅ **AI-Based Categorization**
- Auto-generate tags using OpenAI
- Confidence scores for each tag
- Customizable tags

✅ **Search & Retrieval**
- Full-text search on titles and summaries
- Filter by tags
- Filter by date range
- Pagination support

✅ **Automatic Summaries**
- AI-generated summaries from descriptions
- Support for future transcription (audio/video)

✅ **Web Access**
- Responsive design (mobile, tablet, desktop)
- Real-time search and filtering
- Gallery view with thumbnails

✅ **Anniversary Reminders**
- Shows memories with today's date from past years
- Displayed on home page

## Optional Enhancements

### Add Azure Cognitive Services
Replace the AI helper with Azure services:
- **Computer Vision API** for image tagging
- **Speech-to-Text API** for audio transcription
- **Text Analytics** for advanced summarization

### Add Authentication
Integrate Supabase Auth or NextAuth.js:
- User login/signup
- Secure user isolation
- Session management

### Add Notifications
- Email reminders for anniversaries
- Upload confirmations
- Sharing notifications

### Add Mobile App
- React Native or Flutter
- Same backend APIs
- Offline support with sync

## Deployment

### Deploy to Vercel
\`\`\`bash
# Push to GitHub
git push origin main

# Vercel auto-deploys on push
# Or manually deploy via Vercel dashboard
\`\`\`

### Environment Variables (Vercel)
\`\`\`
DATABASE_URL=postgresql://...
BLOB_READ_WRITE_TOKEN=...
\`\`\`

## Troubleshooting

### Database Connection Error
- Check `DATABASE_URL` is set in environment variables
- Verify Neon project is active
- Test connection: `npm run test:db`

### Upload Fails
- Check file size (Blob has limits)
- Verify `BLOB_READ_WRITE_TOKEN` is set
- Check browser console for errors

### AI Tagging Not Working
- Verify Vercel AI Gateway is configured
- Check OpenAI API quota
- Review API logs in Vercel dashboard

### Search Returns No Results
- Ensure database migration was run
- Check userId is correct
- Verify memories were uploaded successfully

## Project Structure

\`\`\`
memory-vault/
├── app/
│   ├── api/
│   │   └── memories/
│   │       ├── upload/route.ts
│   │       ├── search/route.ts
│   │       ├── delete/route.ts
│   │       └── route.ts
│   ├── page.tsx (main UI)
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── memory-upload.tsx
│   ├── memory-gallery.tsx
│   └── search-bar.tsx
├── hooks/
│   └── use-memories.tsx
├── lib/
│   ├── db.ts (Neon client)
│   ├── blob.ts (Blob client)
│   ├── ai-helper.ts (AI tagging)
│   ├── types.ts (TypeScript types)
│   └── user-context.tsx (User state)
└── scripts/
    └── init-db.sql (Database schema)
\`\`\`

## Next Steps

1. **Connect Integrations** - Neon, Blob, AI Gateway
2. **Run Database Migration** - Execute init-db.sql
3. **Test Upload** - Upload a test memory
4. **Test Search** - Search and filter memories
5. **Deploy** - Push to GitHub and deploy to Vercel

## Support

For issues or questions:
- Check the troubleshooting section above
- Review API endpoint documentation
- Check Vercel dashboard logs
- Open an issue on GitHub

---

**Built with v0 by Vercel** | Cloud-Ready Architecture | Production-Ready Code
