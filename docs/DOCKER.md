# 🐳 Docker Setup Guide

## Overview

This project includes comprehensive Docker configuration for development, testing, and production environments.

## Docker Files

- `Dockerfile` - Production build (multi-stage)
- `Dockerfile.dev` - Development build
- `docker-compose.yml` - Development environment
- `docker-compose.prod.yml` - Production environment
- `docker-compose.test.yml` - Testing environment
- `nginx.conf` - Nginx reverse proxy configuration

## Quick Start

### Development Environment

```bash
# Start all services (app + database + redis)
npm run docker:up:dev

# View logs
npm run docker:logs

# Access application
curl http://localhost:3000

# Stop services
npm run docker:down:dev
```

### Production Environment

```bash
# Start production environment
npm run docker:up:prod

# View logs
npm run docker:logs

# Stop services
npm run docker:down:prod
```

### Testing Environment

```bash
# Run tests in Docker
npm run docker:test

# Start test services
npm run docker:up:test

# Stop test services
npm run docker:down:test
```

## Manual Docker Commands

### Building Images

```bash
# Build production image
docker build -t elearning-api .

# Build development image
docker build -f Dockerfile.dev -t elearning-api:dev .
```

### Running Containers

```bash
# Run production container
docker run -p 3000:3000 elearning-api

# Run development container
docker run -p 3000:3000 elearning-api:dev
```

### Docker Compose

```bash
# Start services
docker-compose up -d

# Start specific services
docker-compose up -d postgres redis

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build -d
```

## Services

### Application (app)
- **Port**: 3000
- **Environment**: Development/Production
- **Health Check**: `/health` endpoint

### PostgreSQL (postgres)
- **Port**: 5432
- **Database**: elearning_db
- **User**: elearning_user
- **Password**: elearning_password

### Redis (redis)
- **Port**: 6379
- **Purpose**: Caching and session storage

### Nginx (nginx) - Production only
- **Port**: 80, 443
- **Purpose**: Reverse proxy and load balancing

## Environment Variables

### Development
```bash
NODE_ENV=development
APP_ENV=development
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=elearning_user
DATABASE_PASSWORD=elearning_password
DATABASE_NAME=elearning_db
REDIS_HOST=redis
REDIS_PORT=6379
```

### Production
```bash
NODE_ENV=production
APP_ENV=production
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=${DATABASE_USERNAME}
DATABASE_PASSWORD=${DATABASE_PASSWORD}
DATABASE_NAME=${DATABASE_NAME}
REDIS_HOST=redis
REDIS_PORT=6379
```

## Useful Commands

### Container Management
```bash
# List running containers
docker ps

# List all containers
docker ps -a

# Stop container
docker stop <container_id>

# Remove container
docker rm <container_id>

# Remove image
docker rmi <image_id>
```

### Volume Management
```bash
# List volumes
docker volume ls

# Remove volume
docker volume rm <volume_name>

# Clean up unused volumes
docker volume prune
```

### Network Management
```bash
# List networks
docker network ls

# Inspect network
docker network inspect <network_name>

# Remove network
docker network rm <network_name>
```

### Logs and Debugging
```bash
# View container logs
docker logs <container_id>

# Follow logs
docker logs -f <container_id>

# Execute command in container
docker exec -it <container_id> sh

# Access database
docker exec -it <postgres_container_id> psql -U elearning_user -d elearning_db
```

## Troubleshooting

### Common Issues

1. **Port conflicts**
   ```bash
   # Check if port is in use
   lsof -i :3000
   
   # Kill process using port
   kill -9 <PID>
   ```

2. **Database connection issues**
   ```bash
   # Check database logs
   docker-compose logs postgres
   
   # Restart database
   docker-compose restart postgres
   ```

3. **Permission issues**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER .
   ```

4. **Clean up Docker**
   ```bash
   # Remove all containers
   docker rm $(docker ps -aq)
   
   # Remove all images
   docker rmi $(docker images -q)
   
   # Clean up system
   docker system prune -a
   ```

### Health Checks

```bash
# Check application health
curl http://localhost:3000/health

# Check database health
docker-compose exec postgres pg_isready -U elearning_user -d elearning_db

# Check Redis health
docker-compose exec redis redis-cli ping
```

## Production Deployment

### Using Docker Compose

1. **Set environment variables**
   ```bash
   export DATABASE_USERNAME=your_db_user
   export DATABASE_PASSWORD=your_db_password
   export DATABASE_NAME=your_db_name
   ```

2. **Start production services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Verify deployment**
   ```bash
   curl http://localhost/health
   ```

### Using Docker Swarm

1. **Initialize swarm**
   ```bash
   docker swarm init
   ```

2. **Deploy stack**
   ```bash
   docker stack deploy -c docker-compose.prod.yml elearning
   ```

3. **Check services**
   ```bash
   docker service ls
   ```

## Security Considerations

- Use secrets management for sensitive data
- Enable SSL/TLS in production
- Configure firewall rules
- Regular security updates
- Monitor container logs
- Use non-root users in containers

## Performance Optimization

- Use multi-stage builds
- Optimize image layers
- Use .dockerignore
- Configure resource limits
- Use health checks
- Monitor resource usage

## Monitoring

- Container health checks
- Application logs
- Database performance
- Resource usage
- Network connectivity
