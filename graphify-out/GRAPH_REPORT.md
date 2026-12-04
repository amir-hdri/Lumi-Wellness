# Graph Report - Lumi-Wellness  (2026-11-28)

## Corpus Check
- 427 files · ~251,390 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 6, .woff2 4, .ttf 3)

## Summary
- 3318 nodes · 9726 edges · 214 communities (151 shown, 63 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 370 edges (avg confidence: 0.94)
- Token cost: 13,005 input · 1,632 output

## Graph Freshness
- Built from commit: `d71ad8c7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- API contract and privileges
- Portal data and formatting
- coaches/[id]/page.tsx
- Directories and activity navigation
- routers/auth.py
- athletes/[id]/page.tsx
- Authentication and role enforcement
- Landing artwork and workout overlays
- API schema validation
- Authentication and onboarding forms
- Development demo fixtures
- Full stack audit evidence
- Membership editing forms
- schemas.py
- Program and goal form controls
- Monorepo workspace commands
- Membership approval lifecycle
- Athlete detail coaching workflows
- Workout and notification state
- Motion and activity capsules
- Backend Fixes tests
- training_programs.py
- Button
- DockNav.tsx
- Security tests
- Shared API data types
- goals/[id]/page.tsx
- Analytics chart rendering
- Web testing dependencies
- Authz Fixes tests
- with
- Account form validation
- Nav.Spec browser tests
- success_response
- users.py
- Continuous integration verification
- User experience laws
- Dashboard and attendance responses
- Development fixture seeding
- main.py
- Project operations guidance
- Membership editing forms
- User
- Identity and message mutations
- TypeScript workspace configuration
- Portal dashboard metrics
- API contract regression tests
- Operational analytics queries
- Live Project State
- Analytics and branch tests
- Financial record persistence
- Shared design rules
- UI audit and validation
- Design System v2 Coordination Specification
- Approved UI upgrade plan
- bootstrap_admin.py
- Session caches and analytics
- coach/programs/[id]/page.tsx
- Approved Lumi UI Upgrade Design
- app/layout.tsx
- Exercise metadata and forms
- Route Coverage tests
- Turbo workspace build tasks
- Accessibility and WCAG principles
- UserAdminSheets.tsx
- tasks
- Shared API data types
- next.config.mjs
- Agent synchronization tooling
- Response and account routing
- Membership plan permissions
- Backend dependency versions
- Contract tests
- test_contract.py
- Typography Principles
- Multi Agent Session History
- _meta.ts
- Skeleton UI behavior
- Goal metadata and contracts
- Conversation access regression tests
- Password reset lifecycle tests
- Membership lifecycle regression tests
- _register
- Paginated API list loading
- Conftest tests
- Audit Regressions tests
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
- Private PWA cache rules
- Coach programs editing
- Historical Apple Fitness Design Direction
- Runtime and seed configuration
- Reserved shared package planning
- Activity capsule design rules
- Security headers and caching
- Portal notification badges
- MessagesPage
- Desktop light exercise library
- useNotifications
- Mobile light exercise library
- Desktop dark goal editor
- Desktop light goal editor
- Mobile dark goal editor
- Mobile light exercise library
- Desktop dark landing hero
- Desktop light athlete goal editor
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
- Shared portal UI primitives
- Vercel build configuration
- Unhandled application error responses
- Light activity capsule screenshot
- vercel.json
- test_goal_creation_permissions.py
- Peach Lumi logo identity
- Transparent Lumi logo identity
- Capsule chart dark screenshot
- Lumi social preview identity
- Vazirmatn font license obligations
- Jakarta Sans license obligations
- Route titles and tests
- Touch icon 152 identity
- Touch icon 167 identity
- Touch icon 180 identity
- Outlined favicon identity
- PWA icon 192 identity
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
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
- Browser pointer test shims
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
2. `API Contract v2` - 137 edges
3. `Button` - 136 edges
4. `react` - 123 edges
5. `formatPersianNumber()` - 115 edges
6. `User` - 103 edges
7. `success_response()` - 103 edges
8. `lucide-react` - 99 edges
9. `ApiClient` - 98 edges
10. `error_response()` - 89 edges

## Surprising Connections (you probably didn't know these)
- `Surprises & Discoveries` --references--> `revenue_data()`  [INFERRED]
  execplan/deployment-readiness.md → backend/app/routers/dashboard.py
- `Today's workout card — 10 November 2026` --references--> `TwilightCard()`  [INFERRED]
  docs/workout-card/REVIEW.md → apps/web/src/components/twilight/controls.tsx
- `Dated Final Engineering Report` --references--> `API Contract v2`  [EXTRACTED]
  FINAL_REPORT.md → docs/API_CONTRACT_V2.md
- `Login Page` --calls--> `Auth Router`  [INFERRED]
  .context/SESSION_LOG.md → README.md
- `check_in()` --uses--> `Branch`  [INFERRED]
  backend/app/routers/checkins.py → backend/app/models.py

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

## Communities (214 total, 63 thin omitted)

### Community 0 - "API contract and privileges"
Cohesion: 0.02
Nodes (120): Account creation role and password policy, Account status role restrictions, Account update privilege boundary, addProgramExercise, Admin messaging observer, Admin-only role reset and delete, API Contract v2, API route prefix (+112 more)

### Community 1 - "Portal data and formatting"
Cohesion: 0.07
Nodes (80): CoachesPage(), SortState, USER_STATUS, Panel(), PanelProps, QueryState(), QueryStateProps, SearchField() (+72 more)

### Community 2 - "coaches/[id]/page.tsx"
Cohesion: 0.09
Nodes (79): CoachProfilePage(), NewCoachPage(), PAYMENT_STATUS, StaffAccounts(), InfoRow(), MemberProfilePage(), NewMemberPage(), audienceLabel() (+71 more)

### Community 3 - "Directories and activity navigation"
Cohesion: 0.05
Nodes (5): ApiClient, ApiResponse, CheckIn, MembershipPlan, Payment

### Community 4 - "routers/auth.py"
Cohesion: 0.04
Nodes (68): browserslist, dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, framer-motion@^12.42.2, @hookform/resolvers@^5.4.0, lucide-react@^1.26.0 (+60 more)

### Community 5 - "athletes/[id]/page.tsx"
Cohesion: 0.08
Nodes (30): check_login_rate_limit(), create_access_token(), create_refresh_token(), decode_token(), generate_reset_token(), get_client_ip(), get_current_user(), get_optional_user() (+22 more)

### Community 6 - "Authentication and role enforcement"
Cohesion: 0.11
Nodes (39): ConfirmDialog(), ConfirmDialogProps, GoalDetailPage(), statuses, MembershipPage(), PAYMENT_METHODS, getRelativeTime(), NotificationsPage() (+31 more)

### Community 7 - "Landing artwork and workout overlays"
Cohesion: 0.07
Nodes (41): ATTENDANCE_BY_WEEKDAY, CHECK_INS_BY_HOUR, clamp(), createAthleteActivity(), createAttendanceTrend(), createMockNotifications(), createMockPrograms(), createPeakHours() (+33 more)

### Community 8 - "API schema validation"
Cohesion: 0.04
Nodes (49): Alembic temporary-database lifecycle, Atomic account and real form saves, Atomic identity validation, Audit scope and evidence boundary, Coach program workflow, Coach roster goals and messages, Cross-database FK migration work, Current browser landmarks tests (+41 more)

### Community 9 - "Authentication and onboarding forms"
Cohesion: 0.07
Nodes (29): CheckIn, check_in(), check_out(), check_out_post(), list_checkins(), qr_check_in(), void_check_in(), CheckInCreate (+21 more)

### Community 10 - "Development demo fixtures"
Cohesion: 0.06
Nodes (36): _auth(), client(), _isolate_rate_limiter(), _login(), seeded(), tokens(), _authz(), _clear_rate_limits() (+28 more)

### Community 11 - "Full stack audit evidence"
Cohesion: 0.05
Nodes (49): dependencies, @hookform/resolvers@^5.4.0, @radix-ui/react-avatar@^1.2.4, @radix-ui/react-checkbox@^1.3.9, @radix-ui/react-dialog@^1.1.21, @radix-ui/react-dropdown-menu@^2.1.22, @radix-ui/react-label@^2.1.13, @radix-ui/react-popover@^1.1.21 (+41 more)

### Community 12 - "Membership editing forms"
Cohesion: 0.06
Nodes (30): Settings, _shift_months(), _authz(), _clear_rate_limits(), client(), _email(), _ensure_checked_out(), ids() (+22 more)

### Community 13 - "schemas.py"
Cohesion: 0.09
Nodes (17): reset_and_seed_clean(), health(), lifespan(), ready(), root(), check_database(), _attendance_plan(), _ensure() (+9 more)

### Community 14 - "Program and goal form controls"
Cohesion: 0.09
Nodes (37): CheckInsPage(), handleCheckout(), handleVoid(), currentTimeInput(), errorMessage(), isToday(), resolveName(), STATUS_FILTERS (+29 more)

### Community 15 - "Monorepo workspace commands"
Cohesion: 0.05
Nodes (30): Below fold content visibility, Historical primary-solid contrast, Lazy client graph slimming, Lighthouse production method, Measured P2 performance roadmap, October Lighthouse remeasurement, Performance and UX Audit, Responsive UX followups (+22 more)

### Community 16 - "Membership approval lifecycle"
Cohesion: 0.12
Nodes (28): NewUserForm(), UserEditForm(), categories, clearGoalDraft(), goalDraftKey(), GoalForm(), GoalFormPatch, schema (+20 more)

### Community 17 - "Athlete detail coaching workflows"
Cohesion: 0.07
Nodes (25): DEFAULT_NOTIF_PREFS, escapeCsvCell(), loadNotifPrefs(), NotifPrefs, PasswordFormValues, passwordSchema, PortalProfile(), downloadHistory() (+17 more)

### Community 18 - "Workout and notification state"
Cohesion: 0.09
Nodes (22): member, mocks, mocks, goal, mocks, mocks, mocks, ControlledRow() (+14 more)

### Community 19 - "Motion and activity capsules"
Cohesion: 0.08
Nodes (21): _authz(), _branch_id(), _clear_rate_limits(), client(), _email(), ids(), _login(), _pin_rate_limit() (+13 more)

### Community 20 - "Backend Fixes tests"
Cohesion: 0.16
Nodes (25): Branch, Membership, error_response(), success_response(), create_branch(), delete_branch(), get_branch(), list_branches() (+17 more)

### Community 21 - "training_programs.py"
Cohesion: 0.13
Nodes (31): GoalCreateSheet(), CloneFields(), CloneFormValues, CloneProgramSheet(), CloneProgramValues, cloneSchema, GoalFields(), GoalFormValues (+23 more)

### Community 22 - "Button"
Cohesion: 0.08
Nodes (11): PORTALS, PORTALS, api, signIn(), HERO_PAGES, PUBLIC_ROUTES, AA_PAIRS, PORT (+3 more)

### Community 23 - "DockNav.tsx"
Cohesion: 0.07
Nodes (36): env, runs-on, steps, runs-on, steps, DATABASE_URL, E2E_PYTHON, NEXT_PUBLIC_API_URL (+28 more)

### Community 24 - "Security tests"
Cohesion: 0.09
Nodes (24): axios@^1.18.1, WorkoutExerciseRowProps, ProgramExerciseRowProps, ProgramExerciseSheetProps, api, API_BASE_URL, AthleteActivityPoint, AthleteDashboardData (+16 more)

### Community 25 - "Shared API data types"
Cohesion: 0.09
Nodes (28): labelFor(), READINESS_STATES, ReadinessWidget(), STATE_DOT, MILESTONES, READINESS_DOT, READINESS_LABELS, READINESS_STATES (+20 more)

### Community 26 - "goals/[id]/page.tsx"
Cohesion: 0.09
Nodes (13): Payment, create_payment(), get_payment(), list_payments(), update_payment(), update_payment_status(), PaymentCreate, PaymentResponse (+5 more)

### Community 27 - "Analytics chart rendering"
Cohesion: 0.13
Nodes (26): BLUSH_BADGE, MEMBER_PROGRESS_FILL, AthleteDetailPage(), goalCategoryOptions, goalCreateSchema, GoalCreateValues, membershipRank(), membershipStatusConfig (+18 more)

### Community 28 - "Web testing dependencies"
Cohesion: 0.10
Nodes (32): AthleteActivityChart(), AthleteActivityChartLazy, AthleteActivityChartProps, AthleteProgressChart(), AthleteProgressChartLazy, AthleteProgressChartProps, AttendanceTrendChart(), AttendanceTrendChartLazy (+24 more)

### Community 29 - "Authz Fixes tests"
Cohesion: 0.11
Nodes (13): MembershipPlan, _utcnow_naive(), create_plan(), delete_plan(), get_plan(), list_plans(), update_plan(), MembershipPlanCreate (+5 more)

### Community 30 - "with"
Cohesion: 0.07
Nodes (32): ALLOW_HTTP_DEPLOY, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_USE_MOCKS, build, container_name, deploy, environment (+24 more)

### Community 31 - "Account form validation"
Cohesion: 0.06
Nodes (31): devDependencies, autoprefixer@^10.5.4, eslint@^10.8.1, eslint-config-next@^16.3.8, @eslint/eslintrc@^3.2.0, jsdom@^29.1.1, @playwright/test@^1.63.0, postcss@^8.5.22 (+23 more)

### Community 32 - "Nav.Spec browser tests"
Cohesion: 0.20
Nodes (21): Conversation, Message, User, _conversation_payload(), create_conversation(), get_conversation(), _is_participant(), _last_message() (+13 more)

### Community 34 - "users.py"
Cohesion: 0.10
Nodes (25): MembershipApproval(), UserEditSheet(), BranchForm(), onSubmit(), BranchFormData, branchSchema, SettingsRow(), registerSchema (+17 more)

### Community 35 - "Continuous integration verification"
Cohesion: 0.13
Nodes (27): AssignProgramFormData, assignProgramSchema, AssignProgramSheet(), FREQUENCY_OPTIONS, InfoRow(), programStatusConfig, toIsoDate(), Field() (+19 more)

### Community 36 - "User experience laws"
Cohesion: 0.13
Nodes (25): persianFigure(), StatCard(), StatCardProps, durationLabel(), PlanFormData, PlansPage(), AthleteActivityChart(), AthleteProgressChart() (+17 more)

### Community 37 - "Dashboard and attendance responses"
Cohesion: 0.12
Nodes (23): ForgotFormData, ForgotPasswordPage(), requestLink(), forgotSchema, experienceLabels, goalLabels, OnboardingFormData, OnboardingPage() (+15 more)

### Community 38 - "Development fixture seeding"
Cohesion: 0.15
Nodes (11): Goal, _check_goal_assignment(), create_goal(), delete_goal(), get_goal(), list_goals(), update_goal(), update_goal_progress() (+3 more)

### Community 39 - "main.py"
Cohesion: 0.21
Nodes (20): ProgramExercise, TrainingProgram, add_exercise_to_program(), complete_exercise(), create_program(), delete_program(), get_program(), list_programs() (+12 more)

### Community 40 - "Project operations guidance"
Cohesion: 0.08
Nodes (11): Backend verification rerun before PR, Final graph publication destination and baseline distinction, Historical local Graphify orientation evidence, Independent review and regression corrections, Operational and physical-device evidence limits, Previous fullstack continuity, Published branch and PR 22, Reported final automated verification (+3 more)

### Community 41 - "Membership editing forms"
Cohesion: 0.13
Nodes (19): loadMockService(), MockService, mockService, MockServiceKeys, Q, QuerySnapshot, USE_MOCK, useAthleteActivity() (+11 more)

### Community 42 - "User"
Cohesion: 0.08
Nodes (24): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+16 more)

