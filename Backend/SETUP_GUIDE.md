# CodeMeet - Admin & Practice System Setup Guide

## Overview

This guide explains the new admin authentication and practice problem system added to CodeMeet. The system allows:

- **Admin users** to create, update, and delete practice problems (like LeetCode)
- **Regular users** to solve practice problems and track their progress
- Clear separation between admin-created practice problems and user-created room problems

## Backend Setup

### 1. Environment Variables

Add these to your `.env` file:

```env
ADMIN_KEY=your_secure_admin_key_here
RAPIDAPI_KEY=your_rapidapi_key_for_judge0 (optional)
```

**Important**: Keep ADMIN_KEY secure! This is the key admins use to log in.

### 2. Database Models Updated

**User Model** - Added `role` field:
- `role`: String, enum ['user', 'admin'], default 'user'

**Problem Model** - Added test case support:
- `testCases`: Array of { input: String, output: String }
- `isAdminProblem`: Boolean, default false

**New Model - PracticeProblemSubmission**:
- Tracks user submissions for practice problems
- Records pass/fail status, test case results
- One submission per user-problem pair

### 3. New API Endpoints

#### Authentication
- `POST /api/auth/admin-login` - Admin login with admin key
  - Body: `{ adminKey: string }`
  - Returns: JWT with role='admin'

#### Practice Problems
- `GET /api/problems/practice/all` - Get all practice problems (excludes test cases)
- `POST /api/problems` - Create problem (enhanced to support admin problems)
  - Body includes: `testCases`, `isAdmin` flag

#### Code Execution
- `POST /api/code/practice/execute` - Run code against single test case
  - Body: `{ code, language, problemId, testCaseIndex }`
  - Returns: pass/fail, output, expected output

- `POST /api/code/practice/submit` - Submit code against all test cases
  - Body: `{ code, language, problemId }`
  - Returns: status (AC/WA/RE), passed count, failed test case details

#### Statistics
- `GET /api/stats/user` - Get current user's stats
  - Returns: `{ problemsSolved, problemsCreated, rank }`

- `GET /api/stats/admin/dashboard` - Admin dashboard stats (admin only)
  - Returns: Total users, problems, submissions, user rankings

- `GET /api/stats/leaderboard` - Top users by problems solved

## Frontend Structure

### New Pages

1. **Practice.jsx** (`/practice`)
   - Browse all admin-created practice problems
   - Search and filter by difficulty (Easy/Medium/Hard)
   - Click to solve

2. **ProblemSolver.jsx** (`/practice/:problemId`)
   - Split view: problem description (left) + code editor (right)
   - Multi-language support: JavaScript, Python, Java, C++, C#, Go, Rust
   - **Run** button: Execute against first test case
   - **Submit** button: Execute against all test cases
   - Auto-save code to localStorage
   - Shows pass/fail for each submission with detailed feedback

3. **AdminDashboard.jsx** (`/admin-dashboard`)
   - Admin-only page
   - Stats cards: total users, problems, submissions, success rate
   - User rankings table sorted by problems solved
   - Create Problem button

4. **AdminLogin.jsx** (`/admin-login`)
   - Admin authentication page
   - Single password field for admin key
   - Links to regular user login/register

### Updated Pages

**Dashboard.jsx**
- Now fetches dynamic stats from `/api/stats/user`
- Shows "Questions Solved" instead of avg time
- Added "Practice" button to main action cards

**App.jsx**
- Added routes: `/practice`, `/practice/:problemId`, `/admin-dashboard`, `/admin-login`

**AuthHeader.jsx**
- Added "Practice" link to navigation

**MainHeader.jsx**
- Added small "Admin" link to login page

## How to Use

### For Admins

1. **Login as Admin**
   - Go to `/admin-login`
   - Enter the ADMIN_KEY from your `.env` file
   - Redirects to `/admin-dashboard`

2. **Create Practice Problems**
   - Click "Create Problem" button
   - Fill in problem details
   - Enable "Admin Problem" checkbox
   - Add test cases (hidden from users)
   - Add examples (shown to users)
   - Submit

3. **View Statistics**
   - Admin dashboard shows all users
   - See how many problems each user solved
   - Users ranked by problems solved

### For Regular Users

1. **Browse Practice Problems**
   - Click "Practice" from dashboard
   - Search or filter by difficulty
   - Click any problem to solve

2. **Solve a Problem**
   - Choose programming language
   - Write code in the editor
   - Click "Run" to test with first example
   - Click "Submit" to run all test cases
   - See results (pass/fail, which test cases passed)
   - Code auto-saves to localStorage

3. **Track Progress**
   - Dashboard shows "Questions Solved" count
   - View your rank on the leaderboard

## Problem Structure

When creating an admin problem, use this format:

```javascript
{
  title: "Two Sum",
  description: "Given an array of integers...",
  difficulty: "Easy", // "Easy", "Medium", or "Hard"
  
  // Examples shown to users
  examples: [{
    input: "[2,7,11,15], target = 9",
    output: "[0,1]",
    explanation: "nums[0] + nums[1] = 2 + 7 = 9"
  }],
  
  // Test cases (hidden from users)
  testCases: [
    { input: "2 7 11 15\n9", output: "0 1" },
    { input: "3 2 4\n6", output: "1 2" },
    // ... more test cases
  ],
  
  constraints: "- 2 <= nums.length <= 10^4...",
  tags: ["Array", "Hash Table"],
  isAdminProblem: true
}
```

## Test Case Format

Test cases use stdin/stdout:
- **Input**: Plain text input (use `\n` for multiple lines)
- **Output**: Expected output (exact match, trimmed)

Example:
```javascript
{
  input: "5\n1 2 3 4 5",  // First line: array size, Second line: array
  output: "15"             // Expected sum
}
```

## Features Preserved

✅ All existing room features intact:
- Create/Join rooms
- WebRTC video/audio
- Collaborative code editor
- Real-time chat
- User-created problems (for rooms only)

## Important Notes

1. **Problem Separation**:
   - Admin problems (`isAdminProblem: true`) appear only in Practice page
   - User problems (`isAdminProblem: false`) used only in rooms
   - Clear separation in database

2. **Code Storage**:
   - Practice code saved to localStorage: `problem_${problemId}_code`
   - Cleared on successful submission
   - Not synced across devices

3. **Language Support**:
   - Uses Judge0 API (public or RapidAPI)
   - Supported: JavaScript, Python, Java, C++, C, C#, Go, Rust

4. **Security**:
   - Admin key must be kept secret
   - JWT tokens include role claim
   - Admin-only endpoints check role
   - Admin can only be created on first admin login

## Troubleshooting

**Admin login not working**:
- Check ADMIN_KEY is set in `.env`
- Restart backend server after adding ADMIN_KEY

**Code execution failing**:
- Public Judge0 may be rate-limited
- Consider getting RapidAPI key for higher limits
- Check network connection

**Practice problems not showing**:
- Ensure problem has `isAdminProblem: true`
- Check problem was created by admin user
- Verify backend API is running

**Test cases not matching**:
- Outputs are compared after trimming whitespace
- Ensure exact match (case-sensitive)
- Check for extra newlines or spaces

## Next Steps

1. Set ADMIN_KEY in `.env`
2. Restart backend
3. Login as admin at `/admin-login`
4. Create your first practice problem
5. Test solving it as a regular user

For questions or issues, check the console logs (both frontend and backend) for detailed error messages.
