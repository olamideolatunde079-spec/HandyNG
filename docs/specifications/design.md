# HandyNG — Product Design Specification

**Document:** UI/UX and System Design Specification  
**Version:** 2.0  
**Status:** Product design and implementation planning  
**Product:** HandyNG  
**Tagline:** Connecting You to Trusted Hands  
**Initial market:** Taraba State, Nigeria  
**Initial launch focus:** Jalingo and surrounding communities

---

# 1. Design Overview

## 1.1 Purpose

This document defines the user interface, user experience, navigation, page structure, reusable components, and interaction patterns for HandyNG.

It serves as the design guide for building the complete HandyNG frontend before implementing additional backend services and database features.

The design must support customers, artisans, job seekers, employers, local businesses, advertisers, and administrators.

## 1.2 Design Goals

HandyNG should be:

- Professional and trustworthy.
- Simple for people with different levels of digital experience.
- Mobile-first and fully responsive.
- Easy to navigate.
- Fast and lightweight.
- Accessible and readable.
- Consistent across all pages.
- Suitable for future expansion beyond Taraba State.

## 1.3 Core Design Principles

1. Clarity before decoration.
2. Trust before visual complexity.
3. Simple navigation.
4. Consistent page layouts.
5. Clear actions and feedback.
6. Mobile usability first.
7. Reusable components.
8. Minimal unnecessary animations.
9. No unnecessary interface clutter.
10. Accessibility across screen sizes.

---

# 2. Brand Identity and Visual System

## 2.1 Brand Personality

HandyNG should feel:

- Reliable.
- Friendly.
- Professional.
- Local.
- Modern.
- Approachable.
- Secure.

The design should communicate that users can find reliable people to get real work done.

## 2.2 Color Palette

Use the following primary colors consistently.

| Purpose | Color | Hex |
|---|---|---|
| Primary forest green | Forest Green | #245C43 |
| Main background | Soft Off-White | #F5F6F3 |
| Cards and surfaces | White | #FFFFFF |
| Main text | Dark Charcoal | #252B28 |
| Secondary text | Muted Gray | #858B86 |
| Borders | Light Gray | #E5E9E5 |
| Success | Green | #27834A |
| Warning | Amber | #D99024 |
| Error | Red | #D64545 |
| Information | Blue | #3478C5 |

Do not use gradients as the default visual treatment.

Use forest green for primary actions, selected navigation, important indicators, and brand elements.

## 2.3 Typography

Use a clean and readable sans-serif font.

Preferred options:

- Inter.
- DM Sans.
- Manrope.

Typography should have clear hierarchy:

- Large headings for page titles.
- Medium headings for sections.
- Regular text for descriptions.
- Smaller muted text for secondary information.

Avoid unnecessarily tiny text.

## 2.4 Logo and Iconography

The HandyNG logo should be simple, recognizable, and readable at small sizes.

Use a consistent icon library such as Lucide.

Icons must have clear meanings and should normally appear alongside text labels for important actions.

---

# 3. Layout and Responsive Design

## 3.1 Desktop Layout

Desktop pages should use:

- A consistent top navigation bar.
- A centered content container.
- A clear page hierarchy.
- Sidebar navigation for authenticated dashboards where useful.
- Responsive cards and tables.
- Appropriate whitespace.

## 3.2 Tablet Layout

Tablet layouts should:

- Reduce unnecessary columns.
- Keep navigation accessible.
- Use responsive grids.
- Avoid horizontal scrolling.

## 3.3 Mobile Layout

Mobile is the primary design priority.

Mobile pages should:

- Use a compact header.
- Use a mobile navigation menu.
- Keep important actions easy to reach.
- Use single-column layouts where appropriate.
- Make forms easy to complete.
- Use readable buttons and touch targets.
- Prevent horizontal overflow.
- Display cards in a vertical layout.

Authenticated mobile dashboards may use a bottom navigation bar for their most important sections.

## 3.4 Shared Layout Components

Build reusable components for:

