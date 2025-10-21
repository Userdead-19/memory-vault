# Cloud Architecture Documentation

## System Design

### 1. Frontend Layer (Next.js)
- **Framework**: Next.js 15+ with App Router
- **UI Components**: shadcn/ui
- **State Management**: SWR (client-side caching)
- **User Context**: localStorage-based demo user ID

### 2. API Layer (Next.js Routes)
- **Upload Handler** (`/api/memories/upload`)
  - Receives multipart form data
  - Uploads file to Vercel Blob
  - Stores metadata in Neon
  - Triggers AI tagging
  - Returns memory ID and tags

- **Search Handler** (`/api/memories/search`)
  - Full-text search on titles/summaries
  - Tag-based filtering
  - Date range filtering
  - Pagination support

- **Fetch Handler** (`/api/memories`)
  - Retrieves user's memories
  - Joins with tags and summaries
  - Ordered by creation date

- **Delete Handler** (`/api/memories/delete`)
  - Removes from Blob storage
  - Deletes from database (cascades)

### 3. Storage Layer

#### Vercel Blob
- **Purpose**: Media file storage
- **Access**: Private (requires token)
- **Naming**: `{userId}/{timestamp}-{filename}`
- **Supported**: Images, videos, audio
- **Limits**: Check Vercel Blob documentation

#### Neon PostgreSQL
- **Purpose**: Metadata and search index
- **Tables**:
  - `memories` - Core memory records
  - `tags` - Auto-generated tags
  - `summaries` - AI summaries
  - `users` - User profiles

### 4. AI Layer (Vercel AI Gateway)
- **Provider**: OpenAI (default)
- **Models**: gpt-4o-mini
- **Tasks**:
  - Tag generation (5 tags per memory)
  - Summary generation (1-2 sentences)
  - Description generation (optional)

### 5. Database Schema

\`\`\`sql
-- Memories table
CREATE TABLE memories (
  id UUID PRIMARY KEY,
  user_id VARCHAR(255),
  file_url VARCHAR(500),
  file_name VARCHAR(255),
  file_type VARCHAR(50), -- 'image', 'video', 'audio'
  file_size BIGINT,
  title VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP,
  uploaded_at TIMESTAMP,
  duration_seconds INT
);

-- Tags table (auto-generated)
CREATE TABLE tags (
  id UUID PRIMARY KEY,
  memory_id UUID,
  tag VARCHAR(100),
  confidence FLOAT -- AI confidence score
);

-- Summaries table
CREATE TABLE summaries (
  id UUID PRIMARY KEY,
  memory_id UUID,
  summary_text TEXT,
  summary_type VARCHAR(50) -- 'transcript', 'description', 'auto-generated'
);
\`\`\`

## Data Flow

### Upload Flow
\`\`\`
1. User selects file + metadata
   ↓
2. Frontend sends FormData to /api/memories/upload
   ↓
3. API receives file
   ↓
4. Upload to Vercel Blob
   ↓
5. Store metadata in Neon
   ↓
6. Call AI to generate tags
   ↓
7. Store tags in database
   ↓
8. Return memory ID + tags to frontend
   ↓
9. Frontend updates gallery
\`\`\`

### Search Flow
\`\`\`
1. User enters search query
   ↓
2. Frontend calls /api/memories/search?keyword=...
   ↓
3. API queries Neon with full-text search
   ↓
4. Joins memories with tags and summaries
   ↓
5. Returns filtered results
   ↓
6. Frontend displays in gallery
\`\`\`

## Scalability Considerations

### Current Architecture
- **Users**: Single demo user (localStorage)
- **Storage**: Unlimited (Vercel Blob)
- **Database**: Neon free tier (~3GB)
- **API Calls**: Vercel serverless (auto-scaling)

### Production Scaling
1. **Authentication**: Add Supabase Auth or NextAuth.js
2. **Database**: Upgrade Neon plan for more connections
3. **Caching**: Add Redis (Upstash) for frequently accessed data
4. **CDN**: Vercel Edge Network (automatic)
5. **Search**: Add Elasticsearch for advanced search
6. **AI**: Batch processing for bulk tagging

## Security

### Current Implementation
- Private Blob storage (token-based access)
- User ID isolation in database queries
- No authentication (demo mode)

### Production Recommendations
1. **Authentication**: Implement user login
2. **Authorization**: Row-level security (RLS) in Neon
3. **Encryption**: Encrypt sensitive data at rest
4. **API Keys**: Rotate regularly
5. **Rate Limiting**: Add rate limiting to API routes
6. **Input Validation**: Validate all user inputs

## Cost Estimation (Monthly)

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Vercel Blob | 100GB | $0.50/GB |
| Neon | 3GB | $0.16/GB |
| Vercel Functions | 1M invocations | $0.50/M |
| OpenAI API | Pay-as-you-go | ~$0.01/tag |

**Estimated Cost**: $0-50/month for small users

## Monitoring & Logging

### Vercel Dashboard
- Function execution logs
- Error tracking
- Performance metrics

### Neon Dashboard
- Query performance
- Connection pool status
- Storage usage

### Application Logging
- Console.log with `[v0]` prefix
- Error tracking in API routes
- User action logging

## Future Enhancements

1. **Real-time Collaboration**
   - Share memories with other users
   - Collaborative tagging
   - Comments and reactions

2. **Advanced AI**
   - Face recognition
   - Scene understanding
   - Automatic album creation

3. **Mobile App**
   - React Native or Flutter
   - Offline support
   - Push notifications

4. **Analytics**
   - Memory statistics
   - Usage patterns
   - Trending tags

5. **Export/Backup**
   - Download all memories
   - Backup to cloud storage
   - Archive old memories

---

**Architecture Version**: 1.0 | **Last Updated**: 2025-10-21
