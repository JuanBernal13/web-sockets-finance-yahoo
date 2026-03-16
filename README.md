# Financial Market Alert WebSocket System

Real-time financial market alert system built with TypeScript, NestJS, Redis, PostgreSQL, WebSocket, and Docker. Designed for low-latency alert delivery in time-sensitive financial operations, following an event-driven architecture with DRY, KISS, and SOLID principles.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Core Flow](#core-flow)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Design Patterns](#design-patterns)
- [Domain Model](#domain-model)
- [REST API Endpoints](#rest-api-endpoints)
- [WebSocket Events](#websocket-events)
- [Alert Types](#alert-types)
- [Getting Started](#getting-started)
- [Docker Setup](#docker-setup)
- [Running Tests](#running-tests)
- [Environment Variables](#environment-variables)
- [Extending the System](#extending-the-system)

---

## Architecture Overview

The system follows an event-driven architecture where market data flows through a pipeline of decoupled modules connected via Redis Pub/Sub.

```
                                                                   
  REST API              Market Data           Redis                
  (POST /market-events) --> Module  --------> (market.events)      
                                                    |              
                                                    v              
                                              Alert Engine         
                                              (Strategy Pattern)   
                                                    |              
                                          +---------+---------+    
                                          |                   |    
                                          v                   v    
                                     PostgreSQL           Redis    
                                  (triggered_alerts)  (alerts.triggered)
                                                          |        
                                                          v        
                                                   Notification    
                                                   Dispatcher      
                                                          |        
                                                          v        
                                                    WebSocket      
                                                    Gateway        
                                                          |        
                                                          v        
                                                    Connected      
                                                    Clients        
```

---

## Core Flow

1. A market event is received via the REST endpoint `POST /market-events`.
2. The Market Data Module validates and normalizes the payload.
3. The normalized event is published to the Redis channel `market.events`.
4. The Alert Engine subscribes to that channel and evaluates all active rules for the event symbol.
5. Each active rule is evaluated using the corresponding condition strategy (Strategy Pattern).
6. When a rule matches, a triggered alert record is persisted in PostgreSQL.
7. The triggered alert is published to the Redis channel `alerts.triggered`.
8. The Notification Dispatcher subscribes to that channel and delegates delivery to the WebSocket Gateway.
9. The WebSocket Gateway emits the alert to the specific user room in real time.

---

## Tech Stack

| Technology   | Purpose                                      |
|--------------|----------------------------------------------|
| TypeScript   | Strict typing across the entire codebase     |
| NestJS       | Modular backend framework with DI support    |
| PostgreSQL   | Durable storage for users, rules, and alerts |
| Redis        | Event broker for decoupled module communication |
| Socket.IO    | WebSocket transport for real-time delivery   |
| Yahoo Finance| Live market data polling via `yahoo-finance2`|
| Docker       | Containerized local development environment  |

---

## Project Structure

```
src/
  shared/
    config/                         Environment-driven configuration (database, redis, app)
    constants/                      Redis channel names and other constants
    domain/
      enums/                        ConditionType, AlertStatus, UserStatus
      interfaces/                   IRepository, IEventPublisher, IEventSubscriber
    exceptions/                     DomainException, EntityNotFoundException, ValidationException
    infrastructure/
      controllers/                  HealthController (GET /health, GET /metrics)
      redis/                        RedisEventPublisher, RedisEventSubscriber
    shared.module.ts                Global module providing config and Redis abstractions

  modules/
    users/
      domain/
        entities/                   User domain entity
        interfaces/                 IUserRepository
      application/
        dtos/                       CreateUserDto
        services/                   UserService
      infrastructure/
        entities/                   UserOrmEntity (TypeORM)
        repositories/               TypeOrmUserRepository
        controllers/                UserController
      users.module.ts

    alerts/
      domain/
        entities/                   AlertRule, TriggeredAlert domain entities
        interfaces/                 IAlertRuleRepository, ITriggeredAlertRepository
      application/
        dtos/                       CreateAlertRuleDto, UpdateAlertRuleDto
        services/                   AlertRuleService, TriggeredAlertService
      infrastructure/
        entities/                   AlertRuleOrmEntity, TriggeredAlertOrmEntity (TypeORM)
        repositories/               TypeOrmAlertRuleRepository, TypeOrmTriggeredAlertRepository
        controllers/                AlertController
      alerts.module.ts

    market-data/
      domain/
        entities/                   MarketEvent domain entity
      application/
        dtos/                       IngestMarketEventDto
        services/                   MarketDataService
      infrastructure/
        controllers/                MarketDataController
      market-data.module.ts

    alert-engine/
      domain/
        interfaces/                 IAlertConditionStrategy
      application/
        strategies/                 PriceAboveStrategy, PriceBelowStrategy,
                                    PercentageMoveAboveStrategy, VolumeSpikeStrategy
        services/                   AlertEvaluationService, StrategyRegistry
      alert-engine.module.ts

    notifications/
      domain/
        interfaces/                 INotificationSender
      application/
        services/                   NotificationDispatcherService
      notifications.module.ts

    realtime/
      gateways/                     AlertGateway (WebSocket)
      realtime.module.ts

  app.module.ts                     Root module wiring all modules together
  main.ts                           Bootstrap with global ValidationPipe and CORS
```

---

## Design Patterns

### Strategy Pattern

Used in the Alert Engine for condition evaluation. Each alert type has its own strategy class implementing the `IAlertConditionStrategy` interface. The `StrategyRegistry` maps each `ConditionType` enum value to its corresponding strategy implementation.

This keeps the engine open for extension (new alert types) without modifying the evaluation logic.

**Strategies implemented:**

- `PriceAboveStrategy` - evaluates if price exceeds threshold
- `PriceBelowStrategy` - evaluates if price drops below threshold
- `PercentageMoveAboveStrategy` - evaluates price movement above threshold
- `VolumeSpikeStrategy` - evaluates if volume exceeds threshold

### Repository Pattern

PostgreSQL persistence is abstracted behind repository interfaces. The domain and application layers depend on `IUserRepository`, `IAlertRuleRepository`, and `ITriggeredAlertRepository` interfaces. The TypeORM implementations are injected via NestJS dependency injection tokens.

This allows swapping the persistence layer without modifying business logic.

### Publisher / Subscriber Abstraction

Redis publishing and consuming logic is abstracted behind `IEventPublisher` and `IEventSubscriber` interfaces. The concrete `RedisEventPublisher` and `RedisEventSubscriber` implementations handle connection management and message serialization.

Business logic never interacts with Redis APIs directly.

### Gateway Adapter Pattern

WebSocket gateway behavior is wrapped behind the `INotificationSender` interface. The `AlertGateway` implements this interface and is registered as the `NOTIFICATION_SENDER` token. The Notification Dispatcher uses only the abstraction, preventing transport concerns from leaking into domain or application logic.

### Dependency Inversion (NestJS DI Tokens)

All abstractions are wired using NestJS custom providers with Symbol-based injection tokens:

| Token                      | Interface              | Implementation                  |
|----------------------------|------------------------|---------------------------------|
| `EVENT_PUBLISHER`          | `IEventPublisher`      | `RedisEventPublisher`           |
| `EVENT_SUBSCRIBER`         | `IEventSubscriber`     | `RedisEventSubscriber`          |
| `USER_REPOSITORY`          | `IUserRepository`      | `TypeOrmUserRepository`         |
| `ALERT_RULE_REPOSITORY`    | `IAlertRuleRepository` | `TypeOrmAlertRuleRepository`    |
| `TRIGGERED_ALERT_REPOSITORY` | `ITriggeredAlertRepository` | `TypeOrmTriggeredAlertRepository` |
| `NOTIFICATION_SENDER`      | `INotificationSender`  | `AlertGateway`                  |

---

## Domain Model

### User

| Field     | Type       | Description                          |
|-----------|------------|--------------------------------------|
| id        | UUID       | Primary key, auto-generated          |
| email     | string     | Unique, indexed                      |
| status    | UserStatus | ACTIVE, INACTIVE, or SUSPENDED       |
| createdAt | Date       | Auto-generated timestamp             |
| updatedAt | Date       | Auto-updated timestamp               |

### AlertRule

| Field          | Type          | Description                              |
|----------------|---------------|------------------------------------------|
| id             | UUID          | Primary key, auto-generated              |
| userId         | UUID          | Foreign key to User, indexed             |
| assetSymbol    | string        | Financial instrument symbol, indexed     |
| conditionType  | ConditionType | PRICE_ABOVE, PRICE_BELOW, PERCENTAGE_MOVE_ABOVE, VOLUME_SPIKE_ABOVE |
| thresholdValue | decimal       | Numeric threshold for the condition      |
| isActive       | boolean       | Whether the rule is currently active, indexed |
| createdAt      | Date          | Auto-generated timestamp                 |
| updatedAt      | Date          | Auto-updated timestamp                   |

### TriggeredAlert

| Field          | Type        | Description                               |
|----------------|-------------|-------------------------------------------|
| id             | UUID        | Primary key, auto-generated               |
| alertRuleId    | UUID        | Reference to the matching AlertRule, indexed |
| userId         | UUID        | Owner of the alert, indexed               |
| symbol         | string      | Symbol that triggered the alert           |
| triggerValue   | decimal     | Actual value that caused the trigger      |
| eventTimestamp | timestamptz | When the market event occurred            |
| deliveredAt    | timestamptz | When the alert was delivered (nullable)   |
| status         | AlertStatus | PENDING, DELIVERED, or FAILED             |
| createdAt      | Date        | Auto-generated timestamp                  |

### MarketEvent (transient, not persisted)

| Field     | Type   | Description                        |
|-----------|--------|------------------------------------|
| symbol    | string | Financial instrument symbol        |
| price     | number | Current price                      |
| volume    | number | Trading volume                     |
| timestamp | Date   | When the event was generated       |
| source    | string | Origin of the market data (e.g., `yahoo-finance`) |

### Watchlist

Maintains an in-memory `Set` of symbols to poll periodically from Yahoo Finance. Default symbols include `AAPL`, `GOOGL`, `MSFT`, `AMZN`, `TSLA`, `BTC-USD`, and `ETH-USD`.

---

## REST API Endpoints

### Users

| Method | Endpoint     | Description        | Request Body          |
|--------|--------------|--------------------|-----------------------|
| POST   | /users       | Create a new user  | `{ "email": "string" }` |
| GET    | /users       | List all users     | -                     |
| GET    | /users/:id   | Get user by ID     | -                     |

### Alert Rules

| Method | Endpoint      | Description                | Request Body |
|--------|---------------|----------------------------|--------------|
| POST   | /alerts       | Create an alert rule       | `{ "userId": "uuid", "assetSymbol": "string", "conditionType": "PRICE_ABOVE", "thresholdValue": 50000 }` |
| GET    | /alerts       | List all alert rules       | Query: `?userId=uuid` (optional) |
| GET    | /alerts/:id   | Get alert rule by ID       | - |
| PATCH  | /alerts/:id   | Update an alert rule       | `{ "assetSymbol?": "string", "conditionType?": "PRICE_BELOW", "thresholdValue?": 40000, "isActive?": false }` |
| DELETE | /alerts/:id   | Delete an alert rule       | - |

### Triggered Alerts

| Method | Endpoint           | Description                  | Request Body |
|--------|--------------------|------------------------------|--------------|
| GET    | /alerts/triggered  | List triggered alert history | Query: `?userId=uuid` (optional) |

### Market Data & Yahoo Finance

| Method | Endpoint                    | Description                                  | Request Body / Query |
|--------|-----------------------------|----------------------------------------------|----------------------|
| POST   | /market-events              | Ingest a manual market event                 | `{ "symbol": "string", "price": 50000, "volume": 1000 }` |
| GET    | /market-events/yahoo/:sym   | Fetch a single quote from Yahoo Finance      | - |
| POST   | /market-events/yahoo/poll/:sym | Poll and publish a single quote              | - |
| GET    | /market-events/watchlist    | Get the current polling watchlist            | - |
| POST   | /market-events/watchlist    | Add a symbol to the watchlist                | `{ "symbol": "BTC-USD" }` |
| DELETE | /market-events/watchlist/:s | Remove a symbol from the watchlist           | - |
| POST   | /market-events/yahoo/start  | Start the background polling service         | - |
| POST   | /market-events/yahoo/stop   | Stop the background polling service          | - |

### Health and Monitoring

| Method | Endpoint  | Description                               |
|--------|-----------|-------------------------------------------|
| GET    | /health   | Health check (status, timestamp, uptime)  |
| GET    | /metrics  | Memory usage and uptime metrics           |

---

## WebSocket Events

The WebSocket endpoint is available at `ws://localhost:3000/alerts` using the Socket.IO protocol.

### Client to Server

| Event              | Payload              | Description                          |
|--------------------|----------------------|--------------------------------------|
| `subscribe`        | `{ "userId": "uuid" }` | Subscribe to alerts for a specific user |
| `unsubscribe`      | `{ "userId": "uuid" }` | Unsubscribe from a user alert room   |
| `subscribe:symbol` | `{ "symbol": "BTC" }` | Subscribe to updates for a specific symbol |

### Server to Client

| Event               | Payload                                    | Description                      |
|---------------------|--------------------------------------------|----------------------------------|
| `subscribed`        | `{ "userId": "uuid", "room": "string" }`  | Confirmation of user subscription |
| `subscribed:symbol` | `{ "symbol": "BTC", "room": "string" }`   | Confirmation of symbol subscription |
| `alert`             | `{ "type": "ALERT_TRIGGERED", "data": {...}, "timestamp": "string" }` | Triggered alert notification |

---

## Alert Types

| ConditionType           | Description                                | Evaluation Logic              |
|-------------------------|--------------------------------------------|-------------------------------|
| PRICE_ABOVE             | Price exceeds threshold                    | `event.price > rule.thresholdValue` |
| PRICE_BELOW             | Price drops below threshold                | `event.price < rule.thresholdValue` |
| PERCENTAGE_MOVE_ABOVE   | Price movement exceeds threshold           | `event.price > rule.thresholdValue` |
| VOLUME_SPIKE_ABOVE      | Trading volume exceeds threshold           | `event.volume > rule.thresholdValue` |

---

## Getting Started

### Prerequisites

- Node.js 22 or higher
- npm
- Docker and Docker Compose (for containerized setup)
- PostgreSQL 16 (if running locally without Docker)
- Redis 7 (if running locally without Docker)

### Installation

```bash
npm install
```

### Running in Development Mode

Start PostgreSQL and Redis locally first, then run:

```bash
npm run start:dev
```

The application will be available at:

- REST API: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- WebSocket: `ws://localhost:3000/alerts`

### Building for Production

```bash
npm run build
node dist/main.js
```

---

## Docker Setup

The project includes a `docker-compose.yml` with three services:

| Service    | Image              | Port | Description                      |
|------------|--------------------|------|----------------------------------|
| app        | Built from Dockerfile | 3000 | NestJS application              |
| postgres   | postgres:16-alpine | 5432 | PostgreSQL database             |
| redis      | redis:7-alpine     | 6379 | Redis message broker            |

### Running with Docker Compose

```bash
docker-compose up --build
```

This will:

1. Build the NestJS application using a multi-stage Dockerfile.
2. Start PostgreSQL with a persistent volume for data durability.
3. Start Redis as the event broker.
4. Wait for PostgreSQL and Redis health checks to pass before starting the application.
5. Expose the application on port 3000.

### Stopping the Services

```bash
docker-compose down
```

To also remove the PostgreSQL data volume:

```bash
docker-compose down -v
```

---

## Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

The test suite includes:

- **Strategy tests** - Verify each condition strategy evaluates correctly in isolation.
- **Strategy Registry tests** - Verify the registry maps condition types to the correct strategies.
- **Alert Evaluation tests** - Verify the evaluation service processes market events, matches rules, persists triggered alerts, and publishes notifications. All infrastructure dependencies are mocked.

---

## Environment Variables

| Variable       | Default           | Description                                 |
|----------------|-------------------|---------------------------------------------|
| APP_PORT       | 3000              | Port the application listens on             |
| NODE_ENV       | development       | Environment mode                            |
| DB_HOST        | localhost         | PostgreSQL host                             |
| DB_PORT        | 5432              | PostgreSQL port                             |
| DB_USERNAME    | postgres          | PostgreSQL username                         |
| DB_PASSWORD    | postgres          | PostgreSQL password                         |
| DB_DATABASE    | financial_alerts  | PostgreSQL database name                    |
| DB_SYNCHRONIZE | true              | Auto-sync schema (disable in production)    |
| DB_LOGGING     | false             | Enable TypeORM query logging                |
| REDIS_HOST     | localhost         | Redis host                                  |
| REDIS_PORT     | 6379              | Redis port                                  |
| YAHOO_FINANCE_ENABLED | true       | Enable background polling of Yahoo Finance  |
| YAHOO_POLLING_INTERVAL_MS | 15000  | Time between polling cycles in milliseconds |

The `.env` file is used for local development. The `.env.docker` file is used inside Docker Compose and sets `DB_HOST=postgres` and `REDIS_HOST=redis` to match the Docker service names.

---

## Extending the System

### Adding a New Alert Type

1. Add the new value to the `ConditionType` enum in `src/shared/domain/enums/condition-type.enum.ts`.

2. Create a new strategy class implementing `IAlertConditionStrategy` in `src/modules/alert-engine/application/strategies/`.

3. Register the strategy in the `StrategyRegistry` constructor in `src/modules/alert-engine/application/services/strategy-registry.service.ts`.

4. Add the strategy as a provider in `AlertEngineModule` in `src/modules/alert-engine/alert-engine.module.ts`.

No changes are needed in the evaluation service, the notification pipeline, or the WebSocket gateway.

### Adding a New Notification Channel

1. Create a new class implementing the `INotificationSender` interface.

2. Register it as a provider in its own module or alongside the existing realtime module.

3. The `NotificationDispatcherService` can be extended to support multiple notification senders by injecting an array of `INotificationSender` implementations.

### Adding a New Data Provider

1. Create a new service that ingests data from the external provider.

2. Have it call the same `IEventPublisher.publish()` method to publish normalized market events to the `market.events` Redis channel.

3. The rest of the pipeline (evaluation, persistence, notification) works without modification.

---

## Redis Channels

| Channel                  | Publisher            | Subscriber               | Payload Description            |
|--------------------------|----------------------|--------------------------|--------------------------------|
| `market.events`          | MarketDataService    | AlertEvaluationService   | Normalized market event data   |
| `alerts.triggered`       | AlertEvaluationService | NotificationDispatcherService | Triggered alert with rule details |
| `notifications.realtime` | Reserved             | Reserved                 | Reserved for future use        |

---

## Database Indexes

The following indexes are defined for query performance:

- `users.email` - Unique index for user lookup by email.
- `alert_rules.userId` - Index for filtering rules by user.
- `alert_rules.assetSymbol` - Index for matching rules by symbol during evaluation.
- `alert_rules.isActive` - Index for filtering only active rules.
- `triggered_alerts.alertRuleId` - Index for querying alert history by rule.
- `triggered_alerts.userId` - Index for querying alert history by user.

---

## License

This project is MIT licensed.