- Public header.
- Authenticated header.
- Desktop sidebar.
- Mobile navigation.
- Footer.
- Page container.
- Breadcrumbs.
- Page title section.
- Search bar.
- Category cards.
- Service cards.
- Artisan cards.
- Business cards.
- Status badges.
- Empty states.
- Loading states.
- Error messages.
- Confirmation dialogs.
- Toast notifications.
- Pagination.
- Form fields.
- Image upload areas.

---

# 4. Public Website

## 4.1 Homepage

The homepage should immediately explain what HandyNG does.

Required sections:

1. Header and navigation.
2. Hero section.
3. Main service search.
4. Popular service categories.
5. Featured artisans.
6. How HandyNG works.
7. Why users should trust HandyNG.
8. Popular services around Jalingo.
9. Featured local businesses.
10. Employment opportunities.
11. Call-to-action section.
12. Footer.

### Hero Section

Suggested headline:

**Find Trusted Professionals. Get Things Done.**

Supporting text:

Discover skilled artisans, reliable services, local businesses, and job opportunities around you.

Primary action: Find a Service.

Secondary action: Become a Service Provider.

Include a prominent search field.

## 4.2 Service Discovery

The service discovery page should contain:

- Search input.
- Service category filters.
- Location filter.
- Price range filter where available.
- Availability filter where available.
- Verified provider filter.
- Service listing cards.
- Pagination or load more.

## 4.3 Category Page

Each category page should show:

- Category title.
- Short description.
- Relevant service providers.
- Available filters.
- Search within category.
- Empty state when no providers are available.

## 4.4 Artisan Public Profile

Each artisan profile should show:

- Profile photo.
- Business name.
- Artisan name.
- Verification status.
- Service categories.
- Location.
- Years of experience.
- Biography.
- Portfolio images.
- Customer reviews.
- Rating.
- Services offered.
- Request-service action.

Do not expose private verification documents or sensitive personal information.

## 4.5 Service Details

A service detail page should contain:

- Service title.
- Service images.
- Description.
- Artisan information.
- Location and service area.
- Price or pricing method.
- Reviews.
- Related services.
- Request-service button.

---

# 5. Authentication and Onboarding

## 5.1 Registration Page

Registration should be short and straightforward.

Fields:

- First name.
- Last name.
- Email address.
- Password.
- Confirm password if required.
- Terms and Privacy Policy acceptance.

The user should not be forced to choose a customer or artisan role during registration.

## 5.2 Login Page

Include:

- Email address.
- Password.
- Show/hide password.
- Remember-session behavior where supported.
- Forgot password.
- Register link.
- Clear validation messages.

## 5.3 Password Recovery

Design:

- Request password reset.
- Confirmation that a reset instruction was requested.
- Set new password.
- Successful reset state.

## 5.4 Onboarding

After registration, users should see a short onboarding experience.

Ask what they want to do on HandyNG:

- Find services.
- Offer professional services.
- Find a job.
- Hire workers.
- Promote or manage a business.

Users may select more than one capability.

Users should be able to skip onboarding and change their choices later.

## 5.5 Authentication States

Design clear states for:

- Logged out.
- Logged in.
- Session expired.
- Password recovery.
- Account restricted.
- Account pending verification.

When a protected action requires login, preserve the destination so users can continue after signing in.

---

# 6. Customer Dashboard

## 6.1 Dashboard Overview

The customer dashboard should provide a quick overview of activity.

Include:

- Welcome message.
- Search services.
- Recent service requests.
- Active jobs.
- Pending quotations.
- Completed jobs.
- Notifications.
- Recommended services.

## 6.2 Customer Navigation

Suggested sections:

- Overview.
- Find Services.
- My Requests.
- My Jobs.
- Payments.
- Messages or Conversations.
- Notifications.
- Reviews.
- Saved Artisans.
- My Profile.
- Settings.

## 6.3 Service Request Page

Customers should be able to:

- Describe the work required.
- Select a service category.
- Add location.
- Upload reference images.
- Submit a request.
- View submitted requests.
- Cancel eligible requests.

## 6.4 Quotation Page

