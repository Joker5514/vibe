# Royal Press Pod - Development TODO

## Phase 1: Project Setup & Migration
- [x] Migrate existing project files (schema, routers, pages)
- [x] Initialize new webdev project environment
- [x] Apply Ruby Purple, Black, and Gold color scheme (OKLCH)
- [x] Update client/src/index.css with color tokens
- [x] Verify all migrated files are properly integrated
- [x] Run type checking and resolve any TypeScript errors
- [ ] Rebrand site from "Royal Press Pod" to "Vibe"

## Phase 2: Database & Backend Setup
- [ ] Apply database migrations (drizzle-kit generate + webdev_execute_sql)
- [ ] Verify all 29 tables are created
- [ ] Test database connection
- [ ] Verify query helpers in server/db.ts
- [ ] Test all existing routers (products, cart, orders, etc.)

## Phase 3: Stripe Payment Processing (HIGH PRIORITY)
- [x] Add Stripe API keys via webdev_request_secrets
- [x] Implement payment router with Stripe integration
- [x] Create checkout flow with payment processing
- [x] Implement webhook handler for payment events
- [x] Add payment status tracking to orders table
- [x] Create payment UI components (payment form, confirmation)
- [ ] Test end-to-end payment flow
- [ ] Write vitest tests for payment router

## Phase 4: AI Shopping Assistant (HIGH PRIORITY)
- [x] Create AI shopping assistant router (server/routers/assistant.ts)
- [x] Implement chat interface component (AIAssistant page)
- [x] Integrate LLM for product recommendations
- [x] Add message history and streaming support
- [x] Create assistant page/modal for customer access
- [ ] Test LLM responses and recommendations
- [ ] Write vitest tests for assistant router

## Phase 5: Product Customization UI
- [x] Create design editor component with canvas
- [x] Implement color picker for shirt and design
- [x] Add text input with font selection
- [x] Implement image upload capability
- [x] Create real-time preview of design
- [x] Add save design functionality
- [x] Integrate with cart (save custom designs)
- [ ] Write vitest tests for design components

## Phase 6: AI Design Generation
- [x] Create design generation router (server/routers/designGeneration.ts)
- [x] Integrate image generation helper
- [x] Implement prompt engineering for shirt designs
- [x] Create UI for design generation requests
- [x] Add design preview and customization after generation
- [ ] Test image generation quality
- [ ] Write vitest tests for design generation

## Phase 7: Loyalty & Rewards System
- [x] Implement referral program router
- [x] Create referral dashboard page
- [x] Implement spinner wheel component
- [x] Create spinner wheel router with spin logic
- [x] Build loyalty dashboard page
- [x] Add loyalty points tracking and redemption
- [x] Create loyalty rewards UI
- [ ] Write vitest tests for loyalty features

## Phase 8: Multi-Tier Admin Dashboards
- [ ] Create admin layout/navigation structure
- [ ] Build Orders management page (admin/Orders.tsx)
- [ ] Build Customers management page (admin/Customers.tsx)
- [ ] Build Fulfillment queue page (admin/Fulfillment.tsx)
- [ ] Build Analytics dashboard (admin/Analytics.tsx)
- [ ] Build Audit Logs page (admin/AuditLogs.tsx)
- [ ] Implement role-based access control (user, management_admin, super_admin)
- [ ] Add admin-only procedures with role checking
- [ ] Test role-based access restrictions
- [ ] Write vitest tests for admin routers

## Phase 9: Customer-Facing Storefront
- [ ] Build/update Products listing page
- [ ] Build ProductDetail page with customization
- [ ] Build Cart page with item management
- [ ] Build Checkout page with Stripe integration
- [ ] Add product filtering and search
- [ ] Implement responsive design
- [ ] Add loading states and error handling
- [ ] Write vitest tests for storefront pages

## Phase 10: Sourced Products Marketplace
- [ ] Create marketplace router (server/routers/marketplace.ts)
- [ ] Implement product import logic (Amazon/Walmart)
- [ ] Add margin calculation
- [ ] Create fulfillment workflow
- [ ] Build marketplace admin UI
- [ ] Test product import and margin calculations
- [ ] Write vitest tests for marketplace

## Phase 11: Testing & Optimization
- [ ] Run full test suite (pnpm test)
- [ ] Type check entire project (pnpm check)
- [ ] Performance optimization (code splitting, lazy loading)
- [ ] Security hardening (input validation, auth checks)
- [ ] Browser testing (responsiveness, cross-browser)
- [ ] End-to-end testing of critical flows
- [ ] Documentation updates
- [ ] Create checkpoint before deployment

## Phase 12: Deployment & Handoff
- [ ] Final verification of all features
- [ ] Create production checkpoint
- [ ] Publish to production
- [ ] Monitor for errors and issues
- [ ] Gather user feedback

## Notes
- Color scheme: Ruby Purple (oklch(0.45 0.25 310)), Gold (oklch(0.85 0.18 50)), Black, White
- Roles: user, management_admin, super_admin
- All payment processing via Stripe
- AI features use built-in LLM integration
- Image generation for custom designs
- Database: 29 tables (users, products, orders, loyalty, admin, etc.)
