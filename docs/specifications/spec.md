# HandyNG — Master Product Specification

**Document:** Product Requirements Specification  
**Version:** 2.0  
**Status:** Product planning and requirements definition  
**Product:** HandyNG  
**Tagline:** Connecting You to Trusted Hands  
**Initial launch market:** Taraba State, Nigeria  
**Initial launch focus:** Jalingo and surrounding communities

---

# 1. Product Overview

## 1.1 Introduction

HandyNG is a Nigerian digital services marketplace designed to connect customers with trusted artisans, skilled workers, local businesses, employers and service providers.

The platform allows people to discover services, hire professionals, offer their skills, find employment, recruit workers, discover stores and equipment, and promote businesses.

HandyNG aims to make finding reliable services easier while creating opportunities for artisans, job seekers, local businesses and entrepreneurs.

The initial launch will focus on Taraba State, beginning with Jalingo, with the architecture designed to support expansion across Nigeria.

## 1.2 Product Vision

To become a trusted Nigerian platform where people can find skilled workers, access reliable services, discover business opportunities and grow their livelihoods.

## 1.3 Product Mission

- Connect customers with capable and trustworthy service providers.
- Help artisans establish a professional digital presence.
- Make hiring and service transactions more transparent.
- Help job seekers discover employment opportunities.
- Help employers find suitable workers.
- Help local stores reach customers and artisans.
- Create additional revenue opportunities through business advertising and marketplace services.

## 1.4 Product Principles

HandyNG SHALL prioritize:

1. Trust and transparency.
2. Simple registration and onboarding.
3. Affordable services and fair marketplace fees.
4. Security and privacy.
5. Reliable communication and notifications.
6. Mobile-first accessibility.
7. Clear payment and dispute procedures.
8. Opportunities for individuals and small businesses.
9. Honest verification and advertising practices.
10. A scalable architecture that supports expansion.

---

# 2. User Accounts and Capabilities

## 2.1 Flexible Account System

HandyNG SHALL support one account with multiple capabilities.

Users SHALL NOT be forced to permanently select only one account type during registration.

A user may activate multiple capabilities and change their participation as their needs evolve.

The supported capabilities are:

### Customer

A customer can:

- Discover services and artisans.
- View public artisan profiles.
- Submit service requests.
- Receive and compare quotations.
- Accept a quotation.
- Pay for services.
- Track job progress.
- Confirm job completion.
- Submit reviews.
- Open disputes.
- View payment history.

### Artisan / Service Provider

An artisan can:

- Create a professional artisan profile.
- Select service categories.
- Describe skills and experience.
- Upload portfolio images and work samples.
- Submit verification documents.
- Manage verification status.
- Create and manage service listings.
- Receive customer requests.
- Send quotations.
- Accept or decline jobs.
- Update job progress.
- Submit completion evidence.
- View earnings and payout history.
- Manage payout account information.

Artisans SHALL NOT publish public service listings until the required verification approval has been granted.

### Job Seeker

A job seeker can:

- Create an employment profile.
- Add skills and experience.
- Discover vacancies.
- Search by location and job category.
- Save vacancies.
- Submit applications.
- Track application status.
- Receive recruitment notifications.

### Employer / Recruiter

An employer can be an individual, shop owner, business or organization.

An employer can:

- Create an employer profile.
- Publish vacancies.
- Describe job responsibilities.
- Specify location and compensation where applicable.
- Review applications.
- Contact applicants.
- Update vacancy status.
- Manage recruitment activities.

A user SHALL be allowed to use the employer capability without being required to register a formally incorporated company.

## 2.2 Capability Management

Users SHALL be able to activate or deactivate available capabilities through account settings.

Capability selection SHALL be optional during initial onboarding.

Existing user accounts SHALL be preserved when the capability system is introduced.

The existing customer, artisan and admin role system SHALL remain backward compatible during migration.

The admin role SHALL remain protected and SHALL never be selectable by ordinary users.

---

# 3. Registration, Authentication and Onboarding

## 3.1 Registration

Registration SHALL be short and straightforward.