Display:

- Artisan information.
- Proposed work.
- Price breakdown.
- Estimated duration.
- Additional conditions.
- Accept quotation.
- Decline quotation.
- Ask for clarification.

Acceptance must clearly explain the payment requirements before proceeding.

## 6.5 Job Tracking Page

Display a clear job timeline:

1. Request submitted.
2. Artisan assigned or accepted.
3. Quotation accepted.
4. Payment confirmed.
5. Work started.
6. Work in progress.
7. Completion submitted.
8. Customer confirmation.
9. Job completed.

Include dispute and support actions where applicable.

## 6.6 Payment History

Display:

- Transaction reference.
- Job or service description.
- Amount.
- Payment status.
- Date.
- Refund status where applicable.
- Receipt or transaction details.

Never display payment secrets or full card details.

---

# 7. Artisan Dashboard

## 7.1 Dashboard Overview

The artisan dashboard should show:

- Welcome message.
- Verification status.
- Profile completion.
- Active services.
- New service requests.
- Pending quotations.
- Active jobs.
- Completed jobs.
- Earnings summary.
- Notifications.

## 7.2 Artisan Navigation

Suggested sections:

- Overview.
- My Profile.
- Verification.
- My Services.
- Service Requests.
- Quotations.
- Active Jobs.
- Completed Jobs.
- Earnings and Payouts.
- Reviews.
- Availability.
- Notifications.
- Settings.

## 7.3 Artisan Profile Setup

Fields:

- Business or professional name.
- Biography.
- Profile image.
- Service categories.
- Experience.
- Location.
- Service radius.
- Portfolio images.
- Contact preferences.

## 7.4 Verification Page

Display:

- Verification explanation.
- Requirements.
- Document upload.
- Submission status.
- Submission date.
- Review feedback.
- Resubmission instructions when rejected.

Use distinct visual states:

- Not submitted.
- Pending review.
- Verified.
- Rejected.

Never imply that identity verification automatically proves professional skill.

## 7.5 Service Management

Artisans should be able to:

- Create a service.
- Edit a service.
- Upload service images.
- Set pricing information.
- Select service categories.
- Set service availability.
- Pause a service.
- View service performance.

Only eligible verified artisans should be allowed to publish services.

## 7.6 Quotations and Jobs

Artisans should be able to:

- Review service requests.
- Accept or decline requests.
- Send quotations.
- Update eligible job statuses.
- Submit completion evidence.
- Review completed jobs.

## 7.7 Earnings and Payouts

Display:

- Total earnings.
- Pending settlement.
- Available payout balance.
- Completed payouts.
- Payout history.
- Transaction references.

Explain payout status clearly.

Do not describe the platform as an escrow service unless the actual payment arrangement and legal requirements support that description.

---

# 8. Employment Module

## 8.1 Employment Landing Page

Provide two clear paths:

- Find a Job.
- Hire Workers.

## 8.2 Job Seeker Dashboard

Sections:

- Overview.
- My Profile.
- Browse Jobs.
- Saved Jobs.
- Applications.
- Application Status.
- Notifications.
- Settings.

## 8.3 Employer Dashboard

Sections:

- Overview.
- Employer Profile.
- Post a Vacancy.
- My Vacancies.
- Applications.
- Shortlisted Candidates.
- Hired Workers.
- Settings.

## 8.4 Job Listing Card

Show:

- Job title.
- Employer name.
- Location.
- Salary or payment range when provided.
- Employment type.
- Date posted.
- Application deadline.
- Application action.

## 8.5 Job Details Page

Include:

- Job description.
- Responsibilities.
- Requirements.
- Location.
- Compensation.
- Employer information.
- Application deadline.
- Apply button.

---

# 9. Business and Equipment Marketplace

## 9.1 Business Directory

The business directory should help users discover local stores, suppliers, and businesses.

Business cards should show:

- Business logo or image.
- Business name.
- Business category.
- Location.
- Short description.
- Contact or view-details action.
- Sponsored label when applicable.

## 9.2 Business Profile