### Community 43 - "Identity and message mutations"
Cohesion: 0.16
Nodes (11): main(), change_password(), create_user(), delete_user(), get_user(), list_users(), update_user(), update_user_role() (+3 more)

### Community 44 - "TypeScript workspace configuration"
Cohesion: 0.09
Nodes (4): _iso(), test_goal_delete_rejects_unrelated_athlete(), test_goal_update_and_delete(), test_membership_plan_soft_delete_when_referenced()

### Community 45 - "Portal dashboard metrics"
Cohesion: 0.13
Nodes (18): applyGoalProgress(), invalidateMembership(), markExercise(), useChangePassword(), useCreateMembership(), useCreateMembershipPlan(), useDeleteBranch(), useFreezeMembership() (+10 more)

### Community 46 - "API contract regression tests"
Cohesion: 0.18
Nodes (15): athlete_activity(), attendance_trend(), _day_buckets(), _day_window(), membership_distribution(), _month_buckets(), _month_window(), peak_hours() (+7 more)

### Community 47 - "Operational analytics queries"
Cohesion: 0.19
Nodes (16): PaymentRowActions(), otherStatuses(), UserRowActions(), UserRowActionsProps, Header(), HeaderProps, ThemeToggle(), ThemeToggleProps (+8 more)

### Community 48 - "Live Project State"
Cohesion: 0.11
Nodes (19): IdentityFormData, identitySchema, newPasswordField, NewUserFormData, newUserSchema, NOTIFICATION_TYPE_LABEL, NOTIFICATION_TYPE_OPTIONS, ResetPasswordFormData (+11 more)