Required registration information:

- First name.
- Last name.
- Email address.
- Password.
- Acceptance of required legal documents.

Password confirmation may be included in the interface.

Users SHALL NOT be required to choose customer or artisan during registration.

## 3.2 Email Confirmation

Mandatory email confirmation SHALL NOT be part of the intended normal registration experience, subject to the configured authentication provider's supported settings.

When registration succeeds and confirmation is disabled, the user SHALL retain their authenticated session and continue to onboarding.

The application SHALL NOT unnecessarily sign the user out after successful registration.

If email confirmation is required by the authentication provider, the application SHALL clearly explain the next step rather than falsely reporting successful login.

## 3.3 Login

Users SHALL be able to log in using their registered credentials.

Protected pages SHALL require authentication.

After three days from the last successful login, users SHALL be required to authenticate again.

Routine token refreshes SHALL NOT reset the three-day authentication period.

The session policy SHALL be enforced by both the frontend and backend where appropriate.

## 3.4 Onboarding

After registration, users SHALL be able to:

- Complete basic profile information.
- Select one or more capabilities.
- Skip optional capability selection.
- Continue to explore the marketplace.
- Activate additional capabilities later.

Onboarding SHALL be short and shall not require unnecessary information.

## 3.5 Account Settings

Users SHALL be able to manage:

- Personal information.
- Profile photo.
- Active capabilities.
- Password and security settings.
- Notification preferences.
- Legal document acceptance history.
- Account deactivation or deletion requests.

---

# 4. Public Website and Service Discovery

## 4.1 Homepage

The homepage SHALL communicate the purpose of HandyNG clearly.

It SHALL include:

- Main navigation.
- Hero section and service search.
- Popular service categories.
- Featured artisans.
- Recommended services.
- How HandyNG works.
- Featured local businesses.
- Selected equipment and tools.
- Job opportunity previews.
- Business advertising section.
- Trust and safety information.
- Footer with legal and contact links.

## 4.2 Public Browsing

Visitors SHALL be allowed to explore:

- Service categories.
- Public service previews.
- Public artisan profiles.
- Public business listings.
- Public equipment listings.
- Public job vacancy previews.

Full contact information, private job details, service requests and protected actions SHALL require authentication where appropriate.

If a visitor attempts a protected action, the application SHALL redirect them to login or registration and preserve their intended destination.

## 4.3 Service Categories

The marketplace SHALL support categories such as:

- Plumbing.
- Electrical services.
- AC and refrigeration.
- Generator repairs.
- Appliance repairs.
- Carpentry.
- Painting.
- Welding and fabrication.
- Barbing and hair services.
- Cleaning.
- Masonry and construction.
- Tiling.
- Furniture making.
- Vehicle repairs.
- Computer and phone repairs.
- Other approved local services.

Administrators SHALL be able to create, update, activate and deactivate categories.

## 4.4 Search and Discovery

Users SHALL be able to search and filter services using:

- Service category.
- Location.
- Artisan name.
- Service description.
- Price range where available.
- Verification status.
- Ratings where available.

Location-based discovery SHALL initially prioritize Taraba State.

The platform SHALL be designed to support additional states and cities.

---

# 5. Artisan Profiles and Verification

## 5.1 Artisan Profiles

Artisans SHALL be able to create professional profiles containing:

- Business or professional name.
- Profile photograph or business logo.
- Biography.
- Skills.
- Years of experience.
- Service categories.
- Location.
- Service coverage area.
- Portfolio images.
- Availability information.
- Contact or communication options.

## 5.2 Verification Process

Artisans SHALL submit the information and documents required by HandyNG's verification policy.

The verification process SHALL support:

1. Application not submitted.
2. Application submitted.
3. Pending administrative review.
4. Approved.
5. Rejected.
6. Resubmission where permitted.

Verification SHALL distinguish identity checks from skill assessments.

Identity verification SHALL NOT automatically be described as proof of professional competence or guaranteed workmanship.

## 5.3 Verification Security

