# ADR-001: Technology Stack Selection

## Status
Accepted

## Date
2026-03-18

## Context
We are building a custom CRM application for a small sales team (<20 users) deployed to Azure Government Cloud. The system must support lead/opportunity tracking, pipeline dashboards, contact/account management, and quota management. The team needs a maintainable, well-documented stack with strong Azure Gov support.

## Decision

### Front End: React 18 + TypeScript + Vite
**Choice:** React with TypeScript, Vite build tool, and MUI (Material UI) component library

**Justification:**
- Largest ecosystem and community; easiest to hire for and find documentation
- TypeScript provides type safety critical for a data-heavy CRM
- MUI provides production-ready data grids, charts, and dashboard components out of the box
- Vite offers fast dev builds and optimized production bundles
- React DnD for Kanban drag-and-drop functionality
- Recharts for dashboard visualizations

**Alternatives considered:**
- **Angular**: Strong enterprise framework but heavier learning curve and more boilerplate for a small team
- **Blazor**: Tight .NET integration but smaller ecosystem for UI components, fewer dashboard/data-grid libraries

### Back End: .NET 8 Web API (C#)
**Choice:** ASP.NET Core 8 Web API with C#

**Justification:**
- First-class Azure Gov support; Microsoft's own stack runs natively on Azure services
- Entity Framework Core provides excellent ORM with migration support for Azure SQL
- Built-in authentication/authorization middleware for Azure AD (Entra ID) integration
- SignalR for real-time dashboard updates (native to ASP.NET Core)
- Strong typing with C# aligns with TypeScript on the front end
- Excellent performance characteristics for API workloads
- Long-term support (LTS) release

**Alternatives considered:**
- **Node.js/Express**: Good Azure support but weaker ORM story; TypeScript on both sides is appealing but not critical
- **Python/FastAPI**: Excellent for rapid prototyping but less mature Azure AD integration libraries

### Database: Azure SQL Database
**Choice:** Azure SQL Database (General Purpose tier)

**Justification:**
- Native Azure Gov availability with built-in compliance
- Row-level security built into the engine (critical for RBAC)
- Entity Framework Core has best-in-class SQL Server/Azure SQL support
- Built-in auditing, TDE (Transparent Data Encryption), and backup
- Familiar T-SQL for ad-hoc queries and reporting
- General Purpose tier is cost-effective for <20 users

**Alternatives considered:**
- **Azure Database for PostgreSQL**: Excellent database but EF Core support slightly less mature; row-level security requires more manual setup

### ORM: Entity Framework Core 8
**Choice:** EF Core 8 with code-first migrations

**Justification:**
- Native .NET ORM with best Azure SQL support
- Code-first migrations for schema versioning
- LINQ queries for type-safe data access
- Built-in change tracking (useful for audit logging)
- Supports complex relationships and eager/lazy loading

### Real-Time: SignalR
**Choice:** ASP.NET Core SignalR

**Justification:**
- Native to ASP.NET Core; zero additional infrastructure
- Automatic transport negotiation (WebSockets → Server-Sent Events → Long Polling)
- Azure SignalR Service available in Gov for scaling if needed later
- Perfect for live dashboard updates and notifications

### Authentication: Microsoft Entra ID (Azure AD)
**Choice:** Azure AD with MSAL (Microsoft Authentication Library)

**Justification:**
- Required for Azure Gov SSO
- OAuth 2.0 / OpenID Connect standards
- Security group-based role mapping
- Conditional access policies for additional security

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Azure Gov Cloud                    │
│                                                       │
│  ┌──────────┐    ┌──────────────┐    ┌────────────┐ │
│  │  React    │───▶│  .NET 8 API  │───▶│ Azure SQL  │ │
│  │  SPA      │◀───│  + SignalR   │◀───│ Database   │ │
│  │ (App Svc) │    │  (App Svc)   │    │            │ │
│  └──────────┘    └──────┬───────┘    └────────────┘ │
│                         │                             │
│       ┌─────────────────┼─────────────────┐          │
│       │                 │                 │          │
│  ┌────▼─────┐    ┌─────▼──────┐   ┌─────▼──────┐  │
│  │ Azure AD  │    │ Blob Store │   │ Key Vault  │  │
│  │ (Entra)   │    │ (files)    │   │ (secrets)  │  │
│  └───────────┘    └────────────┘   └────────────┘  │
│                                                       │
│  ┌────────────┐   ┌────────────────┐                 │
│  │ App Insights│   │ Azure Monitor  │                │
│  │ (telemetry)│   │ (logging)      │                │
│  └────────────┘   └────────────────┘                 │
└─────────────────────────────────────────────────────┘
```

## Deployment Model
- **App hosting**: Azure App Service (Gov) — two App Services (one for API, one for SPA static hosting) or a single App Service with the SPA served from the API
- **Containerization**: Docker containers for consistent dev/staging/prod environments
- **IaC**: Bicep templates (native Azure, no provider dependencies)
- **CI/CD**: GitHub Actions with Azure Gov deployment

## Consequences

### Positive
- Fully supported in Azure Government Cloud
- Strong type safety end-to-end (C# + TypeScript)
- Rich ecosystem of UI components for CRM features
- Built-in security features (row-level security, Azure AD, TDE)
- Single vendor stack reduces integration complexity

### Negative
- .NET has a steeper learning curve than Node.js for developers not familiar with C#
- React + separate API means two deployment artifacts to manage
- MUI component library has a specific design aesthetic that may need customization

### Risks
- Azure Gov feature availability may lag behind commercial Azure (mitigated by using GA services only)
- EF Core complex queries may need optimization for reporting (mitigated by using raw SQL for reports)