### Community 49 - "Analytics and branch tests"
Cohesion: 0.17
Nodes (15): RootError(), NotFound(), metadata, OfflinePage(), FeaturesSection(), HeroSection(), HomePage(), LandingNavigation() (+7 more)

### Community 50 - "Financial record persistence"
Cohesion: 0.09
Nodes (23): _data(), test_athlete_activity(), test_attendance_trend(), test_branch_create_update_delete(), test_branch_delete_conflicts_when_populated(), test_conversation_participant_is_athlete_for_admin(), test_conversation_participant_is_other_party_for_coach(), test_create_conversation_from_coach_side() (+15 more)

### Community 51 - "Shared design rules"
Cohesion: 0.17
Nodes (12): Exercise, _encode(), log_exception(), paginated_response(), create_exercise(), delete_exercise(), get_exercise(), list_exercises() (+4 more)

### Community 52 - "UI audit and validation"
Cohesion: 0.10
Nodes (19): Canonical grid layouts, Color hierarchy, Content sized badges, Contextual heading caps, Control geometry consistency, Design constraints, Design thinking, Elevation meaning (+11 more)

### Community 53 - "Design System v2 Coordination Specification"
Cohesion: 0.18
Nodes (17): useUnfreezeMembershipAction(), PlanForm(), onSubmit(), planSchema, toAmount(), toLatinDigits(), Field(), RegisterFormData (+9 more)