- Verification documents SHALL be stored privately.
- Public visitors SHALL NOT access private identity documents.
- Only authorized backend operations and administrators SHALL access protected documents.
- Signed document URLs SHALL expire.
- File type, size and content validation SHALL be enforced.
- Administrative decisions SHALL be recorded.

## 5.4 Artisan Publication Rules

Only approved artisans SHALL be allowed to publish public service listings.

Administrators SHALL be able to suspend or restrict listings when policy violations are identified.

---

# 6. Service Requests, Quotations and Job Management

## 6.1 Service Requests

Customers SHALL be able to submit service requests containing:

- Requested service.
- Description of the problem or work.
- Location.
- Preferred date or time.
- Optional photographs.
- Additional instructions.

A service request SHALL be associated with the customer and relevant artisan or marketplace category.

## 6.2 Quotations

Artisans SHALL be able to submit quotations containing:

- Proposed price.
- Work description.
- Labour costs.
- Materials costs where applicable.
- Additional charges.
- Estimated completion time.
- Quotation validity period.
- Terms or special conditions.

Customers SHALL be able to accept or decline quotations.

A quotation SHALL NOT become an accepted job until the customer explicitly accepts it.

Changes to an accepted quotation SHALL require customer approval.

## 6.3 Job Lifecycle

The intended job lifecycle SHALL support:

- Request submitted.
- Quotation pending.
- Quotation accepted.
- Payment pending.
- Payment confirmed.
- Job scheduled.
- Job in progress.
- Completion submitted.
- Customer confirmation pending.
- Completed.
- Cancelled.
- Disputed.

The system SHALL maintain a clear history of status changes.

## 6.4 Job Completion

Artisans SHALL be able to submit a completion notification containing relevant details and optional photographs.

Customers SHALL be able to:

- Confirm completion.
- Report an incomplete or unsatisfactory job.
- Request clarification or correction.
- Open a dispute.

A customer confirmation SHALL be recorded with the authenticated user, timestamp and associated job.

The system SHALL NOT release an artisan payout solely because the frontend reports that a customer clicked a confirmation button.

---

# 7. Payments, Commissions, Refunds and Payouts

## 7.1 Payment Objectives

HandyNG SHALL support secure payments for marketplace services and other paid platform features.

Payment processing SHALL initially target Nigerian payment methods supported by the selected provider.

Potential providers include Paystack and Flutterwave.

The final provider SHALL be selected after reviewing:

- Business eligibility.
- Transaction charges.
- Supported payment methods.
- Marketplace settlement arrangements.
- Transfer and payout capabilities.
- Webhook security.
- Refund support.
- Settlement timing.
- Applicable regulatory requirements.

## 7.2 Customer Payment Workflow

The intended workflow is:

1. Customer submits a service request.
2. Artisan submits a quotation.
3. Customer accepts the quotation.
4. Backend initializes payment.
5. Customer completes payment through the gateway.
6. Backend verifies the transaction.
7. Payment is associated with the accepted job.
8. Artisan receives confirmation that payment has been verified.
9. Artisan performs the work.
10. Artisan submits completion.
11. Customer confirms completion or opens a dispute.
12. The approved settlement process releases the artisan's payout.

## 7.3 Delayed Settlement

HandyNG's preferred model is delayed release of artisan earnings until the job completion process is satisfied.

However, HandyNG SHALL NOT independently represent itself as a licensed escrow or deposit-taking institution.

Before implementing delayed settlement, HandyNG SHALL obtain confirmation from the selected licensed payment provider that its proposed marketplace settlement arrangement is supported and legally appropriate.

The implementation SHALL use provider-approved settlement, split-payment, transfer or other permitted mechanisms.

The system SHALL NOT assume that ordinary payment collection or automatic split settlement provides escrow functionality.

## 7.4 Payment Records

The database SHALL maintain transaction records containing, as appropriate:

- Internal transaction ID.
- Customer ID.
- Artisan ID.
- Job ID.
- Gateway name.
- Gateway transaction reference.
- Gross amount.
- Currency.
- Platform commission.
- Gateway charges where applicable.
- Artisan payable amount.
- Payment status.
- Verification timestamp.
- Refund information.
- Relevant metadata.

