# Flagify

A modern multi-tenant feature flag management platform for controlled feature rollouts, A/B testing, and release management.

## Overview

Flagify lets organizations manage feature flags without redeploying code. Toggle features on/off for specific users, cohorts, or entire organizations, and use flags to power staged rollouts and A/B tests. The platform is built around strict tenant isolation, so each organization's flags, users, and data stay fully separated.

## Key Features

- **Multi-tenant architecture** — data is scoped per organization and isolated at the database, API, and middleware layers
- **Role-based access control** — three tiers of access:
  - **Super Admin** — manages organizations and platform-wide settings
  - **Org Admin** — manages flags, members, and settings within their organization
  - **End User** — consumes flags relevant to their account/session
- **JWT authentication** — Bearer-token based auth with role information embedded in the token payload
- **Feature flag management** — create, update, and toggle flags for controlled rollouts and A/B testing

## Tech Stack

- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose (compound unique indexes enforce per-organization data isolation)
- **Auth:** JSON Web Tokens (Bearer token)

## Project Structure

```
Flagify/
├── src/               # Application source code
├── package.json
├── package-lock.json
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- MongoDB instance (local or hosted, e.g. MongoDB Atlas)

### Installation

```bash
git clone https://github.com/Daniel001x/Flagify.git
cd Flagify
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Running the App

```bash
npm start
```

## Roles & Access

| Role       | Scope                                  |
|------------|-----------------------------------------|
| Super Admin| Full platform access, manages orgs      |
| Org Admin  | Manages flags & members within their org|
| End User   | Reads flags scoped to their account     |

## Roadmap

- [ ] API documentation (endpoints, request/response shapes)
- [ ] A/B testing analytics dashboard
- [ ] Webhooks for flag change events