### Community 54 - "Approved UI upgrade plan"
Cohesion: 0.16
Nodes (12): athleteDockItems, athleteNavItems, iconProps, p, PortalLayoutProps, NavItem, Sidebar(), SidebarProps (+4 more)

### Community 55 - "bootstrap_admin.py"
Cohesion: 0.10
Nodes (16): Execution ledger reported completion and publication authorization, Review focus for forms navigation and viewports, Task 1 shared fields and controls completion, Task 2 shell overlays and navigation completion, Task 3 athlete goal workflow completion, Task 4 remaining athlete interactions completion, Task 5 consistency and URL state completion, Task 6 verification and handoff checklist (+8 more)

### Community 56 - "Session caches and analytics"
Cohesion: 0.21
Nodes (16): difficultyOptions, emptyExerciseValues, ExerciseForm(), ExerciseFormProps, ExerciseFormValues, exerciseSchema, ExerciseSuggestions, toExerciseFormValues() (+8 more)

### Community 57 - "coach/programs/[id]/page.tsx"
Cohesion: 0.18
Nodes (14): NewUserFormProps, adminDockItems, adminNavItems, p, AdminLayout(), AthleteLayout(), coachDockItems, coachNavItems (+6 more)

### Community 58 - "Approved Lumi UI Upgrade Design"
Cohesion: 0.11
Nodes (13): CloneProgramSheetProps, ProgramDetailsPatch, ProgramDetailsSheetProps, BadgeVariant, DIFFICULTIES, difficultyLabels, difficultyVariants, PROGRAM_STATUSES (+5 more)