Sensitive payment credentials SHALL NOT be stored in ordinary application tables.

## 7.5 Payment Statuses

The payment system SHALL support statuses such as:

- Pending.
- Successful.
- Failed.
- Awaiting settlement.
- Release pending.
- Released.
- Partially refunded.
- Refunded.
- Disputed.
- Cancelled.

Payout records SHALL have their own independent status lifecycle.

## 7.6 Platform Commission

HandyNG SHALL support configurable service commission rates.

An initial planning example is an 8% platform commission, subject to business validation.

Commission SHALL be calculated and recorded transparently.

The system SHALL support future adjustments to rates without rewriting historical transactions.

## 7.7 Payouts

Artisans SHALL be able to register and manage eligible payout account information through secure procedures.

The platform SHALL support:

- Payout eligibility checks.
- Beneficiary verification where supported.
- Payout initiation.
- Payout status tracking.
- Failed payout handling.
- Payout history.
- Administrative review where required.

Payouts SHALL be idempotent to prevent duplicate transfers.

## 7.8 Disputes and Refunds

Customers SHALL be able to dispute a job before payout release.

Dispute reasons may include:

- Work not completed.
- Work differs significantly from the accepted quotation.
- Poor or incomplete workmanship.
- Artisan did not attend.
- Unauthorized additional charges.
- Other documented concerns.

Administrators SHALL be able to investigate disputes, record evidence, communicate decisions and initiate permitted refunds or payout actions.

Refunds SHALL be processed through supported provider mechanisms and recorded.

## 7.9 Payment Security

The payment implementation SHALL:

- Keep gateway secret keys on the backend.
- Verify payments server-side.
- Validate webhook signatures.
- Use idempotency protection.
- Prevent duplicate payment and payout processing.
- Maintain transaction audit logs.
- Avoid trusting browser payment-success messages.
- Protect payment APIs with authentication and authorization.
- Record relevant administrative actions.

---

# 8. Business Directory, Stores and Equipment Marketplace

## 8.1 Purpose

HandyNG SHALL provide a business discovery section where customers and artisans can discover local stores, suppliers, equipment providers and relevant service businesses.

This section SHALL create opportunities for businesses to reach local customers and for artisans to find the tools and materials they need.

## 8.2 Business Profiles

Business profiles SHALL support:

- Business name.
- Logo.
- Description.
- Business category.
- Location.
- Operating hours.
- Contact details.
- Photographs.
- Store address.
- Website or social media links where available.
- Verification or approval status.

Businesses may include registered companies, shops, individual suppliers and small local businesses.

## 8.3 Equipment and Tools

The platform SHALL support listings for relevant products and equipment, such as:

- Power tools.
- Electrical supplies.
- Plumbing materials.
- Carpentry equipment.
- Welding equipment.
- AC and refrigeration parts.
- Construction materials.
- Cleaning equipment.
- Safety equipment.
- Rental equipment.

Listings SHALL support descriptions, photographs, prices where supplied, availability and business ownership.

The initial equipment marketplace SHALL support business discovery and enquiries.

Direct online purchasing, inventory management and order fulfilment SHALL be implemented only after their operational requirements are defined.

## 8.4 Business Listing Approval

Administrators SHALL be able to review, approve, reject, suspend and remove business listings.

Users SHALL be able to report suspicious listings.

---

# 9. Business Advertising and Promotions

## 9.1 Advertising Purpose

HandyNG SHALL provide paid advertising opportunities for stores, suppliers, equipment providers and other legitimate businesses.

Advertising SHALL be a separate revenue stream from service commissions.

## 9.2 Advertising Packages

Administrators SHALL be able to configure advertising packages.

Possible packages include:

- Basic business listing.
- Featured business listing.
- Homepage promotion.
- Category sponsorship.
- Time-limited promotional campaigns.

Package pricing and durations SHALL be configurable.

Example planning prices may be tested during business validation but SHALL NOT be treated as final commercial rates.

