# ⚡ Dehradun Junction — Full-Stack Monorepo

Full-stack super-app built specifically for **Dehradun & Uttarakhand**:

```text
├── apps/
│   ├── classic-web/               # Full-Feature Interactive Super-App Web UI at http://localhost:3000/ (src/verticals/*)
│   ├── mobile/                    # React Native / Expo Android + iOS App (16 native screens)
│   └── partner-ops/               # Partner & Fleet Ops Workspace
├── services/
│   ├── api-gateway/               # BFF Router, CORS, Rate Limiter, Auth Middleware, SSE Hub & Static Server
│   ├── auth-wallet-service/       # Identity, OTP/HMAC Auth, Wallet Ledger & Promos
│   ├── mobility-service/          # Local Cabs (Ola/Uber), Dijkstra MapEngine, PricingEngine & BlaBla Carpool
│   ├── travel-supply-service/     # Volvo Bus SeatMap, Trains, Char Dham Helicopter & Hotels
│   ├── city-verticals-service/    # Medical Care, Student Hub, Explore Uttarakhand & Real Estate Property
│   └── booking-payment-service/   # Unified Checkout, Idempotent Payment Intents, Refunds & Admin Ops
├── packages/
│   ├── shared-config/             # Environment, Logger & LOB Constants
│   ├── db/                        # SQLite WAL + PostgreSQL Adapter & Dehradun Seed
│   ├── integrations/              # Razorpay Payment & MSG91 OTP/WhatsApp Adapters
│   └── ui-tokens/                 # Day/Night Design Tokens
├── server.js                      # Unified Server Entrypoint (http://localhost:3000)
└── tests/run-tests.js             # Full-Stack Microservices & Syntax Test Suite
```

## Run Locally

```bash
npm start   # Full Super-App + API Gateway at http://localhost:3000
npm test    # Syntax check all services/packages/web + run 13 integration tests
npm run smoke
```
