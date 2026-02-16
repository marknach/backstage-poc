# [Backstage](https://backstage.io)

This is your newly scaffolded Backstage App, Good Luck!

To start the app, run:

```sh
yarn install
yarn start
```

## Development Infrastructure

This project includes Docker Compose configuration for local development infrastructure, including Redis and PostgreSQL.

### Starting Services

Start Redis and PostgreSQL for local development:

```sh
# Start all infrastructure services
docker-compose up -d

# Start only Redis
docker-compose up -d redis

# View logs
docker-compose logs -f redis

# Stop services (data persists)
docker-compose down

# Stop services and remove all data
docker-compose down -v
```

### Available Services

- **Redis**: Available at `localhost:6379` (no authentication)
  - Data persists across container restarts in a Docker volume
  - Health check available: `docker-compose ps`

- **PostgreSQL** (optional): Available at `localhost:5432`
  - Credentials: `backstage` / `backstage`
  - Database: `backstage`
  - Useful for testing with production-like database setup

### Testing Redis Connection

```sh
# Using docker exec with redis-cli
docker exec -it backstage-redis redis-cli ping

# Expected output: PONG
```

### Connecting Backstage to Redis

Redis configuration is already set up in `app-config.local.yaml` for local development:

```yaml
redis:
  connection: redis://localhost:6379/0
```

Once Redis features are implemented in the backend, Backstage will automatically connect to the local Redis instance.