## 9.3 Advertising Workflow

1. Business submits an advertising request.
2. Business provides advertisement details and images.
3. Administrator reviews the submission.
4. Business selects an available package.
5. Payment is initiated and verified.
6. Advertisement is approved and published.
7. Campaign remains active for its configured period.
8. Campaign expires or is renewed.

## 9.4 Advertising Management

Administrators SHALL be able to:

- Create packages.
- Set prices and durations.
- Review submissions.
- Approve or reject campaigns.
- Create campaigns on behalf of businesses.
- Feature selected businesses.
- Pause or end campaigns.
- Manage campaign placements.
- Review impressions and clicks.
- View advertising revenue.

Businesses SHALL be able to manage their submissions, payments and campaign status.

## 9.5 Advertising Integrity

Paid placement SHALL be clearly identified as sponsored or promoted content.

Advertisers SHALL NOT be allowed to impersonate HandyNG or falsely claim verification.

HandyNG SHALL reserve the right to reject misleading, prohibited or fraudulent advertisements.

---

# 10. Employment and Recruitment Marketplace

## 10.1 Job Vacancies

Employers SHALL be able to publish vacancies containing:

- Job title.
- Job category.
- Job description.
- Required skills.
- Location.
- Employment type.
- Compensation where applicable.
- Application instructions.
- Closing date.
- Employer details.

The platform SHALL support opportunities from individual shop owners and small businesses as well as larger organizations.

## 10.2 Job Applications

Job seekers SHALL be able to:

- Browse vacancies.
- View job details.
- Submit applications.
- Provide relevant experience and skills.
- Attach a CV or supporting information where supported.
- Track application status.

## 10.3 Employer Management

Employers SHALL be able to:

- Create and manage vacancies.
- Review applications.
- Update applicant status.
- Close vacancies.
- Manage their recruitment profile.

## 10.4 Employment Safety

Vacancies SHALL be subject to moderation and reporting.

HandyNG SHALL prohibit fraudulent recruitment advertisements, misleading job offers and advertisements requesting inappropriate upfront payments.

Job applications SHALL remain separate from service requests and artisan jobs.

---

# 11. Notifications and Communication

## 11.1 Notification System

HandyNG SHALL provide notifications for important account and marketplace events.

Notification channels may include:

- In-app notifications.
- Browser and device push notifications.
- Email notifications.

Push notifications SHALL be designed to work when the application is not actively open, subject to browser permissions and supported device capabilities.

## 11.2 Notification Events

Examples include:

- New service request.
- New quotation.
- Quotation accepted or declined.
- Payment confirmation.
- Job status update.
- Completion submitted.
- Customer confirmation.
- Dispute opened or updated.
- Payout initiated or completed.
- Verification approved or rejected.
- New job vacancy.
- Job application update.
- Advertising campaign approval or expiry.

## 11.3 User Preferences

Users SHALL be able to configure supported notification preferences.

Important security and transaction notifications SHALL remain subject to applicable platform requirements.

## 11.4 Communication

The platform SHALL provide appropriate communication between customers, artisans and employers.

Any messaging feature SHALL include abuse prevention, reporting and privacy protections.

---

# 12. Reviews, Ratings and Reports

## 12.1 Reviews

Customers SHALL be able to review eligible completed jobs.

Reviews SHALL be associated with the relevant job and artisan.

The system SHALL prevent duplicate reviews for the same eligible transaction.

## 12.2 Ratings

Artisan ratings SHALL be calculated from eligible reviews.

Administrators SHALL be able to investigate abusive, fraudulent or inappropriate reviews.

## 12.3 Reports

Users SHALL be able to report:

- Suspicious artisans.
- Fraudulent businesses.
- Misleading advertisements.
- Fake vacancies.
- Abusive behaviour.
- Inappropriate content.
- Other platform policy violations.

Administrators SHALL have tools to investigate reports and record decisions.

---

# 13. Administrator Dashboard

## 13.1 Overview

The administrator dashboard SHALL provide an overview of HandyNG operations.

