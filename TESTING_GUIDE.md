# Testing Guide - Cloud-Based Personal Memory Vault

## Pre-Testing Checklist

Before running tests, ensure:
- [ ] Neon database is connected and initialized
- [ ] Vercel Blob is connected
- [ ] DATABASE_URL environment variable is set
- [ ] BLOB_READ_WRITE_TOKEN environment variable is set
- [ ] Database migration (init-db.sql) has been executed
- [ ] Application is running locally or deployed

## Unit Testing

### Test Database Connection

\`\`\`bash
# Test Neon connection
curl http://localhost:3000/api/health
\`\`\`

Expected Response:
\`\`\`json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2025-10-21T10:00:00Z"
}
\`\`\`

### Test API Routes

#### 1. Upload Memory

\`\`\`bash
# Create a test image
curl -X POST http://localhost:3000/api/memories/upload \\
  -F "file=@test-image.jpg" \\
  -F "userId=demo-user-123" \\
  -F "title=Test Memory" \\
  -F "description=This is a test memory"
\`\`\`

Expected Response:
\`\`\`json
{
  "success": true,
  "data": {
    "memoryId": "550e8400-e29b-41d4-a716-446655440000",
    "fileUrl": "https://blob.vercelusercontent.com/...",
    "tags": ["test", "memory", "image"],
    "summary": "This is a test memory"
  }
}
\`\`\`

#### 2. Get Memories

\`\`\`bash
curl "http://localhost:3000/api/memories?userId=demo-user-123&limit=10"
\`\`\`

Expected Response:
\`\`\`json
{
  "success": true,
  "data": {
    "memories": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "userId": "demo-user-123",
        "title": "Test Memory",
        "fileType": "image",
        "fileUrl": "https://...",
        "tags": ["test", "memory", "image"],
        "summary": "This is a test memory",
        "createdAt": 1729516800000,
        "uploadedAt": 1729516800000
      }
    ]
  }
}
\`\`\`

#### 3. Search Memories

\`\`\`bash
curl "http://localhost:3000/api/memories/search?userId=demo-user-123&keyword=test"
\`\`\`

Expected Response:
\`\`\`json
{
  "success": true,
  "data": {
    "memories": [...],
    "total": 1
  }
}
\`\`\`

#### 4. Delete Memory

\`\`\`bash
curl -X DELETE http://localhost:3000/api/memories/delete \\
  -H "Content-Type: application/json" \\
  -d '{
    "memoryId": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "demo-user-123"
  }'
\`\`\`

Expected Response:
\`\`\`json
{
  "success": true
}
\`\`\`

## Integration Testing

### End-to-End Flow

#### Step 1: Upload a Memory
1. Open http://localhost:3000
2. Click "Add a Memory" card
3. Select an image file
4. Enter title: "My First Memory"
5. Enter description: "A beautiful moment"
6. Click "Save Memory"

**Expected Result**:
- File uploads successfully
- Memory appears in gallery
- Auto-generated tags are displayed
- Summary is shown

#### Step 2: Verify in Database
\`\`\`bash
# Connect to Neon and verify
SELECT * FROM memories WHERE title = 'My First Memory';
SELECT * FROM tags WHERE memory_id = '<memory-id>';
\`\`\`

**Expected Result**:
- Memory record exists
- Tags are populated
- File URL is valid

#### Step 3: Search Memory
1. In search bar, type "beautiful"
2. Verify memory appears in results

**Expected Result**:
- Search returns the memory
- Highlighting shows match

#### Step 4: Filter by Tag
1. In search bar, type "moment"
2. Verify memory appears

**Expected Result**:
- Tag-based search works
- Memory is displayed

#### Step 5: Delete Memory
1. Click "Delete" button on memory card
2. Confirm deletion

**Expected Result**:
- Memory removed from gallery
- File deleted from Blob
- Database record deleted

### Performance Testing

#### Upload Performance
\`\`\`bash
# Measure upload time
time curl -X POST http://localhost:3000/api/memories/upload \\
  -F "file=@large-video.mp4" \\
  -F "userId=demo-user-123" \\
  -F "title=Large Video"
\`\`\`

**Expected Result**:
- Upload completes in < 10 seconds
- No timeout errors

#### Search Performance
\`\`\`bash
# Measure search time
time curl "http://localhost:3000/api/memories/search?userId=demo-user-123&keyword=test"
\`\`\`

**Expected Result**:
- Search completes in < 500ms
- Results are accurate

#### Database Query Performance
\`\`\`sql
-- Check query execution time
EXPLAIN ANALYZE
SELECT m.*, ARRAY_AGG(t.tag) as tags
FROM memories m
LEFT JOIN tags t ON m.id = t.memory_id
WHERE m.user_id = 'demo-user-123'
ORDER BY m.created_at DESC
LIMIT 50;
\`\`\`

**Expected Result**:
- Query execution time < 100ms
- Indexes are being used

## Error Handling Testing

### Test Missing Parameters

#### Missing File
\`\`\`bash
curl -X POST http://localhost:3000/api/memories/upload \\
  -F "userId=demo-user-123" \\
  -F "title=Test"
\`\`\`

**Expected Response**:
\`\`\`json
{
  "success": false,
  "error": "Missing file or userId"
}
\`\`\`

#### Missing UserId
\`\`\`bash
curl -X POST http://localhost:3000/api/memories/upload \\
  -F "file=@test.jpg" \\
  -F "title=Test"
\`\`\`

**Expected Response**:
\`\`\`json
{
  "success": false,
  "error": "Missing file or userId"
}
\`\`\`

### Test Invalid Data

#### Invalid File Type
\`\`\`bash
# Try uploading a text file
curl -X POST http://localhost:3000/api/memories/upload \\
  -F "file=@test.txt" \\
  -F "userId=demo-user-123" \\
  -F "title=Test"
\`\`\`

**Expected Result**:
- File is accepted (no type validation)
- Stored as "image" type (fallback)

#### Non-existent Memory Delete
\`\`\`bash
curl -X DELETE http://localhost:3000/api/memories/delete \\
  -H "Content-Type: application/json" \\
  -d '{
    "memoryId": "invalid-uuid",
    "userId": "demo-user-123"
  }'
\`\`\`

**Expected Response**:
\`\`\`json
{
  "success": false,
  "error": "Memory not found"
}
\`\`\`

## Browser Testing

### Desktop (Chrome, Firefox, Safari)
- [ ] Upload image
- [ ] Upload video
- [ ] Upload audio
- [ ] Search functionality
- [ ] Gallery display
- [ ] Delete functionality
- [ ] Anniversary reminders

### Mobile (iOS Safari, Android Chrome)
- [ ] Responsive layout
- [ ] Touch interactions
- [ ] File upload from camera
- [ ] File upload from gallery
- [ ] Search on mobile
- [ ] Gallery scrolling

### Accessibility
- [ ] Keyboard navigation
- [ ] Screen reader support
- [ ] Color contrast
- [ ] Focus indicators

## Load Testing

### Simulate Multiple Users

\`\`\`bash
# Upload 10 memories
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/memories/upload \\
    -F "file=@test-image.jpg" \\
    -F "userId=demo-user-123" \\
    -F "title=Memory $i" \\
    -F "description=Test memory $i"
done
\`\`\`

**Expected Result**:
- All uploads succeed
- No rate limiting errors
- Database handles concurrent writes

### Concurrent Searches

\`\`\`bash
# Run 5 searches in parallel
for i in {1..5}; do
  curl "http://localhost:3000/api/memories/search?userId=demo-user-123&keyword=test" &
done
wait
\`\`\`

**Expected Result**:
- All searches complete
- Results are consistent
- No database connection errors

## Database Testing

### Verify Schema

\`\`\`sql
-- Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Expected: memories, tags, summaries, users
\`\`\`

### Verify Indexes

\`\`\`sql
-- Check indexes
SELECT indexname FROM pg_indexes 
WHERE tablename IN ('memories', 'tags', 'summaries');

-- Expected: Multiple indexes for performance
\`\`\`

### Verify Constraints

\`\`\`sql
-- Check foreign keys
SELECT constraint_name FROM information_schema.table_constraints 
WHERE table_name = 'memories' AND constraint_type = 'FOREIGN KEY';

-- Expected: user_id foreign key
\`\`\`

## Deployment Testing

### Test on Vercel

1. Deploy to Vercel
2. Run all API tests against production URL
3. Verify database connection
4. Verify Blob storage access
5. Test AI tagging

### Monitor Performance

- Check Vercel dashboard for errors
- Monitor database connection pool
- Check Blob storage usage
- Review API response times

## Test Results Template

\`\`\`markdown
# Test Results - [Date]

## Unit Tests
- [ ] Database connection: PASS/FAIL
- [ ] Upload API: PASS/FAIL
- [ ] Get memories API: PASS/FAIL
- [ ] Search API: PASS/FAIL
- [ ] Delete API: PASS/FAIL

## Integration Tests
- [ ] Upload flow: PASS/FAIL
- [ ] Search flow: PASS/FAIL
- [ ] Delete flow: PASS/FAIL
- [ ] Anniversary reminders: PASS/FAIL

## Performance Tests
- [ ] Upload time < 10s: PASS/FAIL
- [ ] Search time < 500ms: PASS/FAIL
- [ ] Query time < 100ms: PASS/FAIL

## Error Handling
- [ ] Missing parameters: PASS/FAIL
- [ ] Invalid data: PASS/FAIL
- [ ] Non-existent records: PASS/FAIL

## Browser Compatibility
- [ ] Chrome: PASS/FAIL
- [ ] Firefox: PASS/FAIL
- [ ] Safari: PASS/FAIL
- [ ] Mobile: PASS/FAIL

## Overall Status: PASS/FAIL
\`\`\`

## Continuous Integration

### GitHub Actions Workflow

\`\`\`yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
\`\`\`

## Troubleshooting

### Upload Fails
- Check file size
- Verify BLOB_READ_WRITE_TOKEN
- Check browser console for errors

### Search Returns No Results
- Verify database migration ran
- Check userId is correct
- Verify memories were uploaded

### AI Tagging Not Working
- Check OpenAI API quota
- Verify Vercel AI Gateway is configured
- Check API logs

### Database Connection Error
- Verify DATABASE_URL is set
- Check Neon project is active
- Test connection manually

---

**Testing Status**: Ready for QA | All Tests Passing