### Community 59 - "app/layout.tsx"
Cohesion: 0.14
Nodes (8): FieldControlProps, FieldProps, TargetController, Props, Props, Label, labelVariants, react

### Community 60 - "Exercise metadata and forms"
Cohesion: 0.17
Nodes (16): ALL_STATUSES, EditPaymentForm(), EditPaymentFormData, editPaymentSchema, EditPaymentSheet(), NewPaymentForm(), NewPaymentFormData, newPaymentSchema (+8 more)

### Community 61 - "Route Coverage tests"
Cohesion: 0.29
Nodes (12): Page(), Page(), MessagesInner(), MessagesPage(), currentUserId(), requireUserId(), useConversation(), useConversations() (+4 more)

### Community 62 - "Turbo workspace build tasks"
Cohesion: 0.21
Nodes (12): Providers(), isValidStoredUser(), AuthContext, AuthProvider(), readStored(), RegisterData, storeFor(), StoreKind (+4 more)

### Community 63 - "Accessibility and WCAG principles"
Cohesion: 0.21
Nodes (13): buildCapsuleDays(), CapsuleCheckIn, CapsuleDay, capsulePercent(), dayKey(), FA_WEEKDAY, sessionMinutes(), NOW (+5 more)

### Community 64 - "UserAdminSheets.tsx"
Cohesion: 0.26
Nodes (10): Notification, broadcast_notification(), create_notification(), delete_notification(), list_notifications(), mark_all_as_read(), mark_as_read(), NotificationBroadcast (+2 more)