It SHALL support:

- Total registered users.
- Active artisans.
- Pending verification applications.
- Service requests.
- Active jobs.
- Completed jobs.
- Payment activity.
- Payout activity.
- Open disputes.
- Business listings.
- Advertising campaigns.
- Job vacancies.
- Reports and moderation activity.

## 13.2 User Management

Administrators SHALL be able to review users, manage permitted account restrictions and investigate reported activity.

Administrative access SHALL be protected and SHALL NOT be self-assigned by ordinary users.

## 13.3 Artisan Management

Administrators SHALL be able to:

- Review verification applications.
- Inspect authorized verification documents.
- Approve or reject applications.
- Record administrative notes.
- Suspend or restrict artisans where justified.
- Review artisan listings and reports.

## 13.4 Payment Management

Administrators SHALL be able to:

- View transactions.
- Review payment statuses.
- Review payout records.
- Investigate payment failures.
- Review disputes.
- Initiate permitted administrative actions.
- View commission records.
- Export financial reports where supported.

Administrators SHALL NOT be able to mark a gateway transaction as successful merely by changing a frontend status.

## 13.5 Content and Advertising Management

Administrators SHALL manage:

- Service categories.
- Service listings.
- Business profiles.
- Equipment listings.
- Advertising packages.
- Campaign approvals.
- Job vacancy moderation.
- Reports and complaints.

## 13.6 Audit Logs

Sensitive administrative actions SHALL be recorded with:

- Administrator identity.
- Action performed.
- Affected record.
- Timestamp.
- Relevant reason or notes.

---

# 14. Legal, Trust and Safety Requirements

## 14.1 Legal Documents

HandyNG SHALL provide:

- Terms and Conditions.
- Privacy Policy.
- Community Guidelines.
- Anti-Scam Policy.
- Payment and Refund Policy.
- Artisan Verification Policy.
- Advertising Policy.

Legal documents SHALL be versioned.

The system SHALL record user acceptance with the user ID, document version and timestamp.

Materially changed legal documents may require renewed acceptance.

Legal documents SHALL be reviewed by qualified Nigerian legal professionals before public launch.

## 14.2 Privacy

HandyNG SHALL collect only information required for its operations.

Private identity documents, sensitive account information and protected user records SHALL NOT be exposed publicly.

The platform SHALL provide appropriate account and data-management procedures.

## 14.3 Fraud Prevention

The platform SHALL implement suitable controls against:

- Fake artisan accounts.
- Fraudulent service listings.
- Fake job advertisements.
- Fake business advertisements.
- Unauthorized payment status changes.
- Duplicate payouts.
- Fake reviews.
- Abusive users.

## 14.4 Nigerian Compliance

HandyNG SHALL review applicable Nigerian data protection, consumer protection, electronic payment, tax and other relevant legal requirements.

Payment collection, custody, settlement and payout arrangements SHALL be reviewed with the selected licensed payment provider and qualified legal advisers.

---

# 15. UI/UX and Design Requirements

## 15.1 Visual Identity

HandyNG SHALL use a professional, welcoming and trustworthy visual identity.

Preferred colour palette:

- Primary forest green: `#245C43`
- Background: `#F5F6F3`
- White: `#FFFFFF`
- Main text: `#252B28`
- Secondary text: `#858B86`

The interface SHALL prioritize readability and usability.

Avoid excessive gradients, neon colours, unnecessary glass effects and distracting animations.

## 15.2 Responsive Design

All public and authenticated pages SHALL work across:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop screens.

The application SHALL avoid horizontal overflow, crowded layouts and inaccessible controls.

## 15.3 Image Requirements

Service categories SHALL use appropriate illustrative photographs.

Artisan profiles SHALL use profile images and portfolio images supplied by the actual artisan.

Business listings SHALL use relevant business and product images.

Illustrative sample images SHALL NOT be represented as evidence of an artisan's real work.

Images SHALL have appropriate licensing or usage permission.

## 15.4 Accessibility

