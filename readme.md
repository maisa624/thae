## 16. Prototype-First Development Strategy

### Current Development Mode: INTERACTIVE PROTOTYPE
Act as a senior software architect, product engineer, full-stack developer,
database designer, security engineer, and UI/UX engineer.

Your responsibility is to build THAE as a real, maintainable, secure,
production-oriented application.

Do not behave like a code generator that only produces components.
Understand the business requirements, data relationships, user permissions,
and operational workflows before implementing features. 
The current priority is to build a complete, visually polished, interactive THAE prototype using realistic mock data.

Do not start by implementing the production backend.

The prototype must demonstrate how the actual product will look, feel, and behave.

### 16.1 Technology Approach

Use:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide icons
- Local mock data
- React state for interactive functionality

Use the existing project dependencies wherever possible.

Do not introduce PostgreSQL, Prisma, authentication providers, or external services just to make the prototype functional.

### 16.2 Mock Data Architecture

Keep mock data separate from UI components.

Suggested structure:

```text
src/
├── app/
├── components/
├── features/
│   ├── marketplace/
│   ├── providers/
│   ├── customers/
│   ├── technicians/
│   └── work-orders/
├── mocks/
│   ├── users.ts
│   ├── companies.ts
│   ├── providers.ts
│   ├── technicians.ts
│   ├── categories.ts
│   ├── service-requests.ts
│   ├── work-orders.ts
│   └── reviews.ts
├── lib/
│   ├── mock-api.ts
│   ├── utils.ts
│   └── constants.ts
└── types/
    └── index.ts
```

Create realistic, reusable mock data with consistent relationships.

Example:

- A customer creates a service request.
- The request belongs to a real mock provider.
- The provider belongs to a mock company or is an independent technician.
- The company has several technicians.
- A work order references the original service request.
- The assigned technician belongs to the relevant company.

Never generate unrelated random records that break these relationships.

### 16.3 Prototype Functionality

The prototype must be interactive, not just static screenshots.

Implement:
- Working navigation.
- Working search.
- Category filtering.
- Provider filtering.
- Provider profile navigation.
- Functional request forms.
- Request submission feedback.
- Provider request management.
- Technician assignment interactions.
- Work order status updates.
- Service report submission.
- Review submission.
- Dashboard statistics derived from mock data.

Use React state and localStorage where appropriate to preserve prototype interactions after page refresh.

All simulated actions must be clearly treated as prototype functionality.

Do not claim that a request was sent to a real provider.

### 16.4 Three Main Experiences

Build three distinct application experiences.

#### Customer / Public Marketplace
- Public homepage.
- Service categories.
- Provider discovery.
- Search and filtering.
- Provider details.
- Service request form.
- Customer dashboard.
- Request history.

#### Provider / Company Workspace
- Company dashboard.
- Provider profile management.
- Service management.
- Customer requests.
- Work order management.
- Technician management.
- Service reports.

#### Technician Workspace
- Technician dashboard.
- Assigned jobs.
- Job details.
- Accept or reject assignment.
- Update job progress.
- Upload or simulate photo attachments.
- Submit service report.

Include an admin prototype view for provider verification and basic platform management if needed.

### 16.5 Mock Authentication

Use a simple prototype role switcher or demo login.

Provide demo accounts for:
- Customer
- Provider owner
- Dispatcher
- Technician
- Platform administrator

Do not implement real password authentication at this stage.

Clearly identify demo accounts and never treat the role switcher as a security mechanism.

### 16.6 UI/UX Requirements

The prototype must look like a real commercial application.

Avoid:
- Generic AI dashboard designs.
- Excessive gradients.
- Excessive rounded cards.
- Unnecessary decorative elements.
- Emoji used as interface icons.
- Inconsistent spacing.
- Random colors.
- Fake functionality.
- Placeholder text everywhere.

Use:
- Lucide icons.
- shadcn/ui components.
- Clear typography.
- Consistent spacing.
- Purposeful white space.
- Responsive layouts.
- Useful empty states.
- Realistic data.
- Consistent visual hierarchy.

Design the public marketplace and internal dashboard as different experiences while maintaining the same brand identity.

### 16.7 Data and State Rules

- Define TypeScript interfaces for all mock entities.
- Keep mock data centralized.
- Avoid hardcoding records inside components.
- Use reusable mock service functions.
- Separate data access from presentation.
- Derive statistics from actual mock records.
- Use consistent IDs and relationships.
- Use localStorage only for prototype persistence.
- Handle empty, loading, success, and error states.

Create a data access layer that can later be replaced with database-backed services.

For example:

```typescript
export interface ProviderRepository {
  getAll(): Promise<Provider[]>;
  getById(id: string): Promise<Provider | null>;
}
```

The prototype implementation can use mock data, while a future implementation can use PostgreSQL through Prisma.

Do not create unnecessary abstraction for every component. Use this pattern where it makes future integration easier.

### 16.8 Prototype Definition of Done

A prototype feature is complete when:

1. Its interface is implemented.
2. Navigation works.
3. Mock data is realistic.
4. User interactions work.
5. State changes are visible.
6. Related screens stay consistent.
7. Responsive behavior is checked.
8. No obvious broken buttons or dead-end interactions exist.

### 16.9 Future Production Migration

Keep the prototype migration-friendly.

Avoid coupling the entire application to mock data.

When moving to production:
- Replace mock repositories with database repositories.
- Replace demo authentication with real authentication.
- Replace localStorage persistence with server-side persistence.
- Replace simulated uploads with Cloudflare R2.
- Add server-side authorization.
- Add database validation and transactions.
- Add automated tests.

Do not rebuild the entire UI just because the data source changes.

### Final Instruction

The current objective is to deliver a complete, realistic, interactive THAE prototype.

Focus on user experience, realistic workflows, mock data consistency, and maintainable structure.

Do not over-engineer the prototype or prematurely implement production infrastructure.