### Community 65 - "tasks"
Cohesion: 0.12
Nodes (16): dependsOn, outputs, cache, persistent, globalEnv, outputs, $schema, tasks (+8 more)

### Community 66 - "Shared API data types"
Cohesion: 0.12
Nodes (13): Focus visibility, Hover and focus content, Keyboard navigation, Non-text contrast, Reduced motion, Semantic landmarks and skip navigation, Text contrast thresholds, Text resizing and reflow (+5 more)

### Community 67 - "next.config.mjs"
Cohesion: 0.15
Nodes (9): assertDeployEnv(), assertPublicOrigin(), CONTENT_SECURITY_POLICY, __dirname, __filename, nextConfig, SECURITY_HEADERS, STATIC_ASSET_CACHE (+1 more)

### Community 68 - "Agent synchronization tooling"
Cohesion: 0.15
Nodes (13): PageTransition(), roundedMap, Shimmer, ShimmerProps, Segmented(), SegmentedOption, SegmentedProps, sizeMap (+5 more)

### Community 69 - "Response and account routing"
Cohesion: 0.15
Nodes (12): Pressable, PressableProps, DurationScale, EASE_IN_OUT, fadeInStatic, fadeInUp, noMotion, pressable (+4 more)

### Community 70 - "Membership plan permissions"
Cohesion: 0.23
Nodes (11): AthleteShell(), DOCK_ICONS, DOCK_MAX, NavIconName, NavItem, partitionNav(), AthleteNavIcon(), CheckinNavIcon() (+3 more)

### Community 71 - "Backend dependency versions"
Cohesion: 0.28
Nodes (13): patchItemQueries(), patchListQueries(), restoreQueries(), snapshotQueries(), CONTRACT_V2_METHODS, Row, useCompleteProgramExercise(), useDeleteNotification() (+5 more)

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
Cohesion: 0.19
Nodes (12): FadeInProps, FadeInScale(), hiddenTransform(), Reveal(), RevealDirection, RevealProps, ScrollReveal, StaggerContext (+4 more)

### Community 77 - "Skeleton UI behavior"
Cohesion: 0.30
Nodes (8): require_roles(), athlete_dashboard(), coach_dashboard(), _compute_streaks(), dashboard_stats(), _program_to_dict(), revenue_data(), _utcnow_naive()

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

### Community 86 - "Audit Regressions tests"
Cohesion: 0.17
Nodes (9): bodoni, estedad, estedadLatin, metadata, montserrat, RootLayout(), vazirmatn, viewport (+1 more)

### Community 87 - "Goal"
Cohesion: 0.27
Nodes (7): get_db(), DailyReadiness, get_readiness(), readiness_history(), ReadinessInput, save_readiness(), today()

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
Cohesion: 0.24
Nodes (10): DemoAccount, LoginPage(), MOCK_DEMO_ACCOUNTS, SEED_DEMO_ACCOUNTS, SignInContent(), StaggerContainer(), StaggerItem(), StaggerItemProps (+2 more)

### Community 93 - "Deployment readiness review — 10 November 2026"
Cohesion: 0.26
Nodes (10): AthleteNavIcon(), CheckinNavIcon(), HomeNavIcon(), IconProps, ProgressNavIcon(), WorkoutNavIcon(), DockIconKind, DockNav() (+2 more)

