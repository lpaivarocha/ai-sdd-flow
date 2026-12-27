# Architecture

- **Last Updated:** `<YYYY-MM-DD>`

## Tech Stack
- **Language / Runtime:** `<e.g., Kotlin 2.x, Node.js 22, Python 3.12>`
- **Frameworks / Core Libraries:** `<e.g., Jetpack Compose, Next.js, FastAPI>`
- **Storage / Persistence:** `<e.g., PostgreSQL, Room, Redis>`
- **Testing Stack:** `<e.g., JUnit5, Vitest, Pytest>`

## Architectural Style & Project Profile
- **Project Profile:** `<e.g., Prototype / Script | Production API | Enterprise / Portfolio Showcase>`
- **Selected Style:** `<e.g., Layered (3-tier) | Clean / Hexagonal (Ports & Adapters) | Modular Monolith>`
- **Why It Fits:** `<Brief rationale tying architectural depth to project scale, longevity, and testability>`

## High-Level Structure
Describe the main layers and how requests/data flow across them.

## Boundaries, Dependency Rules & Key Patterns
- **Thin Entrypoints (`Boundary Litmus Test`):** entrypoints (HTTP routes, controllers, UI views, CLI handlers, consumers) delegate business logic and persistence to isolated application/domain units testable without booting HTTP/UI/CLI/DB.
- **Dependency Direction & Patterns:** `<e.g., Application/Domain depends on ports/interfaces; Infrastructure implements Repositories/Adapters wired via Dependency Injection / Factory>`

## Communication, Resilience & Scaling
- **Communication & Contracts:** `<e.g., Strict DTO/schema contracts at edges; sync REST/RPC vs. Events / Pub-Sub / Observer where async decoupling pays off>`
- **In-App Resilience:** `<Timeouts, retries with exponential backoff and jitter (transient/idempotent only), idempotency keys, circuit breakers, stateless design>`
- **Perimeter / Infrastructure (Scaling & Security):** `<Load balancing, horizontal redundancy, rate limiting, TLS/CORS/security headers>`

## Key Integrations & External Dependencies
- External services/APIs, authentication, messaging, or critical SDKs.

## Quality & Testability Principles
- How business logic is isolated to enable deterministic **AI-TDD**.
- Error handling, logging, and observability patterns.

## Architectural Decisions (ADRs)
See `docs/adr/` for recorded structural decisions.