Include:

- Business name.
- Logo.
- Cover image.
- Description.
- Business category.
- Location.
- Opening hours where supplied.
- Contact details.
- Products or equipment.
- Verification or trust information where applicable.

## 9.3 Equipment Listings

Support:

- Equipment for sale.
- Equipment for rent.
- Tools and work supplies.
- Equipment suppliers.

Listing details should include:

- Item name.
- Images.
- Description.
- Price or rental rate.
- Location.
- Availability.
- Seller information.
- Contact action.

## 9.4 Advertising

Business owners should have a clear advertising area.

Include:

- Available advertising packages.
- Campaign duration.
- Pricing.
- Placement description.
- Payment status.
- Campaign approval status.
- Campaign performance where available.

Sponsored listings must be clearly labeled.

---

# 10. Admin Dashboard

## 10.1 Admin Overview

Display:

- Total users.
- Customers.
- Artisans.
- Pending verification requests.
- Verified artisans.
- Rejected verification requests.
- Active services.
- Service requests.
- Active jobs.
- Payments.
- Payouts.
- Disputes.
- Job vacancies.
- Businesses.
- Advertising campaigns.
- Reports.

## 10.2 Admin Navigation

Suggested sections:

- Overview.
- Users.
- Artisan Verification.
- Services.
- Service Requests.
- Jobs.
- Payments.
- Payouts.
- Disputes and Refunds.
- Job Vacancies.
- Businesses.
- Equipment Listings.
- Advertising.
- Reports.
- Categories.
- Notifications.
- Legal Documents.
- Audit Logs.
- Settings.

## 10.3 Verification Management

Admin should be able to:

- View pending requests.
- Review submitted details.
- Open secure document links.
- Approve requests.
- Reject requests.
- Provide review notes.
- Review verification history.

## 10.4 Financial Management

Admin should be able to:

- View payment transactions.
- Review failed payments.
- View payout records.
- Review disputes.
- Track refunds.
- View platform commission reports.

Sensitive actions should require appropriate permissions and audit logging.

## 10.5 Advertising Management

Admin should be able to:

- Create advertising packages.
- Review campaign applications.
- Approve or reject campaigns.
- Set campaign start and end dates.
- Pause campaigns.
- Monitor campaign performance.

---

# 11. Notifications and Messaging

## 11.1 Notification Center

Include:

- Notification list.
- Read and unread states.
- Mark as read.
- Mark all as read.
- Notification preferences.

## 11.2 Notification Types

Examples:

- New service request.
- New quotation.
- Quotation accepted.
- Payment confirmed.
- Job started.
- Work completed.
- Dispute opened.
- Payout update.
- Verification update.
- New job vacancy.
- Application update.
- Advertising campaign update.

## 11.3 Messaging

If direct messaging is implemented, include:

- Conversation list.
- Message view.
- Message input.
- Timestamp.
- Read status where supported.
- Report or block controls.

Keep communication secure and prevent exposure of private information.

---

# 12. Payment and Financial User Experience

## 12.1 Customer Checkout

Before payment, display:

- Service or job description.
- Artisan details.
- Accepted quotation.
- Total amount.
- Platform fees where applicable.
- Payment method.
- Terms and payment explanation.

## 12.2 Payment Statuses

Design consistent status indicators:

- Awaiting payment.
- Processing.
- Successful.
- Failed.
- Refunded.
- Partially refunded.
- Disputed.
- Pending settlement.
- Paid out.

## 12.3 Payment Confirmation

Show:

- Successful payment message.
- Transaction reference.
- Amount paid.
- Related job.
- Next steps.

Do not rely on a browser redirect alone to determine successful payment. The backend must verify the payment provider's confirmation.

## 12.4 Dispute Interface

Include:

- Dispute reason.
- Description.
- Evidence uploads.
- Job details.
- Current dispute status.
- Admin resolution.
- Refund or payout outcome when available.

---

# 13. Reusable Components and Design Patterns

Build a consistent component library.

## 13.1 Buttons

Variants:

- Primary.
- Secondary.
- Outline.
- Ghost.
- Destructive.
- Disabled.
- Loading.

## 13.2 Cards

Variants:

- Service card.
- Artisan card.
- Business card.
- Job card.
- Statistic card.
- Request card.
- Notification card.

## 13.3 Status Badges

Use consistent colors and labels for:

- Pending.
- Approved.
- Rejected.
- Verified.
- Active.
- Completed.
- Cancelled.
- Failed.
- Disputed.

Always include readable text; do not communicate status through color alone.

## 13.4 Forms

Forms should include:

- Visible labels.
- Helpful descriptions.
- Required-field indicators.
- Validation messages.
- Clear submit actions.
- Loading states.
- Success and error feedback.

## 13.5 Empty States

Every major list page should have a useful empty state.

Examples:

- No service requests yet.
- No active jobs.
- No quotations received.
- No notifications.
- No job applications.
- No available services in this category.

Each empty state should explain what the user can do next.

## 13.6 Loading and Error States

Provide:

- Skeleton loading where useful.
- Clear error messages.
- Retry actions.
- Offline or connection feedback.
- Confirmation before destructive actions.

---

# 14. Accessibility and Usability

The design should:

- Use readable text contrast.
- Support keyboard navigation.
- Use clear focus states.
- Provide labels for inputs.
- Use descriptive button text.
- Provide alt text for meaningful images.
- Avoid color-only status communication.
- Respect reduced-motion preferences.
- Support screen readers.
- Use appropriately sized touch targets.

---

# 15. Frontend Architecture

## 15.1 Existing Technology

The existing project uses:

- Next.js frontend.
- TypeScript.
- Tailwind CSS.
- Express backend.
- Supabase authentication.
- Supabase database and storage.
- Existing API services.

The UI redesign should preserve existing authentication and API integrations unless a change is deliberately planned.

## 15.2 Component Organization

Suggested frontend organization:

```text
frontend/src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── customer/
│   ├── artisan/
│   ├── employment/
│   ├── business/
│   └── admin/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── shared/
│   ├── services/
│   ├── artisans/
│   ├── jobs/
│   └── business/
├── features/
│   ├── auth/
│   ├── onboarding/
│   ├── customer/
│   ├── artisan/
│   ├── verification/
│   ├── employment/
│   ├── payments/
│   ├── advertising/
│   └── admin/
├── hooks/
├── lib/
├── services/
├── types/
└── styles/
```

This is a proposed organization. Inspect the existing project before moving files or changing routes.

## 15.3 Data and API Integration

- Use existing API services where possible.
- Keep API calls outside presentation components.
- Use typed request and response models.
- Provide loading and error states.
- Protect private routes.
- Enforce permissions on the backend.
- Never treat frontend visibility as authorization.

## 15.4 Image Handling

Use optimized images.

Image requirements:

- Consistent aspect ratios.
- Appropriate cropping.
- Lazy loading where useful.
- Clear placeholders.
- Responsive image sizes.
- No stretched images.

Use realistic, locally relevant imagery that represents Nigerian artisans, customers, businesses, and workplaces respectfully.

---

# 16. Google AI Studio UI Design Workflow

Google AI Studio will be used to generate and refine the frontend visual design.

## 16.1 Design Scope

The design process should cover the complete HandyNG experience, not only the homepage.

Required areas:

1. Public website.
2. Registration and login.
3. Onboarding.
4. Customer dashboard.
5. Artisan dashboard.
6. Verification.
7. Service management.
8. Requests and quotations.
9. Job tracking.
10. Payment screens.
11. Employment module.
12. Business directory.
13. Equipment marketplace.
14. Advertising.
15. Notifications.
16. Admin dashboard.
17. Profile and settings.

## 16.2 Design Generation Rules

The generated design must:

- Follow the HandyNG color palette.
- Be mobile-first.
- Use reusable components.
- Maintain consistent navigation.
- Include realistic sample content.
- Include loading, empty, error, and success states.
- Avoid unnecessary visual complexity.
- Use accessible typography and contrast.
- Avoid changing existing backend behavior.
- Avoid replacing Supabase authentication with mock authentication.

