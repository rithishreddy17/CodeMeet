# Backend Deployment Checklist

## ✅ Pre-Deployment Checklist

Before deploying the backend to production, complete these steps:

### 1. Environment Variables
- [ ] Generate secure `JWT_SECRET` (64 characters)
  ```bash
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```
- [ ] Generate secure `ADMIN_KEY` (32+ characters)
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- [ ] Set production `MONGO_URI` (MongoDB Atlas connection string)
- [ ] Update `CORS_ORIGIN` to production frontend URL
- [ ] Keep `PORT=5000` or use platform's provided PORT
- [ ] Verify `JUDGE0_PUBLIC` endpoint

### 2. Database Setup
- [ ] Create MongoDB Atlas cluster (free tier available)
- [ ] Create database user with strong password
- [ ] Whitelist IP addresses (0.0.0.0/0 for cloud platforms)
- [ ] Test connection string locally first
- [ ] Enable authentication on MongoDB

### 3. Code Verification
- [ ] Run `npm install` to verify all dependencies install correctly
- [ ] Test `npm start` locally (production mode)
- [ ] Verify no `.env` file is committed to Git
- [ ] Check `.gitignore` includes `.env`
- [ ] Remove any `console.log` statements with sensitive data

### 4. Security
- [ ] JWT_SECRET is cryptographically random (not a weak password)
- [ ] ADMIN_KEY is strong and unique (not "1234" or "admin")
- [ ] MongoDB connection string uses strong password
- [ ] CORS_ORIGIN is set to exact production frontend URL (not "*")
- [ ] No hardcoded secrets in code

### 5. Performance
- [ ] Consider Judge0 rate limits (free tier: 50 requests/day)
- [ ] For production: Self-host Judge0 or use paid tier
- [ ] Consider adding MongoDB indexes for frequently queried fields
- [ ] Enable compression middleware if needed

---

## 🚀 Platform-Specific Deployment

### Option 1: Render.com (Recommended)

