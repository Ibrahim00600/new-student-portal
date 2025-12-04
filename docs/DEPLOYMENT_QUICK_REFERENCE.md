# Deployment Quick Reference

Quick reference guide for common deployment tasks.

---

## 🚀 Quick Commands

### Development
```bash
npm run dev                 # Start development server
npm run prisma:studio       # Open database GUI
npm run check:env          # Validate environment variables
```

### Testing
```bash
npm run test:run           # Run unit tests
npm run test:e2e           # Run E2E tests
npm run predeploy          # Run all pre-deployment checks
```

### Deployment
```bash
npm run deploy:staging     # Deploy to staging (Vercel)
npm run deploy:production  # Deploy to production (Vercel)
npm run docker:compose     # Start with Docker
npm run check:health       # Check application health
```

---

## 📝 Environment Variables (Required)

```bash
DATABASE_URL="mysql://user:password@host:3306/database"
JWT_SECRET="your-super-secret-key-minimum-32-chars"
NEXT_PUBLIC_API_URL="https://your-domain.com"
NODE_ENV="production"
```

---

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild
docker-compose up -d --build
```

---

## ☁️ Vercel Deployment

```bash
# Install CLI
npm install -g vercel

# Login
vercel login

# Deploy to staging
vercel --env=preview

# Deploy to production
vercel --prod
```

---

## 🗄️ Database Management

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Backup database
mysqldump -h host -u user -p database > backup.sql

# Restore database
mysql -h host -u user -p database < backup.sql
```

---

## 🔍 Health Checks

```bash
# Check health endpoint
curl https://your-domain.com/api/health

# Run health check script
npm run check:health

# Check all systems
npm run predeploy
```

---

## 🛠️ Troubleshooting

### Build Fails
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Database Connection Issues
```bash
npm run check:env
npx prisma db pull
```

### Docker Issues
```bash
docker-compose logs app
docker system prune -a
```

---

## 📊 Monitoring

### Sentry (Error Tracking)
1. Sign up at https://sentry.io
2. Get DSN
3. Add to environment: `SENTRY_DSN`

### Uptime Monitoring
1. Sign up at https://uptimerobot.com
2. Add monitor: `https://your-domain.com/api/health`
3. Set interval: 5 minutes

---

## 🔐 Security Checklist

- [ ] Strong JWT_SECRET (32+ characters)
- [ ] DATABASE_URL not exposed
- [ ] HTTPS enabled
- [ ] Environment variables in GitHub Secrets
- [ ] Manual approval for production deployments

---

## 📦 Deployment Checklist

- [ ] Run `npm run predeploy`
- [ ] All tests passing
- [ ] Database backup created
- [ ] Environment variables configured
- [ ] Health check endpoint working
- [ ] Monitoring setup complete

---

## 🚨 Emergency Rollback

### Vercel
```bash
vercel ls                    # List deployments
vercel rollback [url]        # Rollback to specific deployment
```

### Docker
```bash
docker-compose down
docker pull cosmopolitan-portal:[previous-tag]
docker-compose up -d
```

### Database
```bash
mysql -u user -p database < backup_YYYYMMDD_HHMMSS.sql
```

---

## 📞 Quick Links

- **Documentation**: [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)
- **Monitoring**: [docs/MONITORING.md](./docs/MONITORING.md)
- **Changelog**: [CHANGELOG.md](./CHANGELOG.md)
- **Health Endpoint**: `/api/health`

---

## ⏱️ Estimated Times

- **Initial Setup**: 1-2 hours
- **First Deployment**: 30-45 minutes
- **Subsequent Deployments**: 5-10 minutes
- **Rollback**: 2-5 minutes

---

**Last Updated**: October 15, 2025