## 16.3 Design Review

Before implementation:

- Review every major page.
- Check desktop and mobile layouts.
- Check navigation consistency.
- Check forms and validation.
- Check user journeys.
- Check all dashboard sections.
- Identify missing pages.
- Confirm the design matches the master product specification.

Generated UI is a design and frontend starting point. It must be integrated carefully into the existing codebase.

---

# 17. Main User Journeys

## 17.1 Customer Journey

Homepage → Search → Service Details → Artisan Profile → Login/Register → Service Request → Quotation → Accept → Payment → Job Tracking → Completion Confirmation → Review.

## 17.2 Artisan Journey

Homepage → Register → Onboarding → Artisan Setup → Verification Submission → Admin Review → Verification Approval → Create Services → Receive Requests → Send Quotations → Complete Work → Receive Eligible Payout.

## 17.3 Job Seeker Journey

Homepage → Employment → Browse Jobs → Job Details → Register/Login → Complete Profile → Apply → Track Application.

## 17.4 Employer Journey

Homepage → Hire Workers → Register/Login → Employer Setup → Post Vacancy → Review Applications → Shortlist → Hire.

## 17.5 Business Advertising Journey

Business Directory → Promote Business → Register/Login → Business Setup → Choose Advertising Package → Submit Campaign → Payment → Admin Review → Campaign Publication → Performance Tracking.

---

# 18. Design Implementation Phases

## Phase 1 — Design Foundation

- Confirm brand identity.
- Confirm colors and typography.
- Create reusable UI components.
- Establish responsive layout rules.
- Create public header and footer.

## Phase 2 — Public Website

- Homepage.
- Service discovery.
- Category pages.
- Artisan profiles.
- Service details.
- Business directory.

## Phase 3 — Authentication

- Registration.
- Login.
- Password recovery.
- Onboarding.
- Session-expired pages.

## Phase 4 — Customer Experience

- Customer dashboard.
- Requests.
- Quotations.
- Job tracking.
- Payments.
- Reviews.

## Phase 5 — Artisan Experience

- Artisan dashboard.
- Profile setup.
- Verification.
- Service management.
- Quotations.
- Jobs.
- Earnings.

## Phase 6 — Employment

- Employment landing page.
- Job listings.
- Job details.
- Job seeker dashboard.
- Employer dashboard.
- Applications.

## Phase 7 — Business and Equipment

- Business profiles.
- Equipment listings.
- Business management.
- Advertising pages.

## Phase 8 — Admin

- Admin dashboard.
- Verification management.
- User management.
- Job and service management.
- Financial management.
- Advertising management.
- Reports.

## Phase 9 — Final UI Review

- Responsive testing.
- Accessibility review.
- Navigation review.
- Form validation review.
- Empty and error state review.
- Visual consistency review.

---

# 19. Design Acceptance Criteria

The design is ready for frontend implementation when:

1. All major product areas have been designed.
2. Public and authenticated navigation are defined.
3. Customer and artisan dashboards are complete.
4. Employment journeys are covered.
5. Business and advertising journeys are covered.
6. Admin screens are covered.
7. Payment and dispute screens are covered.
8. Mobile and desktop layouts are reviewed.
9. Reusable components are identified.
10. All important user journeys are documented.
11. The design follows the approved brand palette.
12. The design can be integrated with the existing Next.js project.

---

# 20. Important Implementation Rules

- Do not delete existing working features during the redesign.
- Do not replace real authentication with temporary mock authentication.
- Do not invent backend functionality that has not been implemented.
- Do not expose private user or verification information.
- Do not trust frontend permissions.
- Do not display fake payment success.
- Do not claim an artisan is verified without backend confirmation.
- Do not make advertising or payment prices final until approved.
- Do not create unnecessary duplicate pages.
- Keep the interface responsive and lightweight.
- Review the existing project structure before changing files.
- Build and test features in manageable phases.

**End of Product Design Specification**