### Community 95 - "Animated metric tiles"
Cohesion: 0.18
Nodes (10): Accessible state semantics, Button feedback timing, Error recovery state, Hover and active technique palettes, Interaction and Control Principles, Navigation link treatment, Nine-state button contract, Orthogonal button type style state (+2 more)

### Community 96 - "Portal error recovery views"
Cohesion: 0.24
Nodes (10): UserSheetProps, DirectoryColumn, UserDirectoryProps, NewConversationSheetProps, AuthContextType, AuthResponse, AuthPayload, AuthTokens (+2 more)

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

### Community 103 - "Private PWA cache rules"
Cohesion: 0.31
Nodes (6): Props, Props, WorkoutPlayerExercise, WorkoutPlayerRoutine, soundEngine, framer-motion

### Community 104 - "Coach programs editing"
Cohesion: 0.22
Nodes (8): Clean Mock Data and Deploy to Worker Implementation Plan, Global Constraints, Review Focus, Task 1: Purge Mock/Fake Data and Disable Mock Service, Task 2: Worker Node Selection and Server Preparation, Task 3: Containerization & Docker Compose Setup for Worker 1, Task 4: Deployment Execution and Database Initialization on Worker 1, Task 5: Live Verification & Quality Gates

### Community 105 - "Historical Apple Fitness Design Direction"
Cohesion: 0.29
Nodes (5): Meter(), MeterProps, toneMap, DURATION, EASE_OUT

### Community 106 - "Runtime and seed configuration"
Cohesion: 0.46
Nodes (4): AdminError(), AthleteError(), CoachError(), PortalErrorView()

### Community 107 - "Reserved shared package planning"
Cohesion: 0.39
Nodes (4): _origin_allowed(), test_explicit_origin_list_still_allowed(), test_foreign_origin_not_allowed_by_regex(), test_preview_origin_allowed_by_regex()

### Community 108 - "Activity capsule design rules"
Cohesion: 0.25
Nodes (8): Activity ring and actions demo, Category and workout row demo, Copied semantic palette, Dark and light comparison panes, Dual Theme Design Preview, Stats and personal accent demo, Theme palette swatches, Weekly pill track demo

### Community 109 - "Security headers and caching"
Cohesion: 0.29
Nodes (6): Atomic context commit, Cairn tool ownership, Live state and Cairn plan, Multi-Agent Sync Protocol v2, Session lock, Claude Native Adapter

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

### Community 117 - "Desktop light goal editor"
Cohesion: 0.33
Nodes (3): entries, library, m

### Community 118 - "Mobile dark goal editor"
Cohesion: 0.33
Nodes (6): Exercise UI Review, Exercise UI completion — 2026-11-10, Fresh verification, Integration and limits, Result, Visual evidence

### Community 119 - "Mobile light exercise library"
Cohesion: 0.33
Nodes (5): Planned API client package, Planned config package, Planned UI package, Reserved Shared Turbo Workspaces, Shared workspaces empty by design

### Community 120 - "Desktop dark landing hero"
Cohesion: 0.70
Nodes (4): getOnlineServerSnapshot(), getOnlineSnapshot(), OfflineRetry(), subscribeOnline()

### Community 121 - "Desktop light athlete goal editor"
Cohesion: 0.60
Nodes (4): PortalBadgeCounts, usePortalBadgeCounts(), useNotifications(), useUnreadMessageCount()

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

### Community 141 - "Shared portal UI primitives"
Cohesion: 0.50
Nodes (4): Active-day capsule display, Activity history portrait screenshot, Attendance duration table, Floating dock navigation

### Community 142 - "Vercel build configuration"
Cohesion: 0.50
Nodes (4): Landing action buttons, Lumi wordmark, Portrait Lumi landing screenshot, Women gym platform hero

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

### Community 153 - "Jakarta Sans license obligations"
Cohesion: 0.50
Nodes (3): buildCommand, framework, $schema

### Community 156 - "Touch icon 167 identity"
Cohesion: 0.50
Nodes (4): UI Screenshot: Dark Desktop Workout Page, Lumi Wellness App, UI Screenshot: Dark Desktop Workout Player, UI Screenshot: Dark Mobile Workout Page