1. **Create Account**: Sign up at [render.com](https://render.com)

2. **Create New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository

3. **Configure Service**:
   ```
   Name: codemeet-backend
   Region: Choose closest to your users
   Branch: main (or your production branch)
   Root Directory: Backend
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   ```

4. **Add Environment Variables**:
   ```
   MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/codemeet?retryWrites=true&w=majority
   JWT_SECRET=<your-generated-64-char-secret>
   ADMIN_KEY=<your-generated-admin-key>
   CORS_ORIGIN=https://your-frontend.vercel.app
   PORT=5000
   JUDGE0_PUBLIC=https://ce.judge0.com
   ```

5. **Instance Type**:
   - Free tier: Limited to 512MB RAM
   - Starter ($7/month): 512MB RAM, better for production

6. **Deploy**:
   - Click "Create Web Service"
   - Render will automatically deploy
   - Your backend URL: `https://codemeet-backend.onrender.com`

7. **Custom Domain** (Optional):
   - Go to Settings → Custom Domain
   - Add your domain (e.g., `api.codemeet.com`)
   - Update DNS CNAME record

8. **Notes**:
   - Free tier: App spins down after 15 min inactivity (cold starts)
   - Auto-deploys on Git push to main branch
   - Built-in HTTPS (SSL) certificate
   - View logs in Dashboard → Logs

---

### Option 2: Railway.app

1. **Create Account**: Sign up at [railway.app](https://railway.app)

2. **New Project**:
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

3. **Configure**:
   - Railway auto-detects Node.js
   - Set Root Directory: `Backend`
   - Start Command: `npm start`

4. **Environment Variables**:
   - Click "Variables" tab
   - Add same environment variables as Render

5. **Deploy**:
   - Click "Deploy"
   - Your URL: `https://codemeet-backend-production.up.railway.app`

6. **Pricing**:
   - $5 free credits/month
   - Pay-as-you-go after free credits

---

### Option 3: Heroku

1. **Install Heroku CLI**:
   ```bash
   npm install -g heroku
   ```

2. **Login**:
   ```bash
   heroku login
   ```

3. **Create App**:
   ```bash
   cd Backend
   heroku create codemeet-backend
   ```

4. **Add Procfile** (if not exists):
   ```
   web: npm start
   ```

5. **Set Environment Variables**:
   ```bash
   heroku config:set MONGO_URI="mongodb+srv://..."
   heroku config:set JWT_SECRET="your-secret"
   heroku config:set ADMIN_KEY="your-admin-key"
   heroku config:set CORS_ORIGIN="https://your-frontend.vercel.app"
   heroku config:set JUDGE0_PUBLIC="https://ce.judge0.com"
   ```

6. **Deploy**:
   ```bash
   git subtree push --prefix Backend heroku main
   ```
   Or set up auto-deploy from GitHub in Heroku Dashboard

7. **Pricing**:
   - Free tier deprecated (Nov 2022)
   - Eco: $5/month
   - Basic: $7/month

---

### Option 4: DigitalOcean App Platform

1. **Create App**: Visit [DigitalOcean App Platform](https://cloud.digitalocean.com/apps)

2. **Connect Repository**:
   - Select GitHub repository
   - Choose branch

3. **Configure Component**:
   ```
   Type: Web Service
   Name: codemeet-backend
   Source Directory: Backend
   Build Command: npm install
   Run Command: npm start
   HTTP Port: 5000
   ```

4. **Environment Variables**:
   - Add all required environment variables

5. **Plan**:
   - Basic: $5/month
   - Professional: $12/month

---

## 🗄️ MongoDB Atlas Setup

1. **Create Cluster**:
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create free M0 cluster (512MB storage)
   - Choose region closest to your backend server

2. **Database Access**:
   - Database Access → Add New Database User
   - Username: `codemeet` (or your choice)
   - Password: Generate secure password
   - Database User Privileges: Read and write to any database

3. **Network Access**:
   - Network Access → Add IP Address
   - For cloud platforms: Add `0.0.0.0/0` (allows from anywhere)
   - For security: Whitelist specific IPs if known

4. **Get Connection String**:
   - Clusters → Connect → Connect your application
   - Copy connection string:
     ```
     mongodb+srv://username:<password>@cluster.mongodb.net/codemeet?retryWrites=true&w=majority
     ```
   - Replace `<password>` with actual password
   - Replace `codemeet` with your database name if different

5. **Test Connection**:
   - Update `.env` with Atlas connection string
   - Run `npm start` locally
   - Should see "MongoDB connected" message

---

## 🔒 Security Best Practices

### Production Environment Variables
```env
# Use strong, random secrets
JWT_SECRET=<64-char-random-hex-string>
ADMIN_KEY=<32-char-random-hex-string>

# MongoDB Atlas connection
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/codemeet?retryWrites=true&w=majority

# Exact frontend URL (no trailing slash)
CORS_ORIGIN=https://your-frontend.vercel.app

# Default port
PORT=5000

# Judge0 endpoint
JUDGE0_PUBLIC=https://ce.judge0.com
```

### Security Checklist
- [ ] Never commit `.env` to Git
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS (provided by most platforms)
- [ ] Restrict CORS to specific frontend domain
- [ ] Use strong MongoDB password (20+ chars, mixed case, numbers, symbols)
- [ ] Enable MongoDB authentication
- [ ] Keep dependencies updated (`npm audit fix`)
- [ ] Monitor for security vulnerabilities

---

## 🔍 Post-Deployment Verification

After deployment, test these endpoints:

1. **Health Check**:
   ```bash
   curl https://your-backend.com/
   # Should return API response or 404 (not server error)
   ```

2. **Test Registration**:
   ```bash
   curl -X POST https://your-backend.com/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","username":"test123","email":"test@example.com","password":"Test123!"}'
   ```

3. **Test Login**:
   ```bash
   curl -X POST https://your-backend.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"Test123!"}'
   ```

4. **WebSocket Connection**:
   - Open browser DevTools → Network → WS
   - Visit your frontend
   - Should see WebSocket connections to backend

5. **ShareDB Connection**:
   - Create a room
   - Check console for `[ShareDB]` connection messages
   - Verify collaborative editing works

---

## 📊 Monitoring and Logs

### Render.com
- Dashboard → Your Service → Logs
- Real-time logs
- Filter by level (info, error, etc.)

### Railway.app
- Project → Deployments → View Logs
- Metrics available in Observability tab

### Heroku
```bash
heroku logs --tail -a codemeet-backend
```

### Common Log Messages
```
✅  Server running on port 5000
MongoDB connected
[+] socket-id-here (new connection)
[WebRTC] username joining roomId
```

---

## 🚨 Troubleshooting

### App won't start
- Check logs for error messages
- Verify all environment variables are set
- Test MongoDB connection string locally
- Ensure `npm start` works locally first

### CORS errors
- Verify `CORS_ORIGIN` exactly matches frontend URL
- No trailing slash in CORS_ORIGIN
- Check for http vs https mismatch

### WebSocket connection fails
- Ensure platform supports WebSocket (all listed platforms do)
- Check firewall/proxy settings
- Verify correct WebSocket URL in frontend

### Database connection fails
- Check MongoDB Atlas IP whitelist
- Verify connection string format
- Test connection string locally
- Check MongoDB user permissions

### Judge0 errors
- Free tier has rate limits (50/day)
- Consider self-hosting for production
- Check Judge0 service status

---

## 📈 Scaling Considerations

### When to upgrade:
- More than 100 concurrent users
- Frequent cold starts (free tier)
- Running out of memory (512MB limit)
- Need guaranteed uptime

### Upgrade options:
- Render: Starter plan ($7/month)
- Railway: Add more resources (pay-as-you-go)
- DigitalOcean: Professional plan ($12/month)
- Consider dedicated VPS for larger scale

### Performance optimization:
- Add MongoDB indexes on frequently queried fields
- Enable compression middleware
- Consider Redis for caching (not required for initial deployment)
- Self-host Judge0 for better performance

---

## 📝 Final Notes

1. **Backend URL**: Note your deployed backend URL
2. **Update Frontend**: Update frontend `.env` with new backend URL
3. **Test Thoroughly**: Test all features after deployment
4. **Monitor Logs**: Check logs regularly for errors
5. **Keep Updated**: Update dependencies regularly for security patches

**Backend is production-ready after completing the pre-deployment checklist!** ✅