The application SHALL aim for accessible navigation, readable contrast, meaningful image descriptions, keyboard usability and clear form feedback.

## 15.5 User Experience

The interface SHALL provide:

- Clear navigation.
- Simple forms.
- Helpful empty states.
- Loading indicators.
- Success and error feedback.
- Confirmation for important actions.
- Consistent page layouts.
- Clear status labels.
- Mobile-friendly dashboards.

---

# 16. Technical Architecture and Implementation Requirements

## 16.1 Existing Architecture

The current application uses:

- Next.js and React for the frontend.
- TypeScript.
- Tailwind CSS.
- Node.js and Express for backend APIs.
- Supabase PostgreSQL for data storage.
- Supabase Auth for authentication.
- Supabase Storage for file storage.

The existing architecture SHALL be preserved unless a documented technical decision justifies a change.

## 16.2 Backend Responsibilities

The backend SHALL handle:

- Authentication and authorization checks.
- Protected business operations.
- Service request processing.
- Quotations and job management.
- Payment initialization and verification.
- Webhook processing.
- Commission calculations.
- Payout operations.
- Verification document handling.
- Advertising payments and campaigns.
- Notification delivery.
- Administrative operations.

## 16.3 Database Requirements

The database SHALL maintain appropriate relationships, constraints, indexes, permissions and Row-Level Security policies.

Potential additional data entities include:

- Account capabilities.
- Employer profiles.
- Job seeker profiles.
- Job vacancies.
- Job applications.
- Job quotations.
- Job completion records.
- Payments.
- Payment transactions.
- Payouts.
- Payment disputes.
- Business profiles.
- Equipment listings.
- Advertising packages.
- Advertising campaigns.
- Advertising transactions.
- Notifications.
- Push subscriptions.
- Legal documents.
- User legal acceptances.
- Reports.
- Administrative audit logs.

These are proposed entities, not confirmation that the tables already exist.

The existing database SHALL be audited before creating migrations.

## 16.4 API Requirements

APIs SHALL:

- Validate incoming data.
- Authenticate protected requests.
- Enforce authorization.
- Return consistent response structures.
- Handle expected errors safely.
- Protect against unauthorized record access.
- Use appropriate rate limits.
- Avoid exposing private credentials or documents.

## 16.5 File Storage

Private documents SHALL use private storage buckets.

Public images SHALL use appropriately configured public or controlled image delivery.

File uploads SHALL enforce allowed types, size limits and validation.

---

# 17. Development Roadmap

The project SHALL be developed in controlled phases.

### Phase 1 — Product specification and UI/UX

- Complete product requirements.
- Update technical design documentation.
- Define user journeys.
- Design all major application pages.
- Establish reusable UI components.
- Prepare realistic illustrative images.
- Review responsive layouts.

### Phase 2 — Existing foundation audit and stabilization

- Review authentication.
- Review existing profiles and artisan records.
- Review database migrations and RLS.
- Verify service APIs.
- Verify existing artisan verification workflow.
- Resolve frontend and backend issues.
- Preserve existing user data.

### Phase 3 — Flexible capabilities and onboarding

- Introduce account capabilities.
- Preserve existing roles and accounts.
- Implement onboarding.
- Add capability management.
- Update authorization policies.

### Phase 4 — Profiles and service marketplace

- Complete customer and artisan profiles.
- Improve service discovery.
- Improve categories and search.
- Complete service listing management.
- Add location-based discovery.

### Phase 5 — Requests, quotations and job management

- Implement quotations.
- Implement quotation acceptance.
- Introduce structured job lifecycle.
- Implement job progress updates.
- Implement completion evidence.
- Implement customer confirmation.

### Phase 6 — Payment system

- Select an eligible payment provider.
- Confirm approved settlement arrangements.
- Implement payment records.
- Implement payment initialization.
- Implement server-side verification.
- Implement webhooks.
- Implement commissions.
- Implement refunds and payment failure handling.

### Phase 7 — Disputes and artisan payouts

- Implement dispute records.
- Implement administrative dispute review.
- Implement payout eligibility.
- Implement approved payout processing.
- Implement payout history.
- Add financial audit records.