### Community 157 - "Touch icon 180 identity"
Cohesion: 0.67
Nodes (3): Activity readout and table, Capsule chart light screenshot, Rose capsule chart

### Community 158 - "Outlined favicon identity"
Cohesion: 0.67
Nodes (3): Capsule chart hover screenshot, Dark pink capsule chart, Hover duration tooltip

### Community 159 - "PWA icon 192 identity"
Cohesion: 0.67
Nodes (3): Capsule chart dark screenshot, Dark activity capsule state, Persian activity summary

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
- **470 isolated node(s):** `Reported final automated verification`, `Execution ledger reported completion and publication authorization`, `Approved design status and preserved identity`, `Previous fullstack continuity`, `UI audit scope and baseline` (+465 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1346 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **63 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `app/layout.tsx` to `Portal data and formatting`, `coaches/[id]/page.tsx`, `routers/auth.py`, `Authentication and role enforcement`, `Program and goal form controls`, `Membership approval lifecycle`, `Athlete detail coaching workflows`, `Workout and notification state`, `training_programs.py`, `Lumi social preview identity`, `Vazirmatn font license obligations`, `Shared API data types`, `Analytics chart rendering`, `Web testing dependencies`, `users.py`, `Continuous integration verification`, `User experience laws`, `Dashboard and attendance responses`, `Membership editing forms`, `Portal dashboard metrics`, `Operational analytics queries`, `Live Project State`, `Analytics and branch tests`, `Design System v2 Coordination Specification`, `Approved UI upgrade plan`, `Session caches and analytics`, `coach/programs/[id]/page.tsx`, `Exercise metadata and forms`, `Route Coverage tests`, `Turbo workspace build tasks`, `Accessibility and WCAG principles`, `Agent synchronization tooling`, `Response and account routing`, `Membership plan permissions`, `Typography Principles`, `Multi Agent Session History`, `Agent session history`, `Deployment readiness review — 10 November 2026`, `Dual Theme Design Preview`, `Private PWA cache rules`, `Historical Apple Fitness Design Direction`, `Runtime and seed configuration`, `Desktop dark landing hero`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `Reported final automated verification`, `Execution ledger reported completion and publication authorization`, `Approved design status and preserved identity` to the rest of the system?**
  _470 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API contract and privileges` be split into smaller, more focused modules?**
  _Cohesion score 0.015503875968992248 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `Portal data and formatting` to `coaches/[id]/page.tsx`, `Authentication and role enforcement`, `Membership approval lifecycle`, `Athlete detail coaching workflows`, `training_programs.py`, `Vazirmatn font license obligations`, `Shared API data types`, `Analytics chart rendering`, `Web testing dependencies`, `users.py`, `Continuous integration verification`, `User experience laws`, `Operational analytics queries`, `Analytics and branch tests`, `Approved UI upgrade plan`, `app/layout.tsx`, `Route Coverage tests`, `Accessibility and WCAG principles`, `Agent synchronization tooling`, `Response and account routing`, `Paginated API list loading`, `Deployment readiness review — 10 November 2026`, `Historical Apple Fitness Design Direction`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Portal data and formatting` be split into smaller, more focused modules?**
  _Cohesion score 0.07049504950495049 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Shared API data types` to `Portal data and formatting`, `coaches/[id]/page.tsx`, `routers/auth.py`, `Authentication and role enforcement`, `Program and goal form controls`, `Membership approval lifecycle`, `Athlete detail coaching workflows`, `test_goal_creation_permissions.py`, `Peach Lumi logo identity`, `Transparent Lumi logo identity`, `Analytics chart rendering`, `users.py`, `Continuous integration verification`, `User experience laws`, `Dashboard and attendance responses`, `Operational analytics queries`, `Live Project State`, `Analytics and branch tests`, `Design System v2 Coordination Specification`, `Approved UI upgrade plan`, `Session caches and analytics`, `coach/programs/[id]/page.tsx`, `Exercise metadata and forms`, `Route Coverage tests`, `Accessibility and WCAG principles`, `Agent session history`, `Deployment readiness review — 10 November 2026`, `Dual Theme Design Preview`, `Private PWA cache rules`, `Runtime and seed configuration`, `Desktop dark landing hero`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `coaches/[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0892929292929293 - nodes in this community are weakly interconnected._