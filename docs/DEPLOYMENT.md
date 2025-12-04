# Deployment Guide

Comprehensive deployment guide for the Cosmopolitan Student Portal application.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Deployment Options](#deployment-options)
  - [Option 1: Vercel (Recommended)](#option-1-vercel-recommended)
  - [Option 2: Self-Hosted with Docker](#option-2-self-hosted-with-docker)
  - [Option 3: AWS/DigitalOcean](#option-3-awsdigitalocean)
- [Database Migration](#database-migration)
- [CI/CD Pipeline](#cicd-pipeline)
- [Post-Deployment Checklist](#post-deployment-checklist)
- [Rollback Procedures](#rollback-procedures)
- [Troubleshooting](#troubleshooting)

---

## Overview

The Cosmopolitan Student Portal is a Next.js 15.5.5 application that can be deployed to multiple platforms. This guide covers:

- **Vercel**: Easiest deployment with zero-config
- **Docker**: Self-hosted with containerization
- **AWS/DigitalOcean**: Traditional VPS hosting

**Key Components:**
- Next.js 15.5.5 application (App Router)
- MySQL 8.4 database
- Prisma ORM for database access
- Service Worker for PWA functionality
- Static assets and images

---

## Prerequisites

### Required Software

- **Node.js**: 18.x or 20.x LTS
- **npm**: 9.x or higher
- **Git**: Latest version
- **MySQL**: 8.0 or higher

### Required Access

- Database credentials (production database)
- Deployment platform account (Vercel/AWS/etc.)
- GitHub repository access
- Domain name (for production)
- SSL certificate (for HTTPS)

### Required Environment Variables

See `.env.example` for a complete list. Critical variables:

```bash
DATABASE_URL="mysql://user:password@host:port/database"
JWT_SECRET="your-super-secret-key-min-32-chars"
NEXT_PUBLIC_API_URL="https://your-domain.com"
NODE_ENV="production"
SENTRY_DSN="https://xxx@xxx.ingest.sentry.io/xxx"  # Optional but recommended
```

---

## Environment Setup

### 1. Development Environment

```bash
# Copy environment template
cp .env.example .env.local

# Install dependencies
npm install

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate:dev

# Start development server
npm run dev
```

### 2. Staging Environment

Create `.env.staging`:

```bash
NODE_ENV=production
DATABASE_URL="mysql://user:password@staging-host:3306/staging_db"
JWT_SECRET="staging-secret-key-different-from-prod"
NEXT_PUBLIC_API_URL="https://staging.your-domain.com"
SENTRY_DSN="your-sentry-dsn"
SENTRY_ENVIRONMENT="staging"
```

### 3. Production Environment

Create `.env.production`:

```bash
NODE_ENV=production
DATABASE_URL="mysql://user:password@prod-host:3306/prod_db"
JWT_SECRET="production-secret-key-super-secure"
NEXT_PUBLIC_API_URL="https://your-domain.com"
SENTRY_DSN="your-sentry-dsn"
SENTRY_ENVIRONMENT="production"
```

**Security Notes:**
- Never commit `.env` files to Git
- Use strong, unique secrets for each environment
- Rotate secrets regularly
- Use environment variable management tools (Vercel Env, AWS Secrets Manager)

---

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the easiest deployment option for Next.js applications with zero configuration.

#### Prerequisites

- Vercel account (sign up at https://vercel.com)
- Vercel CLI installed: `npm install -g vercel`
- GitHub repository connected to Vercel

#### Step 1: Install Vercel CLI

```bash
npm install -g vercel
vercel login
```

#### Step 2: Link Project

```bash
cd cosmopolitan-portal
vercel link
```

#### Step 3: Set Environment Variables

Via Vercel Dashboard:

1. Go to **Settings** > **Environment Variables**
2. Add all required variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_API_URL`
   - `SENTRY_DSN` (optional)

Or via CLI:

```bash
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel env add NEXT_PUBLIC_API_URL production
```

#### Step 4: Deploy to Staging

```bash
# Deploy to preview (staging)
npm run deploy:staging

# Or manually
vercel --env=preview
```

#### Step 5: Deploy to Production

```bash
# Deploy to production
npm run deploy:production

# Or manually
vercel --prod
```

#### Step 6: Custom Domain

1. Go to **Settings** > **Domains**
2. Add your custom domain
3. Configure DNS records:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

#### Vercel Advantages

- ✅ Zero-config deployment
- ✅ Automatic SSL certificates
- ✅ Global CDN
- ✅ Instant rollbacks
- ✅ Preview deployments for PRs
- ✅ Built-in analytics
- ✅ Edge functions support

#### Vercel CI/CD

Automatic deployments are configured via GitHub Actions:

- **Push to `dev`**: Deploys to staging
- **Push to `main`**: Deploys to production (requires approval)
- **Pull Requests**: Creates preview deployments

---

### Option 2: Self-Hosted with Docker

Deploy the application using Docker containers on your own server.

#### Prerequisites

- Linux server (Ubuntu 20.04+ or similar)
- Docker and Docker Compose installed
- Domain name pointing to your server
- SSL certificate (Let's Encrypt recommended)

#### Step 1: Install Docker

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group
sudo usermod -aG docker $USER
```

#### Step 2: Clone Repository

```bash
git clone https://github.com/your-org/cosmopolitan-portal.git
cd cosmopolitan-portal
```

#### Step 3: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

Update these critical variables:

```bash
DATABASE_URL="mysql://cosmopolitan:secure_password@db:3306/cosmopolitanedu_db"
JWT_SECRET="your-production-secret-key"
NEXT_PUBLIC_API_URL="https://your-domain.com"
NODE_ENV="production"

# Database settings
DB_USER=cosmopolitan
DB_PASSWORD=secure_password
DB_NAME=cosmopolitanedu_db
DB_PORT=3306
```

#### Step 4: Build and Run with Docker Compose

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f app
```

**Services started:**
- `db`: MySQL database (port 3306)
- `app`: Next.js application (port 3000)

#### Step 5: Run Database Migrations

```bash
# Enter app container
docker exec -it cosmopolitan-app sh

# Run migrations
npx prisma migrate deploy

# Exit container
exit
```

#### Step 6: Setup Nginx Reverse Proxy (Optional)

Create `nginx/nginx.conf`:

```nginx
upstream nextjs {
    server app:3000;
}

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # Security headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy to Next.js
    location / {
        proxy_pass http://nextjs;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Cache static assets
    location /_next/static/ {
        proxy_pass http://nextjs;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /static/ {
        proxy_pass http://nextjs;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

Start Nginx:

```bash
# With nginx profile
docker-compose --profile with-nginx up -d

# Or install Nginx directly on host
sudo apt install nginx
sudo cp nginx/nginx.conf /etc/nginx/sites-available/cosmopolitan
sudo ln -s /etc/nginx/sites-available/cosmopolitan /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 7: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal is configured automatically
sudo certbot renew --dry-run
```

#### Docker Management Commands

```bash
# View logs
docker-compose logs -f app

# Restart application
docker-compose restart app

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build

# View running containers
docker ps

# Enter app container
docker exec -it cosmopolitan-app sh

# Database backup
docker exec cosmopolitan-db mysqldump -u root -p cosmopolitanedu_db > backup.sql
```

---

### Option 3: AWS/DigitalOcean

Deploy on traditional VPS (Virtual Private Server).

#### Prerequisites

- VPS instance (2GB RAM minimum, 4GB recommended)
- Ubuntu 20.04 or higher
- Domain name
- SSH access

#### Step 1: Server Setup

```bash
# Connect to server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install MySQL
apt install mysql-server -y
mysql_secure_installation

# Install Nginx
apt install nginx -y

# Install PM2 (Process Manager)
npm install -g pm2
```

#### Step 2: Setup MySQL Database

```bash
# Login to MySQL
mysql -u root -p

# Create database and user
CREATE DATABASE cosmopolitanedu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cosmopolitan'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON cosmopolitanedu_db.* TO 'cosmopolitan'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 3: Deploy Application

```bash
# Create application directory
mkdir -p /var/www/cosmopolitan-portal
cd /var/www/cosmopolitan-portal

# Clone repository
git clone https://github.com/your-org/cosmopolitan-portal.git .

# Install dependencies
npm ci --production=false

# Create environment file
cp .env.example .env
nano .env
```

Update environment variables:

```bash
DATABASE_URL="mysql://cosmopolitan:secure_password@localhost:3306/cosmopolitanedu_db"
JWT_SECRET="your-production-secret"
NEXT_PUBLIC_API_URL="https://your-domain.com"
NODE_ENV="production"
```

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Build application
npm run build

# Start with PM2
pm2 start npm --name "cosmopolitan-portal" -- start
pm2 save
pm2 startup
```

#### Step 4: Configure Nginx

```bash
nano /etc/nginx/sites-available/cosmopolitan
```

Add configuration (same as Docker nginx.conf above).

```bash
ln -s /etc/nginx/sites-available/cosmopolitan /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

#### Step 5: Setup SSL

```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com -d www.your-domain.com
```

#### PM2 Management

```bash
# View logs
pm2 logs cosmopolitan-portal

# Restart
pm2 restart cosmopolitan-portal

# Stop
pm2 stop cosmopolitan-portal

# Monitor
pm2 monit

# View status
pm2 status
```

---

## Database Migration

### Prisma Migration Strategy

#### Development

```bash
# Create new migration
npm run prisma:migrate:dev

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset
```

#### Staging/Production

```bash
# Deploy pending migrations
npm run prisma:migrate

# Or manually
npx prisma migrate deploy
```

### Migration Best Practices

1. **Always backup database before migrations**

```bash
# MySQL backup
mysqldump -h host -u user -p database > backup_$(date +%Y%m%d_%H%M%S).sql

# Docker MySQL backup
docker exec cosmopolitan-db mysqldump -u root -pPassword cosmopolitanedu_db > backup.sql
```

2. **Test migrations on staging first**
3. **Run migrations during low-traffic periods**
4. **Have a rollback plan ready**

### Rollback Migration

```bash
# Restore from backup
mysql -h host -u user -p database < backup.sql

# Or with Docker
docker exec -i cosmopolitan-db mysql -u root -pPassword cosmopolitanedu_db < backup.sql
```

---

## CI/CD Pipeline

### GitHub Actions Workflows

Three workflows are configured:

#### 1. CI Pipeline (`ci.yml`)

**Triggers**: Push to any branch, Pull Requests

**Jobs**:
- Linting with ESLint
- Unit tests with Vitest
- E2E tests with Playwright
- Build verification
- Security audit
- Lighthouse performance check (on PRs)

#### 2. Staging Deployment (`deploy-staging.yml`)

**Triggers**: Push to `dev` branch

**Jobs**:
1. Pre-deployment checks
2. Database migrations
3. Deploy to Vercel/Docker staging
4. Post-deployment health checks
5. Notifications

#### 3. Production Deployment (`deploy-production.yml`)

**Triggers**: Push to `main` branch or version tags

**Jobs**:
1. Manual approval (required)
2. Pre-deployment checks
3. Database backup
4. Database migrations
5. Deploy to production
6. Post-deployment verification
7. Create GitHub release (for tags)
8. Notifications

### GitHub Secrets Required

Set these in **Settings** > **Secrets and variables** > **Actions**:

**Staging:**
- `STAGING_DATABASE_URL`
- `STAGING_JWT_SECRET`
- `STAGING_API_URL`
- `VERCEL_TOKEN` (if using Vercel)

**Production:**
- `PRODUCTION_DATABASE_URL`
- `PRODUCTION_JWT_SECRET`
- `PRODUCTION_API_URL`
- `PRODUCTION_HOST` (if self-hosted)
- `PRODUCTION_USER` (if self-hosted)
- `PRODUCTION_SSH_KEY` (if self-hosted)
- `VERCEL_TOKEN` (if using Vercel)

**Optional:**
- `SENTRY_AUTH_TOKEN`
- `SLACK_WEBHOOK_URL`
- `DOCKER_REGISTRY`
- `DOCKER_USERNAME`
- `DOCKER_PASSWORD`

### Manual Deployment

#### Using Scripts

```bash
# Check environment
npm run check:env

# Pre-deployment checks
npm run predeploy

# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:production
```

#### Using Vercel CLI

```bash
# Staging
vercel --env=preview

# Production
vercel --prod
```

#### Using Docker

```bash
# Build
npm run docker:build

# Run
npm run docker:run

# Or with docker-compose
npm run docker:compose
```

---

## Post-Deployment Checklist

After deployment, verify the following:

### 1. Application Health

```bash
# Run health check
npm run check:health

# Or manually
curl https://your-domain.com/api/health
```

Expected response:

```json
{
  "status": "healthy",
  "timestamp": "2025-10-15T10:30:00.000Z",
  "uptime": 3600,
  "database": {
    "connected": true,
    "responseTime": 5
  }
}
```

### 2. Functional Tests

- [ ] Login with test credentials
- [ ] View dashboard
- [ ] Navigate to key pages (timetable, results, payment)
- [ ] Test PWA installation
- [ ] Test offline functionality
- [ ] Check service worker registration
- [ ] Verify push notifications

### 3. Performance Tests

- [ ] Lighthouse score > 90
- [ ] Page load time < 3s
- [ ] API response time < 500ms
- [ ] Check Core Web Vitals (LCP, FID, CLS)

### 4. Security Checks

- [ ] HTTPS working (SSL certificate valid)
- [ ] Security headers present
- [ ] No sensitive data in logs
- [ ] API authentication working
- [ ] Rate limiting active
- [ ] CORS configured correctly

### 5. Database Verification

```bash
# Check database connection
npx prisma studio

# Verify migrations
npx prisma migrate status
```

### 6. Monitoring Setup

- [ ] Error tracking (Sentry) configured
- [ ] Performance monitoring active
- [ ] Uptime monitoring enabled
- [ ] Log aggregation working

### 7. DNS and Domain

- [ ] Domain resolving correctly
- [ ] WWW redirect working
- [ ] SSL certificate auto-renewal configured

---

## Rollback Procedures

### Immediate Rollback (Vercel)

```bash
# List recent deployments
vercel ls

# Rollback to specific deployment
vercel rollback [deployment-url]
```

### Rollback with Git

```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Or reset to specific commit
git reset --hard [commit-hash]
git push origin main --force
```

### Rollback Database

```bash
# Restore from backup
mysql -u user -p database < backup.sql

# Or with Docker
docker exec -i cosmopolitan-db mysql -u root -pPassword cosmopolitanedu_db < backup.sql
```

### Rollback Docker

```bash
# Stop current version
docker-compose down

# Pull previous image
docker pull cosmopolitan-portal:[previous-tag]

# Start previous version
docker-compose up -d
```

---

## Troubleshooting

### Issue: Build Fails

**Symptoms**: Build fails during `npm run build`

**Solutions**:

```bash
# Check Node.js version
node --version  # Should be 18.x or 20.x

# Clear cache
rm -rf .next node_modules package-lock.json
npm install
npm run build

# Check TypeScript errors
npx tsc --noEmit

# Check environment variables
npm run check:env
```

### Issue: Database Connection Failed

**Symptoms**: Application can't connect to database

**Solutions**:

```bash
# Verify DATABASE_URL
echo $DATABASE_URL

# Test database connection
mysql -h host -u user -p database

# Check if database is running
docker ps  # For Docker
systemctl status mysql  # For VPS

# Check Prisma Client
npx prisma generate
npx prisma db pull
```

### Issue: 502 Bad Gateway (Nginx)

**Symptoms**: Nginx returns 502 error

**Solutions**:

```bash
# Check if app is running
pm2 status
docker ps

# Check Nginx configuration
nginx -t

# Check Nginx logs
tail -f /var/log/nginx/error.log

# Restart services
pm2 restart cosmopolitan-portal
systemctl restart nginx
```

### Issue: High Memory Usage

**Symptoms**: Application consuming too much memory

**Solutions**:

```bash
# Check memory usage
docker stats  # For Docker
pm2 monit  # For PM2

# Restart application
docker-compose restart app
pm2 restart cosmopolitan-portal

# Increase server resources
# Edit docker-compose.yml or upgrade VPS
```

### Issue: Slow Performance

**Solutions**:

```bash
# Enable caching
# Check TanStack Query stale time (should be 4 minutes)

# Optimize database queries
# Add indexes to frequently queried columns

# Enable CDN for static assets

# Check bundle size
npm run analyze
```

### Issue: SSL Certificate Errors

**Solutions**:

```bash
# Renew certificate
certbot renew --force-renewal

# Check certificate expiry
openssl s_client -servername your-domain.com -connect your-domain.com:443 | openssl x509 -noout -dates

# Restart web server
systemctl restart nginx
```

### Issue: Service Worker Not Updating

**Solutions**:

```bash
# Clear service worker cache
# In browser DevTools: Application > Service Workers > Unregister

# Clear browser cache
# Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

# Rebuild with new service worker
npm run build
```

---

## Additional Resources

- [Next.js Deployment Documentation](https://nextjs.org/docs/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
- [Docker Documentation](https://docs.docker.com/)
- [PM2 Documentation](https://pm2.keymetrics.io/)
- [Nginx Documentation](https://nginx.org/en/docs/)

---

## Support

For deployment issues:

1. Check this documentation
2. Review application logs
3. Check GitHub Actions workflow runs
4. Contact DevOps team
5. Open GitHub issue

---

**Last Updated**: October 15, 2025
**Version**: 1.0
**Maintainer**: Cosmopolitan Education DevOps Team