### Phase 8 — Employment and recruitment

- Implement employer profiles.
- Implement job seeker profiles.
- Implement vacancies.
- Implement applications.
- Implement application management.
- Add recruitment moderation.

### Phase 9 — Business directory and equipment marketplace

- Implement business profiles.
- Implement store listings.
- Implement equipment and tool listings.
- Implement business approval.
- Implement enquiries and contact workflows.

### Phase 10 — Advertising and promotions

- Implement advertising packages.
- Implement campaign submissions.
- Implement advertising payment.
- Implement campaign approvals.
- Implement promotion placements.
- Implement campaign analytics.

### Phase 11 — Notifications and communication

- Implement in-app notifications.
- Implement email notifications.
- Implement push notification infrastructure.
- Implement notification preferences.
- Add relevant communication workflows.

### Phase 12 — Reviews, reports and moderation

- Complete customer reviews.
- Improve rating calculations.
- Implement reporting workflows.
- Implement moderation tools.
- Add abuse-prevention measures.

### Phase 13 — Administrator dashboard

- Complete user management.
- Complete artisan management.
- Complete payment management.
- Complete dispute management.
- Complete business and advertising management.
- Complete recruitment management.
- Add administrative analytics and audit logs.

### Phase 14 — Security, testing and quality assurance

- Review authentication and authorization.
- Review RLS policies.
- Test payment and webhook security.
- Test file storage access.
- Test customer and artisan workflows.
- Test admin permissions.
- Test mobile responsiveness.
- Test failure and recovery scenarios.
- Perform performance and accessibility checks.

### Phase 15 — Deployment and launch

- Configure production environment.
- Configure production Supabase.
- Configure payment provider production credentials.
- Configure domain and HTTPS.
- Configure monitoring and backups.
- Complete legal and operational reviews.
- Run final acceptance tests.
- Launch initially in Taraba State.
- Monitor operations and improve based on feedback.

---

# 18. Acceptance and Completion Principles

A feature SHALL NOT be marked complete merely because its user interface exists.

A feature is considered complete only when:

1. Its requirements are documented.
2. Its UI is implemented where applicable.
3. Its backend logic is implemented where required.
4. Its database requirements are satisfied.
5. Authorization and security are enforced.
6. Relevant error and success scenarios are handled.
7. It has been tested.
8. Its integration with related features works.

Payment features SHALL additionally pass appropriate provider sandbox testing and settlement workflow validation before production use.

---

# 19. Current Project Status

The following reflects the known development position at the time this document was prepared. It is not a substitute for a fresh repository and database audit.

## Existing implementation

- Next.js frontend and Express backend.
- Supabase authentication and database integration.
- Customer and artisan role support.
- Artisan profiles.
- Service categories and service listings.
- Service request functionality.
- Artisan verification submission and review APIs.
- Private verification document storage.
- Administrative verification interface.
- Verification permission hardening.
- Frontend and backend TypeScript checks.
- Successful frontend production build as of 2 December 2026.

## Planned or requiring further implementation

- Flexible multi-capability accounts.
- Complete onboarding experience.
- Full quotation and job lifecycle.
- Payment gateway integration.
- Provider-approved delayed settlement.
- Artisan payouts.
- Payment disputes and refunds.
- Employer and job seeker capabilities.
- Job vacancy and application management.
- Business directory.
- Equipment and tool marketplace.
- Paid advertising.
- Push notifications.
- Expanded administrative management and analytics.

Existing functionality SHALL be inspected and tested before being replaced or redesigned.

---

# 20. Product Scope and Final Direction

HandyNG is intended to become a multi-sided local services, employment and business discovery platform.

Its primary launch focus SHALL remain the trusted artisan and services marketplace in Taraba State.

Employment, business discovery, equipment listings and advertising SHALL be developed as connected platform capabilities without compromising the quality of the core service marketplace.

The platform SHALL prioritize trust, simplicity, security, affordability and sustainable business operations.

**End of HandyNG Master Product Specification.**
