# Graph Report - Lumi-Wellness  (2026-12-16)

## Corpus Check
- 381 files · ~278,828 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 7, .woff2 4, .ttf 3)

## Summary
- 3505 nodes · 10333 edges · 209 communities (142 shown, 67 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 422 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5c63cacc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- API contract and privileges
- Portal data and formatting
- react
- Directories and activity navigation
- routers/auth.py
- athletes/[id]/page.tsx
- Authentication and role enforcement
- Landing artwork and workout overlays
- API schema validation
- checkins.py
- Development demo fixtures
- Full stack audit evidence
- Membership editing forms
- models.py
- utils.ts
- Monorepo workspace commands
- NewUserForm.tsx
- test_audit_hardening.py
- Workout and notification state
- Motion and activity capsules
- success_response
- training_programs.py
- Button
- DockNav.tsx
- Security tests
- formatPersianNumber
- seed.py
- Analytics chart rendering
- Web testing dependencies
- admin/notifications/page.tsx
- with
- Account form validation
- Nav.Spec browser tests
- success_response
- Input
- coaches/[id]/page.tsx
- ChartsImpl.tsx
- apiErrorMessage
- Development fixture seeding
- schemas.py
- Project operations guidance
- Membership editing forms
- User
- Identity and message mutations
- TypeScript workspace configuration
- Portal dashboard metrics
- attendance_trend
- PaymentSheets.tsx
- project.yml
- Analytics and branch tests
- Financial record persistence
- Shared design rules
- UI audit and validation
- normalizeDigits
- PortalLayout.tsx
- bootstrap_admin.py
- test_session_hardening.py
- test_checkin_workflow.py
- Approved Lumi UI Upgrade Design
- _use-target.ts
- test_national_id.py
- MessagesPage
- AuthProvider.tsx
- Accessibility and WCAG principles
- Performance and UX Audit
- tasks
- Shared API data types
- next.config.mjs
- [...path]/route.ts
- motion.ts
- Membership plan permissions
- Backend dependency versions
- Contract tests
- test_contract.py
- Typography Principles
- Multi Agent Session History
- _meta.ts
- Settings
- Goal metadata and contracts
- Conversation access regression tests
- Password reset lifecycle tests
- Membership lifecycle regression tests
- _register
- Paginated API list loading
- Conftest tests
- providers.tsx
- Goal
- Accessible interaction principles
- Persistent portal messages
- Motion and activity capsules
- Membership Approval tests
- Agent session history
- Deployment readiness review — 10 November 2026
- Animated metric tiles
- Portal error recovery views
- Agent synchronization tooling
- Shared design system
- Agent coordination protocol
- Review Focus
- Jalali attendance calendar
- Dual Theme Design Preview
- RequestLoggingMiddleware
- Coach programs editing
- proxy.ts
- Runtime and seed configuration
- Reserved shared package planning
- Activity capsule design rules
- Security headers and caching
- Offline recovery controls
- Portal notification badges
- MessagesPage
- Desktop light exercise library
- useNotifications
- Mobile light exercise library
- Desktop dark goal editor
- health/route.ts
- Mobile dark goal editor
- Mobile light exercise library
- Desktop dark landing hero
- ScenicBackground.tsx
- Mobile dark landing hero
- Mobile light landing hero
- Earlier dark landing screenshot
- Earlier light landing screenshot
- Desktop dark admin settings
- Desktop light admin settings
- Mobile dark admin settings
- Mobile light admin settings
- Activity history portrait screenshot
- Lumi portrait landing screenshot
- Antigravity synchronization protocol
- Desktop Lumi landing screenshot
- Installed Next.js contributor guidance
- Generated Next.js type references
- Not Found source relationships
- Not Found source relationships
- Not Found source relationships
- Playfair Display license obligations
- Shared portal UI primitives
- ScenicCourseBackground.tsx
- test_notification_broadcast_expiring_audience_only_reaches_ending_terms
- Unhandled application error responses
- Light activity capsule screenshot
- vercel.json
- test_goal_creation_permissions.py
- Peach Lumi logo identity
- Transparent Lumi logo identity
- Capsule chart dark screenshot
- StatTile.tsx
- Jakarta Sans license obligations
- Touch icon 152 identity
- Touch icon 167 identity
- PWA icon 512 identity
- Dark Lumi logo identity
- White Lumi logo outline
- Root loading presentation
- Dashboard route regression tests
- Notification ownership regression tests
- Revenue shape regression tests
- app/loading.tsx
- Reception conversation isolation tests
- Exercise dependency regression tests
- Payment status regression tests
- Program prescription CRUD tests
- Management renewal entitlement
- Chat message wire naming
- Conversation message data models
- Membership derived field exclusions
- Postcss Config build configuration
- test_existing_dashboard_routes_not_shadowed
- test_notification_delete_is_scoped_to_its_owner
- test_revenue_series_shape_and_roles
- test_checkout_at_an_explicit_time
- Browser pointer test shims
- Browser pointer test shims
- test_payment_status_patch_still_works
- test_program_exercise_add_update_remove
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- .hasPointerCapture
- .releasePointerCapture
- October 2026 Twilight shell addendum
- Dark Mobile Workout Player UI
- Workout Card UI (Light Mode)
- Lumi Gym PWA Idea
- CapsuleChart Component
- Open Graph Image
- Clean Data and Deploy Plan

## God Nodes (most connected - your core abstractions)
1. `cn()` - 164 edges
2. `API Contract v2` - 138 edges
3. `Button` - 136 edges
4. `User` - 135 edges
5. `react` - 125 edges
6. `formatPersianNumber()` - 121 edges
7. `success_response()` - 106 edges
8. `ApiClient` - 100 edges
9. `lucide-react` - 99 edges
10. `error_response()` - 91 edges

## Surprising Connections (you probably didn't know these)
- `Surprises & Discoveries` --references--> `revenue_data()`  [INFERRED]
  execplan/deployment-readiness.md → backend/app/routers/dashboard.py
- `Today's workout card — 10 November 2026` --references--> `TwilightCard()`  [INFERRED]
  docs/workout-card/REVIEW.md → apps/web/src/components/twilight/controls.tsx
- `Dated Final Engineering Report` --references--> `API Contract v2`  [EXTRACTED]
  FINAL_REPORT.md → docs/API_CONTRACT_V2.md
- `Lumi Wellness README` --references--> `API Contract v2`  [EXTRACTED]
  README.md → docs/API_CONTRACT_V2.md
- `Lumi Wellness README` --references--> `Fullstack Audit November 6`  [EXTRACTED]
  README.md → docs/FULLSTACK_AUDIT_2026-11-06.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Membership request and approval flow** — docs_api_contract_v2_idempotent_athlete_renewal_request, docs_api_contract_v2_admin_only_renewal_entitlement, docs_api_contract_v2_renewal_audit_metadata, docs_api_contract_v2_membership_approval_migration0003 [EXTRACTED 1.00]
- **Lumi Mobile Workout Flow** — docs_workout_exercises_light_mobile_page_jpg, docs_workout_exercises_light_mobile_player_jpg, workout_program_feature, workout_player_feature [EXTRACTED 0.95]
- **Lumi Wellness UI Design System** — docs_deploymentaudit_20261110_mobilereview_png, docs_workoutcard_before_png, docs_workoutcard_darkmobile_png [EXTRACTED 0.95]
- **Workout UI Design System** — docs_workout_exercises_dark_desktop_page, docs_workout_exercises_dark_desktop_player, docs_workout_exercises_dark_mobile_page [EXTRACTED 0.95]
- **Backend Core Components** — backend_main, backend_models, backend_routers_auth, backend_routers_users [EXTRACTED 1.00]
- **LUMI UI Design System** — docs_workoutcard_lightcard_png, docs_workoutcard_lightdesktop_png, docs_workoutcard_lightmobile_png [EXTRACTED 1.00]
- **Lumi Wellness Portals** — apps_web_athlete, apps_web_coach, apps_web_admin [EXTRACTED 1.00]
- **Workout Tracking User Interface** — docs_workout_exercises_dark_mobile_player, docs_workout_exercises_light_desktop_page, docs_workout_exercises_light_desktop_player [EXTRACTED 1.00]

## Communities (209 total, 67 thin omitted)

### Community 0 - "API contract and privileges"
Cohesion: 0.02
Nodes (120): Account creation role and password policy, Account status role restrictions, Account update privilege boundary, addProgramExercise, Admin messaging observer, Admin-only role reset and delete, API Contract v2, API route prefix (+112 more)

### Community 1 - "Portal data and formatting"
Cohesion: 0.07
Nodes (69): SortState, Panel(), PanelProps, QueryState(), QueryStateProps, SearchField(), SearchFieldProps, SortableHead() (+61 more)

### Community 2 - "react"
Cohesion: 0.07
Nodes (47): NewCoachPage(), NewMemberPage(), weekDays, diffColors, diffLabels, NewGoalPage(), statusConfig, StatusFilter (+39 more)

### Community 3 - "Directories and activity navigation"
Cohesion: 0.05
Nodes (6): ApiClient, MembershipIntake, ApiResponse, CheckIn, MembershipPlan, Payment

### Community 4 - "routers/auth.py"
Cohesion: 0.04
Nodes (63): browserslist, dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, @hookform/resolvers@^5.4.0, lucide-react@^1.26.0, next@^16.3.0 (+55 more)

### Community 5 - "athletes/[id]/page.tsx"
Cohesion: 0.06
Nodes (41): check_login_rate_limit(), create_access_token(), create_member_qr(), create_refresh_token(), decode_token(), generate_reset_token(), get_client_ip(), get_current_user() (+33 more)

### Community 6 - "Authentication and role enforcement"
Cohesion: 0.13
Nodes (35): ConfirmDialog(), ConfirmDialogProps, GoalDetailPage(), statuses, MembershipPage(), PAYMENT_METHODS, getRelativeTime(), NotificationsPage() (+27 more)

### Community 7 - "Landing artwork and workout overlays"
Cohesion: 0.06
Nodes (42): ATTENDANCE_BY_WEEKDAY, CHECK_INS_BY_HOUR, clamp(), createAthleteActivity(), createAttendanceTrend(), createMockNotifications(), createMockPrograms(), createPeakHours() (+34 more)

### Community 8 - "API schema validation"
Cohesion: 0.04
Nodes (49): Alembic temporary-database lifecycle, Atomic account and real form saves, Atomic identity validation, Audit scope and evidence boundary, Coach program workflow, Coach roster goals and messages, Cross-database FK migration work, Current browser landmarks tests (+41 more)

### Community 9 - "checkins.py"
Cohesion: 0.13
Nodes (22): resolve_member_qr(), CheckIn, _capped_checkout(), check_in(), check_out(), check_out_post(), close_stale_sessions(), desk_check_in() (+14 more)

### Community 10 - "Development demo fixtures"
Cohesion: 0.10
Nodes (26): _authz(), _clear_rate_limits(), client(), _complete(), _email(), goals(), ids(), _admin_create() (+18 more)

### Community 11 - "Full stack audit evidence"
Cohesion: 0.05
Nodes (51): dependencies, @hookform/resolvers@^5.4.0, @radix-ui/react-avatar@^1.2.4, @radix-ui/react-checkbox@^1.3.9, @radix-ui/react-dialog@^1.1.21, @radix-ui/react-dropdown-menu@^2.1.22, @radix-ui/react-label@^2.1.13, @radix-ui/react-popover@^1.1.21 (+43 more)

### Community 12 - "Membership editing forms"
Cohesion: 0.07
Nodes (28): _shift_months(), _authz(), _clear_rate_limits(), client(), _email(), _ensure_checked_out(), ids(), _login() (+20 more)

### Community 13 - "models.py"
Cohesion: 0.04
Nodes (29): require_roles(), _enable_sqlite_foreign_keys(), get_db(), global_exception_handler(), health(), lifespan(), ready(), root() (+21 more)

### Community 14 - "utils.ts"
Cohesion: 0.09
Nodes (33): fullName(), PageHeader(), PageHeaderProps, DeskPage(), handleCheckout(), submitCode(), memberName(), CheckinPage() (+25 more)

### Community 15 - "Monorepo workspace commands"
Cohesion: 0.06
Nodes (21): Accent theme inversion, Calm meditation visual language, Canonical monorepo unification, Daily revenue and explicit checkout, Dated Final Engineering Report, Dated Lighthouse improvements, Deliberate capability omissions, Dense analytics series (+13 more)

### Community 16 - "NewUserForm.tsx"
Cohesion: 0.12
Nodes (31): NewUserForm(), AthleteFormData, athleteSchema, NewAthletePage(), choose(), fillProgram(), m, PASSWORD_HINT (+23 more)

### Community 17 - "test_audit_hardening.py"
Cohesion: 0.06
Nodes (35): _auth(), client(), _isolate_rate_limiter(), _login(), max_workout_hours(), seeded(), tokens(), _authz() (+27 more)

### Community 18 - "Workout and notification state"
Cohesion: 0.08
Nodes (23): member, mocks, mocks, goal, mocks, mocks, mocks, ControlledRow() (+15 more)

### Community 19 - "Motion and activity capsules"
Cohesion: 0.08
Nodes (21): _authz(), _branch_id(), _clear_rate_limits(), client(), _email(), ids(), _login(), _pin_rate_limit() (+13 more)

### Community 20 - "success_response"
Cohesion: 0.12
Nodes (32): Membership, MembershipPlan, Notification, error_response(), success_response(), membership_distribution(), delete_branch(), get_branch() (+24 more)

### Community 21 - "training_programs.py"
Cohesion: 0.10
Nodes (40): EditPaymentSheet(), NewPaymentSheet(), GoalCreateSheet(), CloneFields(), CloneFormValues, CloneProgramSheet(), CloneProgramSheetProps, CloneProgramValues (+32 more)

### Community 22 - "Button"
Cohesion: 0.08
Nodes (11): PORTALS, PORTALS, api, signIn(), HERO_PAGES, PUBLIC_ROUTES, AA_PAIRS, PORT (+3 more)

### Community 23 - "DockNav.tsx"
Cohesion: 0.07
Nodes (36): env, runs-on, steps, runs-on, steps, DATABASE_URL, E2E_PYTHON, NEXT_PUBLIC_API_URL (+28 more)

### Community 24 - "Security tests"
Cohesion: 0.08
Nodes (24): axios@^1.18.1, WorkoutExerciseRowProps, ProgramExerciseRowProps, ProgramExerciseSheetProps, api, AthleteActivityPoint, AthleteDashboardData, AttendanceTrendPoint (+16 more)

### Community 25 - "formatPersianNumber"
Cohesion: 0.08
Nodes (50): persianFigure(), StatCard(), StatCardProps, labelFor(), READINESS_STATES, ReadinessWidget(), STATE_DOT, HistoryPage() (+42 more)

### Community 26 - "seed.py"
Cohesion: 0.14
Nodes (14): reset_and_seed_clean(), Branch, _attendance_plan(), _ensure(), _ensure_branch(), _ensure_exercise(), _ensure_plan(), _ensure_user() (+6 more)

### Community 27 - "Analytics chart rendering"
Cohesion: 0.12
Nodes (44): CoachProfilePage(), StaffAccounts(), InfoRow(), MemberProfilePage(), AdminProfilePage(), StaffStats(), CalendarPage(), ExerciseDetailPage() (+36 more)

### Community 28 - "Web testing dependencies"
Cohesion: 0.10
Nodes (35): AdminDashboard(), AthleteActivityChart(), AthleteActivityChartLazy, AthleteActivityChartProps, AthleteProgressChart(), AthleteProgressChartLazy, AthleteProgressChartProps, AttendanceTrendChart() (+27 more)

### Community 29 - "admin/notifications/page.tsx"
Cohesion: 0.10
Nodes (32): BadgeVariant, LabelledVariant, MEMBERSHIP_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, SortDir, USER_ROLE, audienceLabel() (+24 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (32): ALLOW_HTTP_DEPLOY, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_USE_MOCKS, build, container_name, deploy, environment (+24 more)

### Community 31 - "Account form validation"
Cohesion: 0.06
Nodes (31): devDependencies, autoprefixer@^10.5.4, eslint@^10.8.1, eslint-config-next@^16.3.8, @eslint/eslintrc@^3.2.0, jsdom@^29.1.1, @playwright/test@^1.63.0, postcss@^8.5.22 (+23 more)

### Community 32 - "Nav.Spec browser tests"
Cohesion: 0.18
Nodes (22): Conversation, Message, User, _conversation_payload(), create_conversation(), get_conversation(), _is_participant(), _last_message() (+14 more)

### Community 34 - "Input"
Cohesion: 0.08
Nodes (27): MembershipApproval(), UserPasswordForm(), categories, clearGoalDraft(), goalDraftKey(), GoalForm(), GoalFormPatch, schema (+19 more)

### Community 35 - "coaches/[id]/page.tsx"
Cohesion: 0.09
Nodes (42): AssignProgramFormData, assignProgramSchema, AssignProgramSheet(), FREQUENCY_OPTIONS, InfoRow(), programStatusConfig, toIsoDate(), dateInputOf() (+34 more)

### Community 36 - "ChartsImpl.tsx"
Cohesion: 0.23
Nodes (16): AthleteActivityChart(), AthleteProgressChart(), AttendanceTrendChart(), chartDate(), CoachAthlete, dayFormatter, EmptyChart(), MembershipDistributionChart() (+8 more)

### Community 37 - "apiErrorMessage"
Cohesion: 0.07
Nodes (51): useUnfreezeMembershipAction(), BranchForm(), onSubmit(), BranchFormData, branchSchema, SettingsPage(), SettingsRow(), ForgotFormData (+43 more)

### Community 38 - "Development fixture seeding"
Cohesion: 0.11
Nodes (19): Goal, athlete_dashboard(), coach_dashboard(), _compute_streaks(), dashboard_stats(), _program_to_dict(), revenue_data(), _utcnow_naive() (+11 more)

### Community 39 - "schemas.py"
Cohesion: 0.05
Nodes (47): ProgramExercise, TrainingProgram, athlete_activity(), create_branch(), update_branch(), add_exercise_to_program(), complete_exercise(), create_program() (+39 more)

### Community 40 - "Project operations guidance"
Cohesion: 0.08
Nodes (11): Backend verification rerun before PR, Final graph publication destination and baseline distinction, Historical local Graphify orientation evidence, Independent review and regression corrections, Operational and physical-device evidence limits, Previous fullstack continuity, Published branch and PR 22, Reported final automated verification (+3 more)

### Community 41 - "Membership editing forms"
Cohesion: 0.18
Nodes (14): loadMockService(), MockService, mockService, MockServiceKeys, Q, QuerySnapshot, USE_MOCK, useAthleteActivity() (+6 more)

### Community 42 - "User"
Cohesion: 0.08
Nodes (24): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+16 more)

### Community 43 - "Identity and message mutations"
Cohesion: 0.11
Nodes (17): hash_password(), main(), check_database(), profile(), change_password(), create_user(), delete_user(), get_user() (+9 more)

### Community 44 - "TypeScript workspace configuration"
Cohesion: 0.09
Nodes (4): _iso(), test_goal_delete_rejects_unrelated_athlete(), test_goal_update_and_delete(), test_membership_plan_soft_delete_when_referenced()

### Community 45 - "Portal dashboard metrics"
Cohesion: 0.14
Nodes (22): currentUserId(), requireUserId(), applyGoalProgress(), invalidateMembership(), markExercise(), useChangePassword(), useCreateMembershipPlan(), useFreezeMembership() (+14 more)

### Community 46 - "attendance_trend"
Cohesion: 0.21
Nodes (8): attendance_trend(), _day_buckets(), _day_window(), _month_buckets(), _month_window(), peak_hours(), revenue_trend(), _utcnow_naive()

### Community 47 - "PaymentSheets.tsx"
Cohesion: 0.09
Nodes (37): ALL_STATUSES, EditPaymentFormData, editPaymentSchema, NewPaymentFormData, newPaymentSchema, PaymentRowActions(), RISKY_STATUSES, toAmount() (+29 more)

### Community 48 - "project.yml"
Cohesion: 0.08
Nodes (25): activation_command, activation_command_timeout, added_modes, agent_interface, default_modes, encoding, excluded_apis, excluded_tools (+17 more)

### Community 49 - "Analytics and branch tests"
Cohesion: 0.22
Nodes (13): RootError(), NotFound(), metadata, OfflinePage(), FeaturesSection(), HeroSection(), HomePage(), LandingNavigation() (+5 more)

### Community 50 - "Financial record persistence"
Cohesion: 0.09
Nodes (23): _data(), test_athlete_activity(), test_attendance_trend(), test_branch_create_update_delete(), test_branch_delete_conflicts_when_populated(), test_conversation_participant_is_athlete_for_admin(), test_conversation_participant_is_other_party_for_coach(), test_create_conversation_from_coach_side() (+15 more)

### Community 51 - "Shared design rules"
Cohesion: 0.29
Nodes (9): Exercise, create_exercise(), delete_exercise(), get_exercise(), list_exercises(), update_exercise(), ExerciseCreate, ExerciseResponse (+1 more)

### Community 52 - "UI audit and validation"
Cohesion: 0.10
Nodes (19): Canonical grid layouts, Color hierarchy, Content sized badges, Contextual heading caps, Control geometry consistency, Design constraints, Design thinking, Elevation meaning (+11 more)

### Community 53 - "normalizeDigits"
Cohesion: 0.43
Nodes (7): positiveAmount(), wholeNumber(), PlanForm(), onSubmit(), planSchema, toAmount(), normalizeDigits()

### Community 54 - "PortalLayout.tsx"
Cohesion: 0.14
Nodes (20): adminDockItems, adminNavItems, p, AdminLayout(), athleteDockItems, athleteNavItems, iconProps, AthleteLayout() (+12 more)

### Community 55 - "bootstrap_admin.py"
Cohesion: 0.10
Nodes (16): Execution ledger reported completion and publication authorization, Review focus for forms navigation and viewports, Task 1 shared fields and controls completion, Task 2 shell overlays and navigation completion, Task 3 athlete goal workflow completion, Task 4 remaining athlete interactions completion, Task 5 consistency and URL state completion, Task 6 verification and handoff checklist (+8 more)

### Community 56 - "test_session_hardening.py"
Cohesion: 0.19
Nodes (12): _bearer(), _phone(), _register_athlete(), test_desk_check_in_by_phone_and_open_only_list(), test_desk_lookup_resolves_what_staff_can_type(), test_expired_and_tampered_codes_are_refused(), test_logout_with_a_stale_token_cannot_revoke_the_current_session(), test_member_qr_is_signed_short_lived_and_scans() (+4 more)

### Community 57 - "test_checkin_workflow.py"
Cohesion: 0.31
Nodes (11): member(), _open_checkin(), _rows(), test_a_backfilled_scan_out_past_the_cap_is_capped(), test_a_late_scan_out_records_the_capped_session(), test_an_open_session_within_the_cap_still_blocks_a_second_entry(), test_forgotten_checkout_is_capped_and_does_not_block_the_next_entry(), test_qr_scan_closes_a_forgotten_session_and_opens_a_new_one() (+3 more)

### Community 58 - "Approved Lumi UI Upgrade Design"
Cohesion: 0.12
Nodes (11): ProgramDetailsPatch, ProgramDetailsSheetProps, BadgeVariant, difficultyLabels, difficultyVariants, PROGRAM_STATUSES, programStatusConfig, userRoleLabels (+3 more)

### Community 60 - "test_national_id.py"
Cohesion: 0.30
Nodes (8): _register(), test_digit_only_phone_login_still_works(), test_member_cannot_rekey_their_own_code(), test_register_rejects_duplicate_code(), test_register_rejects_invalid_checksum(), test_register_stores_code_and_login_accepts_it(), test_staff_can_create_and_correct_the_code(), _valid_code()

### Community 61 - "MessagesPage"
Cohesion: 0.60
Nodes (3): Page(), Page(), MessagesPage()

### Community 62 - "AuthProvider.tsx"
Cohesion: 0.10
Nodes (45): CheckInsPage(), handleCheckout(), handleVoid(), currentTimeInput(), isToday(), resolveName(), STATUS_FILTERS, StatusFilter (+37 more)

### Community 63 - "Accessibility and WCAG principles"
Cohesion: 0.18
Nodes (14): buildCapsuleDays(), CapsuleCheckIn, CapsuleDay, capsulePercent(), dayKey(), FA_WEEKDAY, sessionMinutes(), NOW (+6 more)

### Community 64 - "Performance and UX Audit"
Cohesion: 0.17
Nodes (9): Below fold content visibility, Historical primary-solid contrast, Lazy client graph slimming, Lighthouse production method, Measured P2 performance roadmap, October Lighthouse remeasurement, Performance and UX Audit, Responsive UX followups (+1 more)

### Community 65 - "tasks"
Cohesion: 0.12
Nodes (16): dependsOn, outputs, cache, persistent, globalEnv, outputs, $schema, tasks (+8 more)

### Community 66 - "Shared API data types"
Cohesion: 0.12
Nodes (13): Focus visibility, Hover and focus content, Keyboard navigation, Non-text contrast, Reduced motion, Semantic landmarks and skip navigation, Text contrast thresholds, Text resizing and reflow (+5 more)

### Community 67 - "next.config.mjs"
Cohesion: 0.16
Nodes (8): assertDeployEnv(), assertPublicOrigin(), __dirname, __filename, nextConfig, SECURITY_HEADERS, STATIC_ASSET_CACHE, deployBuild

### Community 68 - "[...path]/route.ts"
Cohesion: 0.33
Nodes (6): Context, error(), exchangePaths, forward(), safeMethods, upstream

### Community 69 - "motion.ts"
Cohesion: 0.08
Nodes (31): framer-motion@^12.42.2, Meter(), MeterProps, toneMap, Pressable, PressableProps, roundedMap, Shimmer (+23 more)

### Community 70 - "Membership plan permissions"
Cohesion: 0.18
Nodes (14): AthleteShell(), DOCK_ICONS, DOCK_MAX, NavIconName, NavItem, partitionNav(), PortalBadgeCounts, usePortalBadgeCounts() (+6 more)

### Community 71 - "Backend dependency versions"
Cohesion: 0.27
Nodes (14): patchItemQueries(), patchListQueries(), restoreQueries(), snapshotQueries(), CONTRACT_V2_METHODS, Row, useCompleteProgramExercise(), useDeleteNotification() (+6 more)

### Community 72 - "Contract tests"
Cohesion: 0.17
Nodes (6): _client_calls(), coverage(), _normalise(), _server_operations(), test_declared_aliases_are_still_aliases(), test_no_client_method_calls_a_route_that_does_not_exist()

### Community 73 - "test_contract.py"
Cohesion: 0.12
Nodes (8): Agent file ownership map, Bundle props touch and RTL hard rules, Design System v2 Coordination Specification, Historical Lighthouse accessibility claim, November goal draft and SVG update, November overlay receipt and directory update, November shared-field and CTA update, RTL logical spacing and minimum touch targets

### Community 74 - "Typography Principles"
Cohesion: 0.21
Nodes (11): chartSurface(), ChartTheme, FALLBACK, getServerSnapshot(), getSnapshot(), Listener, listeners, read() (+3 more)

### Community 75 - "Multi Agent Session History"
Cohesion: 0.16
Nodes (12): FadeInProps, FadeInScale(), hiddenTransform(), Reveal(), RevealDirection, RevealProps, ScrollReveal, StaggerContext (+4 more)

### Community 78 - "Goal metadata and contracts"
Cohesion: 0.13
Nodes (15): alembic1.20.0, bcrypt4.0.1, cryptography50.0.0, FastAPI0.142.2, httpx0.28.1, passlib1.7.4, Pinned Backend Python Dependencies, Pydantic2.9.2 (+7 more)

### Community 80 - "Conversation access regression tests"
Cohesion: 0.13
Nodes (14): Deployment Readiness Review, Artifacts and Notes, Concrete Steps, Context and Orientation, Decision Log, Idempotence and Recovery, Interfaces and Dependencies, Outcomes & Retrospective (+6 more)

### Community 81 - "Password reset lifecycle tests"
Cohesion: 0.14
Nodes (12): Brand type voice, Display heading line height, Heading semantic and visual roles, Localization and RTL typography, Minimum font sizes, Modular type scale, Readability triad, Responsive fluid typography (+4 more)

### Community 83 - "_register"
Cohesion: 0.15
Nodes (7): TypeUI Design Fundamentals, Heading paragraph spacing, Horizontal utility clusters, Responsive spacing, Spacing Principles, Spacing tiers, Vertical rhythm

### Community 84 - "Paginated API list loading"
Cohesion: 0.37
Nodes (8): AdminLoading(), AthleteLoading(), CoachLoading(), CardSkeleton(), ListSkeleton(), PageSkeleton(), Skeleton(), TableSkeleton()

### Community 85 - "Conftest tests"
Cohesion: 0.15
Nodes (11): GOAL_CATEGORIES, goalCategoryIndicator, goalCategoryLabels, goalStatusConfig, GoalCreatePatch, GoalSheetProps, BadgeVariant, GOAL_STATUSES (+3 more)

### Community 86 - "providers.tsx"
Cohesion: 0.11
Nodes (19): next-themes@^0.4.6, bodoni, estedad, estedadLatin, metadata, montserrat, RootLayout(), vazirmatn (+11 more)

### Community 87 - "Goal"
Cohesion: 0.30
Nodes (6): DailyReadiness, get_readiness(), readiness_history(), ReadinessInput, save_readiness(), today()

### Community 88 - "Accessible interaction principles"
Cohesion: 0.15
Nodes (10): _conversation_of(), test_admin_can_read_any_conversation(), test_conversation_lists_are_paginated(), test_conversation_response_shape(), test_message_response_shape_and_ascending(), test_non_participant_cannot_touch_conversation(), test_non_participant_coach_cannot_read_conversation(), test_send_message_bumps_last_message_at() (+2 more)

### Community 89 - "Persistent portal messages"
Cohesion: 0.15
Nodes (11): _register(), test_change_password_enforces_policy(), test_change_password_flow(), test_new_reset_request_invalidates_outstanding_token(), test_password_reset_end_to_end(), test_reset_token_is_single_use(), test_reset_token_stored_hashed_only(), test_update_profile() (+3 more)

### Community 90 - "Motion and activity capsules"
Cohesion: 0.15
Nodes (9): test_admin_sets_password_without_the_current_one(), test_freeze_is_rejected_unless_the_membership_is_active(), test_membership_writes_are_staff_only(), test_password_set_enforces_the_policy_and_ownership(), test_self_service_password_still_needs_the_current_one(), test_user_status_patch(), test_user_status_patch_validation_and_role_gate(), _throwaway_membership() (+1 more)

### Community 91 - "Membership Approval tests"
Cohesion: 0.31
Nodes (8): isolated_app_settings(), probe(), production_env(), run_python(), test_bootstrap_creates_only_admin_without_demo_seed_and_refuses_overwrite(), test_bootstrap_rejects_weak_or_unhashable_password_without_leaking_it(), test_ready_accepts_migrated_database_and_refuses_old_revision(), test_ready_refuses_empty_database_but_health_stays_live()

### Community 92 - "Agent session history"
Cohesion: 0.23
Nodes (11): DemoAccount, LoginPage(), MOCK_DEMO_ACCOUNTS, SEED_DEMO_ACCOUNTS, SignInContent(), StaggerContainer(), StaggerItem(), StaggerItemProps (+3 more)

### Community 93 - "Deployment readiness review — 10 November 2026"
Cohesion: 0.26
Nodes (10): AthleteNavIcon(), CheckinNavIcon(), HomeNavIcon(), IconProps, ProgressNavIcon(), WorkoutNavIcon(), DockIconKind, DockNav() (+2 more)

### Community 95 - "Animated metric tiles"
Cohesion: 0.18
Nodes (10): Accessible state semantics, Button feedback timing, Error recovery state, Hover and active technique palettes, Interaction and Control Principles, Navigation link treatment, Nine-state button contract, Orthogonal button type style state (+2 more)

### Community 96 - "Portal error recovery views"
Cohesion: 0.14
Nodes (13): NewUserFormProps, UserSheetProps, DirectoryColumn, UserDirectoryProps, UserRowActionsProps, NewConversationSheetProps, AuthContextType, RequireAuthProps (+5 more)

### Community 97 - "Agent synchronization tooling"
Cohesion: 0.18
Nodes (10): Changes and findings, Deployment readiness review — 10 November 2026, Remaining release prerequisites, Verification, Visual review, Deployment Runbook, Backend, Lumi Wellness deployment runbook (+2 more)

### Community 99 - "Agent coordination protocol"
Cohesion: 0.38
Nodes (9): own_membership(), test_admin_approval_persists_and_rejects_shortening_the_term(), test_admin_membership_edit_persists_the_fields_the_form_offers(), test_athlete_cannot_grant_themselves_a_new_term(), test_inconsistent_membership_price_edit_is_rejected_atomically(), test_reception_cannot_approve_a_renewal(), test_reception_cannot_bypass_approval_by_creating_another_term(), test_reception_cannot_bypass_approval_through_generic_edit() (+1 more)

### Community 100 - "Review Focus"
Cohesion: 0.22
Nodes (9): Admin Portal, Athlete Portal, Coach Portal, use-api Hook, API Facade, FastAPI Backend, SQLAlchemy Models, Users Router (+1 more)

### Community 101 - "Jalali attendance calendar"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:e2e:real (+1 more)

### Community 102 - "Dual Theme Design Preview"
Cohesion: 0.33
Nodes (8): BarcodeDetectorCtor, BarcodeDetectorInstance, cameraAvailable(), DetectedBarcode, getDetectorCtor(), QrEntry(), startScan(), QrEntryProps

### Community 104 - "Coach programs editing"
Cohesion: 0.22
Nodes (8): Clean Mock Data and Deploy to Worker Implementation Plan, Global Constraints, Review Focus, Task 1: Purge Mock/Fake Data and Disable Mock Service, Task 2: Worker Node Selection and Server Preparation, Task 3: Containerization & Docker Compose Setup for Worker 1, Task 4: Deployment Execution and Database Initialization on Worker 1, Task 5: Live Verification & Quality Gates

### Community 106 - "Runtime and seed configuration"
Cohesion: 0.43
Nodes (4): AdminError(), AthleteError(), CoachError(), PortalErrorView()

### Community 107 - "Reserved shared package planning"
Cohesion: 0.31
Nodes (5): _origin_allowed(), test_default_origins_cover_both_loopback_spellings(), test_explicit_origin_list_still_allowed(), test_foreign_origin_not_allowed_by_regex(), test_preview_origin_allowed_by_regex()

### Community 108 - "Activity capsule design rules"
Cohesion: 0.25
Nodes (8): Activity ring and actions demo, Category and workout row demo, Copied semantic palette, Dark and light comparison panes, Dual Theme Design Preview, Stats and personal accent demo, Theme palette swatches, Weekly pill track demo

### Community 109 - "Security headers and caching"
Cohesion: 0.29
Nodes (6): Atomic context commit, Cairn tool ownership, Live state and Cairn plan, Multi-Agent Sync Protocol v2, Session lock, Claude Native Adapter

### Community 110 - "Offline recovery controls"
Cohesion: 0.22
Nodes (4): @typescript-eslint/eslint-plugin@^8.74.0, @typescript-eslint/parser@^8.74.0, @typescript-eslint/eslint-plugin, @typescript-eslint/parser

### Community 111 - "Portal notification badges"
Cohesion: 0.48
Nodes (5): date-fns-jalali@^4.4.0-0, getJalaliMonth(), groupCheckinsByJalaliDay(), moveJalaliMonth(), date-fns-jalali

### Community 112 - "MessagesPage"
Cohesion: 0.29
Nodes (7): Activity Rings, Apple HIG and iOS18 reference, Fitness mapping, Historical Apple Fitness Design Direction, SF Pro and Vazirmatn scale, Six step design plan, Translucent tab bar and sticky title

### Community 114 - "useNotifications"
Cohesion: 0.43
Nodes (7): confirmAction(), moveEntry(), saveDetails(), saveEntry(), saveOrders(), setStatus(), write()

### Community 115 - "Mobile light exercise library"
Cohesion: 0.29
Nodes (7): Mobile UI Review Screenshot, Light Desktop Workout Program Page UI, Lumi Wellness Application, Lumi Wellness Mobile App - Workout Program Page UI, Lumi Wellness Mobile App - Active Workout Player UI, Active Workout Player, Workout Program Management

### Community 116 - "Desktop dark goal editor"
Cohesion: 0.40
Nodes (4): FreezeSheetProps, MembershipFormSheetProps, Membership, MembershipInput

### Community 118 - "Mobile dark goal editor"
Cohesion: 0.33
Nodes (6): Exercise UI Review, Exercise UI completion — 2026-11-10, Fresh verification, Integration and limits, Result, Visual evidence

### Community 119 - "Mobile light exercise library"
Cohesion: 0.33
Nodes (5): Planned API client package, Planned config package, Planned UI package, Reserved Shared Turbo Workspaces, Shared workspaces empty by design

### Community 120 - "Desktop dark landing hero"
Cohesion: 0.70
Nodes (4): getOnlineServerSnapshot(), getOnlineSnapshot(), OfflineRetry(), subscribeOnline()

### Community 122 - "Mobile dark landing hero"
Cohesion: 0.40
Nodes (5): Desktop Home Page UI Screenshot, LUMI Wellness Platform, Workout Card UI Component (Light Mode), LUMI Dashboard Desktop UI (Light Mode), LUMI Dashboard Mobile UI (Light Mode)

### Community 123 - "Mobile light landing hero"
Cohesion: 0.40
Nodes (5): Add exercise and PWA installation, Dark coach portal shell, Desktop dark exercise library, Exercise directory table and management actions, Exercise search and muscle level filters

### Community 124 - "Earlier dark landing screenshot"
Cohesion: 0.40
Nodes (5): Desktop light exercise library, Exercise creation and install banner, Exercise table actions and status pills, Light exercise filtering controls, Warm paper coach shell

### Community 125 - "Earlier light landing screenshot"
Cohesion: 0.40
Nodes (5): Compact coach header and navigation, Mobile dark exercise library, Mobile library title add and search, Narrow exercise table and filter strip, PWA and floating accessibility controls

### Community 126 - "Desktop dark admin settings"
Cohesion: 0.40
Nodes (5): Light compact coach shell, Mobile bronze creation and filters, Mobile light exercise library, Mobile white install banner, Responsive light exercise table

### Community 127 - "Desktop light admin settings"
Cohesion: 0.40
Nodes (5): Athlete sidebar and return navigation, Desktop dark athlete goal editor, Goal page secondary overlays, Populated goal editing fields, Weight goal progress summary

### Community 128 - "Mobile dark admin settings"
Cohesion: 0.40
Nodes (5): Desktop light athlete goal editor, Install banner and lower form controls, Light populated goal form, Light weight goal summary, Warm paper athlete portal

### Community 129 - "Mobile light admin settings"
Cohesion: 0.40
Nodes (5): Mobile athlete goal header, Mobile dark athlete goal editor, Mobile goal editing section, Mobile installation and athlete dock, Stacked weight progress card

### Community 130 - "Activity history portrait screenshot"
Cohesion: 0.40
Nodes (5): Goal form install and dock overlays, Light mobile progress summary, Mobile light athlete goal editor, Stacked light goal form, Warm compact goal navigation

### Community 131 - "Lumi portrait landing screenshot"
Cohesion: 0.40
Nodes (5): Atmospheric gym backdrop and overlays, Dark motivational hero and actions, Desktop dark public landing hero, Desktop public navigation, Sample daily progress artwork

### Community 132 - "Antigravity synchronization protocol"
Cohesion: 0.40
Nodes (5): Dark artwork within light landing theme, Desktop light public landing hero, Light theme landing action foregrounds, Sample daily activity preview, Warm public navigation bar

### Community 133 - "Desktop Lumi landing screenshot"
Cohesion: 0.40
Nodes (5): Compact public membership header, Full-width landing actions, Mobile dark public landing hero, Sample preview and install overlap, Stacked Persian motivational copy

### Community 134 - "Installed Next.js contributor guidance"
Cohesion: 0.40
Nodes (5): Fixed dark mobile hero art, Light compact public header, Light install banner over preview, Mobile light public landing hero, Theme-aware stacked signup actions

### Community 135 - "Generated Next.js type references"
Cohesion: 0.40
Nodes (5): Before daily progress preview, Before dark public navigation and hero, Before installation overlay, Before narrow hero copy and actions, Mobile dark landing before upgrade

### Community 136 - "Not Found source relationships"
Cohesion: 0.40
Nodes (5): Before dark preview and white install banner, Before low visibility hero headline, Before narrow copy and signup controls, Before warm public header, Mobile light landing before upgrade

### Community 137 - "Not Found source relationships"
Cohesion: 0.40
Nodes (5): Club branch settings fields, Dark admin navigation shell, Desktop dark admin settings, Settings save plans and install actions, Staff account management list

### Community 138 - "Not Found source relationships"
Cohesion: 0.40
Nodes (5): Bronze save and plans actions, Desktop light admin settings, Light staff account controls, Outlined club settings form, Warm admin settings shell

### Community 139 - "Playfair Display license obligations"
Cohesion: 0.40
Nodes (5): Compact dark admin shell, Install banner on admin form, Mobile club settings section, Mobile dark admin settings, Stacked staff management section

### Community 140 - "Shared portal UI primitives"
Cohesion: 0.40
Nodes (5): Compact warm admin settings shell, Light club branch form start, Light staff accounts and creation controls, Mobile light admin settings, White installation banner and accessibility

### Community 143 - "Unhandled application error responses"
Cohesion: 0.50
Nodes (4): Agent lock protocol, Antigravity Agent Sync Rules, Atomic session handoff, Cairn checkpoints

### Community 144 - "Light activity capsule screenshot"
Cohesion: 0.50
Nodes (4): Activity ring preview, Desktop hero layout, Desktop Lumi landing screenshot, PWA install banner

### Community 145 - "vercel.json"
Cohesion: 0.50
Nodes (3): Installed Next.js documentation, Next.js Generated Agent Rules, Web Claude Adapter

### Community 150 - "Capsule chart dark screenshot"
Cohesion: 0.67
Nodes (4): Playfair Display, Playfair Display Font License, Reserved Font Name Playfair Display, SIL Open Font License1.1

### Community 151 - "StatTile.tsx"
Cohesion: 0.33
Nodes (6): AnimatedCounter(), AnimatedCounterProps, DeltaChip(), StatTile(), StatTileProps, toneMap

### Community 153 - "Jakarta Sans license obligations"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 156 - "Touch icon 167 identity"
Cohesion: 0.50
Nodes (4): UI Screenshot: Dark Desktop Workout Page, Lumi Wellness App, UI Screenshot: Dark Desktop Workout Player, UI Screenshot: Dark Mobile Workout Page

### Community 160 - "PWA icon 512 identity"
Cohesion: 0.67
Nodes (3): Peach brand palette, Peach Lumi Wellness logo, Serif and sans brand pairing

### Community 161 - "Dark Lumi logo identity"
Cohesion: 0.67
Nodes (3): Serif and sans brand pairing, Transparent Lumi Wellness logo, Transparent wordmark composition

### Community 162 - "White Lumi logo outline"
Cohesion: 0.67
Nodes (3): Serif and sans brand pairing, White background Lumi Wellness logo, White brand presentation

### Community 163 - "Root loading presentation"
Cohesion: 0.67
Nodes (3): Lumi Wellness social preview, Smart gym management brand, Soft pink social composition

### Community 164 - "Dashboard route regression tests"
Cohesion: 1.00
Nodes (3): SIL Open Font License1.1, Vazirmatn, Vazirmatn Font License

### Community 165 - "Notification ownership regression tests"
Cohesion: 1.00
Nodes (3): Plus Jakarta Sans, Plus Jakarta Sans Font License, SIL Open Font License1.1

### Community 166 - "Revenue shape regression tests"
Cohesion: 0.67
Nodes (3): Accessibility contract, Associated form errors and async live status, Radix keyboard and visible focus contract

## Knowledge Gaps
- **458 isolated node(s):** `Reported final automated verification`, `Execution ledger reported completion and publication authorization`, `Approved design status and preserved identity`, `Previous fullstack continuity`, `UI audit scope and baseline` (+453 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1417 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **67 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Portal data and formatting`, `routers/auth.py`, `Authentication and role enforcement`, `ScenicCourseBackground.tsx`, `utils.ts`, `NewUserForm.tsx`, `Workout and notification state`, `training_programs.py`, `StatTile.tsx`, `formatPersianNumber`, `Analytics chart rendering`, `Web testing dependencies`, `admin/notifications/page.tsx`, `Input`, `coaches/[id]/page.tsx`, `apiErrorMessage`, `Membership editing forms`, `PaymentSheets.tsx`, `Analytics and branch tests`, `PortalLayout.tsx`, `_use-target.ts`, `AuthProvider.tsx`, `Accessibility and WCAG principles`, `motion.ts`, `Membership plan permissions`, `Typography Principles`, `Multi Agent Session History`, `providers.tsx`, `Agent session history`, `Deployment readiness review — 10 November 2026`, `Dual Theme Design Preview`, `Desktop dark landing hero`, `ScenicBackground.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Are the 109 inferred relationships involving `User` (e.g. with `get_current_user()` and `get_optional_user()`) actually correct?**
  _`User` has 109 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Reported final automated verification`, `Execution ledger reported completion and publication authorization`, `Approved design status and preserved identity` to the rest of the system?**
  _458 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API contract and privileges` be split into smaller, more focused modules?**
  _Cohesion score 0.015503875968992248 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `react` to `Portal data and formatting`, `routers/auth.py`, `Authentication and role enforcement`, `utils.ts`, `NewUserForm.tsx`, `test_goal_creation_permissions.py`, `Peach Lumi logo identity`, `Transparent Lumi logo identity`, `training_programs.py`, `StatTile.tsx`, `formatPersianNumber`, `Analytics chart rendering`, `Web testing dependencies`, `admin/notifications/page.tsx`, `Input`, `coaches/[id]/page.tsx`, `apiErrorMessage`, `PaymentSheets.tsx`, `Analytics and branch tests`, `PortalLayout.tsx`, `AuthProvider.tsx`, `Accessibility and WCAG principles`, `Agent session history`, `Deployment readiness review — 10 November 2026`, `Dual Theme Design Preview`, `Desktop dark landing hero`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Portal data and formatting` be split into smaller, more focused modules?**
  _Cohesion score 0.06566791510611736 - nodes in this community are weakly interconnected._
- **Why does `ApiResponse` connect `Directories and activity navigation` to `Portal error recovery views`, `Backend dependency versions`, `Landing artwork and workout overlays`, `Membership editing forms`, `Portal dashboard metrics`, `Desktop dark goal editor`, `Security tests`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._