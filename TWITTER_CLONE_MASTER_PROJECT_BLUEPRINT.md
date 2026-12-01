# TWITTER CLONE MVP --- MASTER PROJECT BLUEPRINT

**Project:** Twitter-style social networking application\
**Source brief:** *Project Brief: Twitter Clone MVP* (November 30,
2026)\
**Planning horizon:** Approximately 17 working days × 4 hours = 68
hours\
**Primary coding environment:** Antigravity IDE on Windows\
**Repository:** `https://github.com/harshshetty-422/twitter-clone-mvp`\
**Project directory:**
`C:\Users\Harshavardhan\Desktop\twitter-clone-mvp`

> This is the master plan for the entire project. It covers product
> scope, architecture, data, repository structure, implementation
> phases, quality requirements, deployment, documentation and mentor
> preparation. It is a living document: update it when a decision is
> made or the implementation changes.

------------------------------------------------------------------------

# 1. Project mission

Build, test and deploy a professional Twitter-style social networking
MVP that satisfies every mandatory requirement in the professor's
project brief.

The project has three equally important outcomes:

1.  **Working product:** all eight required features work end to end on
    the deployed application.
2.  **Code ownership:** the developer understands the purpose, logic,
    execution flow and relationships of the important folders, files,
    functions, components, hooks, types and API endpoints.
3.  **Technical defence:** the developer can explain the chosen
    technologies, rejected alternatives, architecture, database design,
    security, trade-offs and limitations.

AI tools may perform much of the implementation, but generated code must
be inspected, tested and understood. Code generation alone does not
count as completion.

## 1.1 Definition of success

The project is ready for submission when:

-   All eight required features work on the live deployment.
-   Two test accounts can demonstrate following and real-time
    notifications.
-   The interface is consistent, responsive and based on a custom design
    system.
-   Light and dark themes work.
-   Reusable components are documented in Storybook and Storybook has
    its own public deployment.
-   API inputs are validated.
-   Authentication and ownership permissions are enforced by the
    backend.
-   TypeScript is used throughout without using `any` to silence errors.
-   Loading, empty and error states are present wherever data is
    fetched.
-   The repository has meaningful incremental Git commits.
-   `.env.example`, README, `DECISIONS.md` and an architecture diagram
    are present.
-   The developer can explain the important code and demonstrate the app
    in a 20--30 minute evaluation.

------------------------------------------------------------------------

# 2. Source-of-truth requirements and scope

The professor's PDF is the authority for mandatory requirements. This
plan organises those requirements but does not replace them.

## 2.1 The eight mandatory MVP features

  -----------------------------------------------------------------------
  ID                      Feature                 Required behaviour
  ----------------------- ----------------------- -----------------------
  F1                      Accounts                Sign up, log in, log
                                                  out; protect routes
                                                  that require a user

  F2                      Profiles                Display name, username,
                                                  bio, avatar; profile
                                                  shows user's posts,
                                                  follower count and
                                                  following count

  F3                      Posting                 Create text posts up to
                                                  280 characters,
                                                  optionally attach one
                                                  image, delete own posts

  F4                      Follow                  Follow and unfollow
                                                  other users

  F5                      Home feed               Posts from people the
                                                  user follows, newest
                                                  first, load more as the
                                                  user scrolls

  F6                      Likes                   Like and unlike; count
                                                  updates instantly in
                                                  the UI

  F7                      Replies                 Reply to a post; view a
                                                  post with its replies

  F8                      Notifications           Notify on follow, like
                                                  and reply; new
                                                  notifications appear in
                                                  real time without a
                                                  page refresh
  -----------------------------------------------------------------------

## 2.2 Explicitly out of scope

Do not build these until all eight features above are deployed and
working:

-   Direct messages
-   Reposts and quote posts
-   Hashtags and trends
-   Search
-   Video
-   Bookmarks
-   Verification
-   Advertisements
-   Recommendation algorithms

## 2.3 Important scope discipline

Some details are not specified by the brief. They must be treated as
implementation decisions, not falsely described as professor
requirements. Examples:

-   Whether profiles are visible to logged-out visitors.
-   Whether the home feed includes the signed-in user's own posts.
-   Whether profile editing is included.
-   Whether notifications have read/unread status.
-   Whether replies have a character limit or can themselves have
    replies.
-   Exact image size and file-type limits.
-   Exact ordering of replies.
-   Whether users receive notifications for their own actions.

Choose sensible, minimal behaviour, document it in `DECISIONS.md`, and
avoid expanding the MVP unnecessarily.

------------------------------------------------------------------------

# 3. Users, roles and permissions

## 3.1 Visitor

A visitor is not authenticated.

-   Can reach sign-up and login.
-   Cannot access protected routes or perform authenticated actions.
-   Must be redirected to an appropriate authentication flow or shown an
    access restriction when opening a protected route.
-   Must not be treated as authenticated merely because a browser sends
    a user ID.

Whether visitors can view public profiles or posts is a separate
route-policy decision.

## 3.2 Authenticated user

A signed-in user can:

-   View the home feed.
-   View profiles.
-   Create posts.
-   Upload one optional image with a post.
-   Delete posts they own.
-   Follow and unfollow other users.
-   Like and unlike posts.
-   Reply to posts.
-   View their notifications.
-   Receive real-time notifications.

## 3.3 Mandatory permission rules

-   Only the owner of a post can delete it.
-   The backend must verify the authenticated identity for protected
    operations.
-   The backend must not blindly trust a user ID supplied by the
    frontend.
-   Users must not be able to read another user's private notification
    data.
-   Follow, like and reply records must be associated with the verified
    actor.
-   Frontend button visibility is not a substitute for backend
    authorisation.

------------------------------------------------------------------------

# 4. Application screens and navigation

The exact route names can be finalised during scaffolding. The following
is the product-level screen inventory.

  -----------------------------------------------------------------------
  Screen                  Purpose                 Main content/actions
  ----------------------- ----------------------- -----------------------
  Sign up                 Create account          Registration form,
                                                  validation, link to
                                                  login

  Login                   Authenticate            Login form, validation,
                                                  link to sign up

  Home / Feed             Main social timeline    Composer, feed posts,
                                                  like/reply controls,
                                                  pagination

  Profile                 Show a user's identity  Avatar, display name,
                          and activity            username, bio, posts,
                                                  follower/following
                                                  counts, follow control

  Post detail             View a post and its     Original post, replies,
                          conversation            reply composer

  Notifications           Show activity involving Follow, like and reply
                          the current user        notifications, live
                                                  updates

  Not found / unavailable Handle invalid or       Clear explanation and
                          unavailable routes      navigation back
  -----------------------------------------------------------------------

## 4.1 Shared authenticated application shell

A proposed shared shell should provide:

-   Consistent brand identity.
-   Navigation to Home, Profile and Notifications.
-   Current-user avatar or account identity.
-   Logout access.
-   Main content area.
-   Responsive desktop and mobile navigation.

Use shared layout components. Do not implement unrelated navigation
systems on every page.

## 4.2 Navigation behaviour

-   Successful authentication takes the user into the authenticated
    experience.
-   Home opens the followed-users feed.
-   Selecting an author opens that author's profile.
-   Selecting a post or reply action opens its post detail view.
-   Notifications opens the current user's notification list.
-   Logout ends the session and removes access to protected content.

------------------------------------------------------------------------

# 5. Selected technology stack

The PDF fixes some technologies and allows choices for others. The
project context records the following intended selections.

  -----------------------------------------------------------------------
  Layer                   Technology              Status
  ----------------------- ----------------------- -----------------------
  Language                TypeScript, frontend    Fixed by brief
                          and backend             

  Frontend                Next.js with App Router Fixed by brief

  Styling                 Tailwind CSS            Fixed by brief

  UI foundation           shadcn/ui, customised   Fixed by brief

  Component documentation Storybook               Fixed by brief

  Data fetching/state     TanStack Query          Fixed by brief

  Frontend hosting        Vercel                  Fixed by brief

  Backend                 Node.js + Express,      Selected option
                          always-on server model  

  Backend hosting         Render                  Selected option

  Database                Supabase PostgreSQL     Selected option

  Authentication          Supabase Auth           Follows Supabase choice

  Real-time notifications Socket.io               Selected option; brief
                                                  suggests it

  Image hosting           Cloudinary              Selected option
  -----------------------------------------------------------------------

These choices are the current project direction, not a substitute for
the Day 2 research. Verify current provider behaviour, free-tier limits,
connection support and integration details before committing to
implementation.

## 5.1 Preliminary reasons for the selected stack

-   **TypeScript:** static type checking and shared language across
    frontend/backend.
-   **Next.js App Router:** structured frontend routes, layouts and
    React application framework.
-   **Tailwind CSS:** utility-based styling that can consume central
    design tokens.
-   **shadcn/ui:** customisable reusable component foundation rather
    than an unchanged default UI.
-   **Storybook:** develop and document components independently.
-   **TanStack Query:** server-state fetching, caching, mutations,
    loading/error states and cache updates.
-   **Vercel:** hosting for the Next.js frontend.
-   **Express:** separate API backend and a server process that can host
    Socket.io.
-   **Render:** selected hosting for the Express service; verify current
    free-service behaviour, sleep/spin-down limitations and WebSocket
    support.
-   **Supabase PostgreSQL:** relational data and relationships between
    users, posts, follows, likes, replies and notifications.
-   **Supabase Auth:** authentication integrated with the selected
    database ecosystem.
-   **Socket.io:** event-driven real-time delivery of new notifications.
-   **Cloudinary:** image upload, storage, delivery and optimisation
    without using AWS S3.

For each of the five decisions identified in the PDF---database, backend
model, authentication, real-time approach and image
hosting---`DECISIONS.md` must explain what was selected, what was
rejected and why. Also document other significant decisions such as the
theme.

------------------------------------------------------------------------

# 6. Target architecture

## 6.1 High-level system

``` text
                         USER / BROWSER
                               |
                               v
                  NEXT.JS FRONTEND (VERCEL)
                  - App Router and UI
                  - shadcn/ui + Tailwind
                  - TanStack Query
                  - Auth session handling
                       |             ^
             HTTPS API |             | API responses
                       v             |
                NODE.JS + EXPRESS API
                     (RENDER)
                  - Authentication
                    verification
                  - Zod validation
                  - Business logic
                  - Authorisation
                  - REST API routes
                  - Socket.io server
                    |       |       |
                    v       v       v
              SUPABASE  CLOUDINARY  SOCKET.IO
              AUTH +    IMAGE      REAL-TIME
              POSTGRES  SERVICE    EVENTS
```

This is a conceptual diagram. The exact request and credential flows
must be documented after architecture research and implementation.

## 6.2 Responsibility boundaries

**Next.js frontend** - Displays screens and components. - Collects user
input. - Calls backend endpoints. - Manages server data through TanStack
Query. - Presents loading, empty, error and success states. - Connects
to the real-time notification service using the approved authentication
approach.

**Express backend** - Exposes API endpoints. - Verifies the
authenticated user. - Validates request data. - Enforces permissions and
business rules. - Reads and writes application data. - Coordinates
notification creation and real-time delivery. - Handles secure
image-upload operations as designed.

**Supabase Auth** - Handles user authentication and sessions. - Supplies
identity/session evidence that the backend must verify.

**Supabase PostgreSQL** - Stores persistent application data and
relationships.

**Cloudinary** - Stores and delivers post images. - Sensitive upload
credentials must not be exposed in frontend code.

**Socket.io** - Delivers real-time notification events to the correct
authenticated recipient. - Must not be the only storage for
notifications; notifications need durable database records.

## 6.3 Request lifecycle

A typical protected data operation should follow a deliberate path:

1.  User interacts with a frontend component.
2.  Frontend sends a request to the Express API with the required
    authentication evidence.
3.  Authentication middleware verifies the caller.
4.  Zod validates request parameters/body.
5.  Route/controller invokes the relevant business logic.
6.  Backend checks ownership/permissions.
7.  Database operation reads or changes data.
8.  Backend returns a structured response.
9.  TanStack Query updates or invalidates relevant cached data.
10. UI reflects the result and handles errors.

Actual files and execution order may differ. Explain the implementation
that exists rather than forcing every endpoint into an inaccurate
generic description.

## 6.4 Authentication and security questions to settle

-   How the frontend obtains and retains the Supabase Auth session.
-   How the frontend sends authentication evidence to Express.
-   How Express verifies that evidence using a trusted server-side
    method.
-   How expired or invalid sessions are handled.
-   How Socket.io authenticates connections.
-   How a socket is associated with only the authenticated user's
    notification channel/room.
-   How secrets are stored in environment variables.
-   Whether the backend uses a server-side Supabase client and which
    credentials it is permitted to use.

Never place service-role secrets or Cloudinary API secrets in
browser-exposed variables.

------------------------------------------------------------------------

# 7. Conceptual data model

Design the model before implementing feature endpoints. The main
entities required by the project brief are:

1.  Users / profiles
2.  Posts
3.  Follows
4.  Likes
5.  Replies
6.  Notifications

A conceptual relationship outline:

``` text
USER
  |---- creates many POSTS
  |---- follows many USERS (FOLLOW relationships)
  |---- is followed by many USERS (FOLLOW relationships)
  |---- likes many POSTS (LIKE relationships)
  |---- creates many REPLIES
  |---- receives many NOTIFICATIONS

POST
  |---- belongs to one author USER
  |---- can have an optional image
  |---- can have many LIKES
  |---- can have many REPLIES
  |---- can cause NOTIFICATIONS for its author
```

## 7.1 Entity responsibilities

**Users / profiles** - Identity reference associated with
authentication. - Display name. - Username. - Bio. - Avatar
reference/URL. - Created/updated timestamps as appropriate.

**Posts** - Author reference. - Text content. - Optional image
reference/URL. - Creation timestamp.

**Follows** - Follower user reference. - Followed user reference. -
Relationship timestamp.

**Likes** - User reference. - Post reference. - Like timestamp.

**Replies** - Author reference. - Parent post reference. - Reply
content. - Creation timestamp.

**Notifications** - Recipient reference. - Actor reference. -
Notification type (follow, like or reply). - Relevant target reference
(such as post or profile relationship, as appropriate). - Creation
timestamp. - Optional read status only if that behaviour is deliberately
included.

## 7.2 Integrity rules to plan

-   Username uniqueness.
-   No duplicate follow relationship for the same pair.
-   No duplicate like by the same user on the same post.
-   Valid foreign-key relationships.
-   Post ownership enforced on delete.
-   A reply must reference a valid post.
-   A notification must reference the intended recipient and valid
    activity.
-   Counts should be derived or maintained in a way that cannot silently
    drift.

Exact columns, SQL types, indexes, constraints, cascade behaviour and
query design belong in `DATABASE_SCHEMA.md` and must be reviewed before
migrations are applied.

------------------------------------------------------------------------

# 8. API surface plan

This is an endpoint planning checklist, not a final API contract. Exact
URLs, methods, payloads and response types must be defined in
`API_SPEC.md` before or alongside implementation.

  -----------------------------------------------------------------------
  API area                            Operations needed
  ----------------------------------- -----------------------------------
  Auth/session integration            Verify current authenticated
                                      identity; coordinate with Supabase
                                      Auth

  Profiles                            Retrieve profile and profile posts;
                                      retrieve follower/following counts

  Posts                               Create post; list relevant posts;
                                      retrieve one post; delete own post

  Uploads                             Securely prepare or perform
                                      Cloudinary upload according to
                                      chosen flow

  Follows                             Follow user; unfollow user;
                                      retrieve relationship/count data as
                                      needed

  Feed                                Retrieve followed-users feed newest
                                      first; paginate/load more

  Likes                               Like post; unlike post; retrieve
                                      relevant like state/count

  Replies                             List replies for a post; create
                                      reply

  Notifications                       Retrieve current user's
                                      notifications; support persisted
                                      notification history

  Real-time                           Authenticated Socket.io connection
                                      and notification event delivery
  -----------------------------------------------------------------------

## 8.1 API engineering rules

-   Every endpoint validates relevant params, query strings and body
    input with Zod or an equivalent schema library.
-   Use proper TypeScript request/response types.
-   Authentication and authorisation are enforced on the backend.
-   Return consistent status codes and safe error responses.
-   Do not expose secrets, stack traces or internal provider
    credentials.
-   Avoid trusting client-provided ownership IDs.
-   Prevent duplicate follows and likes with database constraints as
    well as application logic.
-   Add tests for success, invalid input, unauthenticated access and
    forbidden actions.

------------------------------------------------------------------------

# 9. Frontend design system and Storybook

The brief requires a designed system, not a collection of disconnected
pages.

## 9.1 Design tokens

Define central tokens for:

-   Brand colours.
-   Neutral colours.
-   Semantic colours: success, warning and error.
-   Typography scale.
-   Spacing scale.
-   Border radius.
-   Shadows.

Tokens should live centrally in the Tailwind/CSS-variable configuration
and be shared across light and dark themes.

## 9.2 Reusable components

Likely components include:

-   Button and icon button.
-   Text input and textarea.
-   Form field and validation message.
-   Avatar.
-   Dialog/confirmation dialog.
-   Navigation item and application shell.
-   Post composer.
-   Post card.
-   Like control.
-   Follow control.
-   Reply composer and reply item.
-   Notification item/list.
-   Loading skeleton.
-   Empty state.
-   Error state.

These are candidate components. Keep the library appropriately small and
reusable; do not abstract every line into a component.

## 9.3 Storybook requirements

-   Set up Storybook in the repository.
-   Document every reusable component.
-   Cover relevant variants and states: default, hover, focus, disabled,
    loading, empty and error.
-   Include a page showing colour tokens and typography.
-   Ensure stories work independently of the production app where
    appropriate.
-   Deploy Storybook at its own public URL.

## 9.4 Accessibility

-   Readable contrast in light and dark modes.
-   Keyboard-accessible interactive elements.
-   Visible focus states.
-   Accessible labels for inputs and controls.
-   Clear validation and error messages.
-   Do not rely on colour alone to communicate state.

------------------------------------------------------------------------

# 10. Proposed repository structure

The exact structure must be checked against the generated framework
conventions and kept understandable. A practical monorepo-style
structure for this project could be:

``` text
twitter-clone-mvp/
|
|-- apps/
|   |-- web/                    # Next.js frontend
|   |   |-- public/
|   |   |-- src/
|   |       |-- app/            # App Router pages and layouts
|   |       |-- components/     # App-specific components
|   |       |-- features/       # Feature-oriented UI and hooks
|   |       |-- lib/            # Frontend utilities and clients
|   |       |-- providers/      # Query/theme/auth providers
|   |       |-- styles/
|   |-- api/                    # Express backend
|       |-- src/
|           |-- config/
|           |-- middleware/
|           |-- modules/
|           |   |-- profiles/
|           |   |-- posts/
|           |   |-- follows/
|           |   |-- likes/
|           |   |-- replies/
|           |   |-- notifications/
|           |-- routes/
|           |-- services/
|           |-- sockets/
|           |-- utils/
|           |-- app.ts
|           |-- server.ts
|
|-- packages/
|   |-- shared/                 # Shared types/schemas only when justified
|
|-- docs/
|   |-- PROJECT_BLUEPRINT.md
|   |-- DATABASE_SCHEMA.md
|   |-- API_SPEC.md
|   |-- ARCHITECTURE.md
|   |-- decisions/              # Optional supporting research notes
|
|-- .env.example
|-- .gitignore
|-- package.json                # If using workspace setup
|-- README.md
|-- DECISIONS.md
```

This is a proposed target, not an instruction to create every folder
immediately. Antigravity must first inspect the repository and explain
whether a workspace/monorepo setup is appropriate. Avoid unnecessary
packages and empty placeholder folders. Storybook configuration may live
with the frontend app.

The frontend and backend should remain clearly separated. Shared
types/schemas should be introduced only when they reduce duplication
without coupling the applications unnecessarily.

------------------------------------------------------------------------

# 11. Engineering standards

These are mandatory standards from the professor's brief.

## 11.1 TypeScript

-   TypeScript throughout frontend and backend.
-   Do not use `any` to silence errors.
-   Use explicit types for important data, function inputs and outputs.
-   Prefer safe narrowing and validation over unsafe casts.

## 11.2 Validation

-   Validate every API endpoint.
-   Use Zod or an equivalent schema library.
-   Validate untrusted input at the boundary.
-   Do not assume frontend validation is sufficient.

## 11.3 Secrets and configuration

-   Never commit secrets.
-   Use environment variables.
-   Maintain `.env.example` with variable names and safe placeholders
    only.
-   Keep frontend-exposed environment variables limited to values safe
    for the browser.
-   Check Git status before committing configuration changes.

## 11.4 Git

-   Make small, meaningful commits.
-   Push changes regularly from the beginning.
-   Do not make one massive final commit.
-   Use commit messages that describe the actual change.
-   Keep the main branch in a runnable state where practical.

## 11.5 UI states

Every data-fetching screen needs loading, empty and error states.
Mutations should communicate pending, success and failure.

## 11.6 Responsive design

-   Support mobile and desktop.
-   Prevent horizontal overflow.
-   Keep controls usable at narrow widths.
-   Make feed, forms, profile and post detail layouts responsive.

## 11.7 Documentation

README must explain: - What the app does. - Its architecture. - How to
install and run it locally. - Required environment variables. - Setup
instructions.

Also maintain `DECISIONS.md` and an architecture diagram.

------------------------------------------------------------------------

# 12. Full implementation roadmap --- 17 working days

The schedule assumes approximately four hours on each of 17 working days
(68 hours total). It is a target plan, not permission to skip tests or
claim unfinished work is complete.

## Phase 1 --- Product, architecture and setup

### Day 1 --- Whole-project product blueprint

-   Convert the professor's brief into a requirements checklist.
-   Define all eight features.
-   Define screens, navigation and user journeys.
-   Define permissions and key UI states.
-   Record ambiguous product rules.
-   Save this master plan as `PROJECT_BLUEPRINT.md`.

**Output:** `PROJECT_BLUEPRINT.md`.

### Day 2 --- Architecture, technology decisions and database

-   Research the five decisions named in the brief.
-   Confirm the compatibility of the selected stack.
-   Understand server vs serverless and why Express is being used.
-   Design the conceptual and detailed database schema.
-   Plan authentication verification.
-   Plan notification persistence and Socket.io delivery.
-   Compare Cloudinary with the allowed image-hosting alternative.
-   Draft the architecture diagram and decision log.

**Output:** `DATABASE_SCHEMA.md`, `ARCHITECTURE.md`, `DECISIONS.md`.

### Day 3 --- API plan, repository structure and boilerplate

-   Define API endpoint contracts.
-   Inspect the current repository.
-   Decide and document the practical frontend/backend workspace
    structure.
-   Scaffold Next.js App Router frontend.
-   Scaffold Express TypeScript backend.
-   Add shared development scripts only where useful.
-   Add environment-variable examples and safe `.gitignore`.
-   Add health-check endpoint and basic frontend/backend connectivity.
-   Push a small setup commit.
-   Deploy a minimal frontend and backend if the service configuration
    is ready.

**Output:** runnable frontend/backend skeleton, `API_SPEC.md`, initial
deployments where feasible.

## Phase 2 --- Foundation and accounts

### Day 4 --- Design system and Storybook

-   Configure Tailwind and central CSS-variable tokens.
-   Define brand, neutral and semantic colours.
-   Define typography, spacing, radius and shadows.
-   Implement light/dark theme foundation.
-   Add initial shared components.
-   Set up Storybook and initial stories.

**Learn:** components, props, Tailwind, CSS variables, theme tokens and
reusable UI.

### Day 5 --- Express backend foundation

-   Configure Express app and server entry point.
-   Add route organisation.
-   Add error-handling middleware.
-   Add request validation foundation with Zod.
-   Add authentication middleware structure.
-   Add Supabase server-side client/configuration as designed.
-   Add health endpoint and tests.

**Learn:** Node.js, Express, HTTP, routes, middleware, TypeScript and
validation.

### Day 6 --- Authentication

-   Integrate Supabase Auth.
-   Implement sign-up, login and logout.
-   Handle frontend session state.
-   Protect authenticated routes.
-   Verify authenticated requests in Express.
-   Test unauthenticated and invalid-session access.

**Learn:** authentication vs authorisation, sessions, tokens and
protected routes.

### Day 7 --- Profiles

-   Retrieve profile information.
-   Display display name, username, bio and avatar.
-   Display profile posts.
-   Display follower and following counts.
-   Add appropriate profile loading, empty and error states.
-   Add profile navigation.

**Learn:** relational queries, API requests, data fetching and component
composition.

**Milestone:** authentication and profile functionality work on the
deployed app.

## Phase 3 --- Core social features

### Day 8 --- Posts and images

-   Implement post creation.
-   Enforce the 280-character maximum.
-   Integrate Cloudinary using a secure flow.
-   Support one optional image.
-   Display post cards.
-   Implement delete-own-post permission checks.
-   Test image and post failure scenarios.

**Learn:** CRUD, upload flow, validation, ownership and backend
security.

### Day 9 --- Follow system

-   Implement follow and unfollow.
-   Prevent duplicate relationships.
-   Display current follow state.
-   Update follower/following counts.
-   Prepare the follow notification trigger.

**Learn:** many-to-many relationships, constraints and relational
queries.

### Day 10 --- Home feed

-   Retrieve posts from followed users.
-   Order newest first.
-   Implement pagination/infinite scrolling.
-   Integrate TanStack Query.
-   Handle empty, loading and error states.
-   Test with multiple accounts and different follow relationships.

**Learn:** joins, filtering, sorting, pagination, caching and query
keys.

### Day 11 --- Likes

-   Implement like and unlike.
-   Prevent duplicate likes.
-   Update the count instantly using an appropriate optimistic-update
    strategy.
-   Reconcile failed requests.
-   Prepare the like notification trigger.

**Learn:** mutations, cache updates, optimistic UI and rollback.

### Day 12 --- Replies

-   Implement individual post detail view.
-   Retrieve replies for a post.
-   Create replies.
-   Display the conversation.
-   Prepare the reply notification trigger.
-   Test features 1--7 together.

**Learn:** related records, API integration and debugging.

**Milestone:** all seven core features work end to end.

## Phase 4 --- Real-time notifications

### Day 13 --- Notification persistence and Socket.io backend

-   Create notification records for follows, likes and replies.
-   Configure Socket.io on the Express server.
-   Authenticate socket connections.
-   Associate connections with the correct user.
-   Deliver events only to the intended recipient.
-   Test persistence independently of live delivery.

**Learn:** WebSockets, Socket.io, events, rooms and server-side
identity.

### Day 14 --- Notification frontend and integration

-   Build notification list and notification item.
-   Fetch persisted notifications.
-   Connect frontend socket client.
-   Display incoming notifications without page refresh.
-   Handle disconnect and reconnect.
-   Test two accounts in separate sessions.
-   Confirm notifications remain available after offline periods.

**Learn:** socket listeners, event handling, reconnection and real-time
UI updates.

**Milestone:** all eight features work together.

## Phase 5 --- Quality, delivery and evaluation

### Day 15 --- Quality and polish

-   Complete responsive layouts.
-   Verify light/dark themes.
-   Review keyboard accessibility and focus.
-   Complete loading, empty and error states.
-   Expand Storybook coverage.
-   Run end-to-end/manual feature testing.
-   Fix high-priority bugs.

### Day 16 --- Final deployment and documentation

-   Verify production environment variables.
-   Deploy/verify frontend on Vercel.
-   Deploy/verify Express backend on Render.
-   Deploy Storybook at its own public URL.
-   Finalise README.
-   Finalise `DECISIONS.md`.
-   Add architecture diagram.
-   Finalise `.env.example`.
-   Verify public GitHub repository and commit history.
-   Test the deployed application with two test accounts.

### Day 17 --- Mentor preparation and mock viva

-   Prepare a 20--30 minute demo.
-   Explain the architecture diagram.
-   Explain database relationships and important queries.
-   Defend the five technology choices.
-   Explain folder-by-folder responsibilities.
-   Practise random-file and random-code-snippet questions.
-   Explain frontend-to-backend-to-database data flow.
-   Demonstrate all eight features using two accounts.
-   Identify known limitations honestly.

------------------------------------------------------------------------

# 13. Daily four-hour working routine

  Activity                                             Time
  ------------------------------------------- -------------
  Understand the task and relevant concepts          30 min
  Direct Antigravity to implement                    90 min
  Review and understand generated code               60 min
  Run, test and debug                                30 min
  Explain, document and commit                       30 min
  **Total**                                     **4 hours**

Do not study entire technologies separately before implementation. Learn
the relevant concepts as they appear in the actual project.

If a feature takes longer, adjust lower-priority polish or revise the
schedule. Do not silently omit a mandatory feature.

------------------------------------------------------------------------

# 14. Antigravity working agreement

## 14.1 Division of responsibilities

**ChatGPT** - Teach relevant concepts in beginner-friendly language. -
Help plan and research architecture. - Prepare focused Antigravity
prompts. - Review implementation reports. - Explain code and execution
flows. - Help debug errors. - Ask mentor-style questions. - Help
maintain the project plan.

**Antigravity** - Inspect the existing repository. - Create and modify
project files. - Generate frontend/backend code. - Run commands and
tests. - Implement features. - Debug implementation issues. - Report
changed files and explain them.

**Official documentation** - Verify current framework and provider
behaviour. - Resolve technical uncertainty. - Support technology-choice
research.

**GitHub** - Preserve incremental project history. - Back up code. -
Demonstrate development progress.

## 14.2 Permanent implementation rules

Every Antigravity task must follow these rules:

1.  Follow the original project PDF.
2.  Follow this blueprint and the approved architecture/decision
    documents.
3.  Inspect existing code before changing it.
4.  Do not rewrite unrelated files.
5.  Do not add out-of-scope features.
6.  Use TypeScript throughout.
7.  Do not use `any` to silence errors.
8.  Validate every backend endpoint with Zod.
9.  Enforce permissions on the backend.
10. Follow the central design system.
11. Include relevant loading, empty, error and success states.
12. Keep secrets in environment variables.
13. Keep `.env.example` current and free of real secrets.
14. Avoid unnecessary technologies and overengineering.
15. Run relevant checks and tests.
16. Report errors and limitations honestly.
17. Explain every created or modified file.
18. Explain the data flow and important code.
19. Update documentation when architecture or behaviour changes.
20. Do not declare a task complete merely because code was generated.

## 14.3 Required Code Ownership Report after each task

For every created or modified file, Antigravity must report:

-   File path and purpose.
-   Why the file exists.
-   Its responsibility.
-   Important imports and dependencies.
-   Important functions, components, types and hooks.
-   Important parameters and return values.
-   Which other files it communicates with.
-   Execution flow.
-   How data enters and leaves the file.
-   What important changes/removals would affect.
-   Why the implementation was chosen over an alternative.

Also explain the actual feature data flow, for example:

``` text
User action
  -> Frontend component
  -> API client/request
  -> Express route
  -> Authentication middleware
  -> Zod validation
  -> Business logic/database operation
  -> API response
  -> TanStack Query/cache update
  -> UI update
```

Use the real flow for the implementation. Do not invent layers that do
not exist.

## 14.4 Learning gate

Do not move to the next major feature until:

-   The feature works locally.
-   Relevant tests/checks have been run.
-   Important files have been explained.
-   The data flow has been understood.
-   Known errors and limitations have been recorded.
-   A meaningful Git commit has been made.

------------------------------------------------------------------------

# 15. Required project documents

Maintain these documents as the project develops.

  ------------------------------------------------------------------------
  File                     Purpose                 Target phase
  ------------------------ ----------------------- -----------------------
  `PROJECT_BLUEPRINT.md`   Whole-project product   Day 1
                           and delivery plan       

  `DATABASE_SCHEMA.md`     Tables, columns,        Day 2
                           relationships,          
                           constraints and indexes 

  `ARCHITECTURE.md`        Components, service     Day 2--3
                           boundaries, request     
                           flows and diagram       

  `DECISIONS.md`           Selected options,       Day 2 onward
                           rejected alternatives   
                           and reasons             

  `API_SPEC.md`            API routes, methods,    Day 3
                           validation and response 
                           contracts               

  `README.md`              Product overview,       Start Day 3; finalise
                           architecture and local  Day 16
                           setup                   

  `.env.example`           Safe list of required   Day 3 onward
                           environment variables   
  ------------------------------------------------------------------------

The project brief explicitly requires README, `DECISIONS.md`, an
architecture diagram and deployed Storybook. The other planning
documents support implementation and understanding.

------------------------------------------------------------------------

# 16. Final deliverables

At the end of week three, provide all five deliverables from the
professor's PDF.

## Deliverable 1 --- Live application

-   Public deployed URL.
-   All eight features working.
-   Two test accounts set up to demonstrate follows and notifications.

## Deliverable 2 --- Public GitHub repository

-   Clean, understandable code.
-   Meaningful commit history.
-   Engineering standards followed.
-   Setup instructions.

## Deliverable 3 --- Deployed Storybook

-   Separate public URL.
-   Theme and token documentation.
-   Reusable components and their variants/states.

## Deliverable 4 --- `DECISIONS.md`

For each of the five major choices: - What was chosen. - What
alternative was rejected. - Why it was chosen. - Important trade-offs
and limitations.

Also document other significant decisions, including the theme.

## Deliverable 5 --- Architecture diagram in README

Show: - Frontend. - Backend. - Database. - Authentication. - Third-party
services. - How the services communicate.

------------------------------------------------------------------------

# 17. Testing strategy

Testing must happen throughout development, not only on Day 15.

## 17.1 For each API endpoint

Test: - Valid request. - Invalid/missing input. - Unauthenticated
request. - Authenticated but unauthorised request. - Missing or invalid
referenced resource. - Relevant duplicate action. - Database/provider
failure where practical.

## 17.2 For each screen

Check: - Loading state. - Successful populated state. - Empty state. -
Error state. - Responsive layout. - Keyboard interaction for controls.

## 17.3 Cross-account testing

Use two separate test accounts to verify: - Follow/unfollow and
counts. - Feed visibility based on follow relationships. - Like and
reply behaviour. - Notification recipient correctness. - Real-time
notification delivery. - Notification privacy.

## 17.4 Production testing

A feature is not complete until its deployed behaviour has been checked.
Local success does not prove production environment variables, network
connectivity, authentication callbacks, image uploads or real-time
connections are configured correctly.

------------------------------------------------------------------------

# 18. Mentor viva preparation

Prepare to explain the project at six levels.

## A. Product level

-   What does the app do?
-   What are its eight MVP features?
-   What is deliberately out of scope?
-   What user journeys does it support?

## B. Repository level

-   What is in each top-level folder?
-   Why is frontend separate from backend?
-   Where do components, routes, middleware and services live?
-   Where are configuration and environment variables handled?

## C. Code level

-   What does this function do?
-   What are its inputs and outputs?
-   What does this hook do?
-   Why is this import required?
-   What happens if this condition changes?
-   Which other files depend on this code?

## D. Architecture level

-   How does Next.js communicate with Express?
-   How is the user's identity verified?
-   How does Express access PostgreSQL?
-   How does Cloudinary receive an image?
-   How does Socket.io deliver a notification?

## E. Database level

-   Why PostgreSQL?
-   What are primary and foreign keys?
-   How are users related to posts?
-   How are follows and likes represented?
-   How are duplicate relationships prevented?
-   How are notifications stored?

## F. Engineering and testing level

-   How are API inputs validated?
-   How are secrets protected?
-   How are loading and error states handled?
-   How are permissions enforced?
-   How do you know a feature works?
-   What happens when a request or socket connection fails?

The final preparation includes a mock viva with random-file and
random-code-snippet questions. Answers should be evaluated, not simply
memorised.

------------------------------------------------------------------------

# 19. Current environment and repository baseline

The project context previously recorded:

-   OS: Windows.
-   IDE: Antigravity.
-   Project directory:
    `C:\Users\Harshavardhan\Desktop\twitter-clone-mvp`.
-   Node.js: previously reported as v26.13.1.
-   npm: previously reported as 11.20.0.
-   Git: previously reported as 2.56.1.windows.1.
-   GitHub repository:
    `https://github.com/harshshetty-422/twitter-clone-mvp`.
-   Branch: `main`.
-   Last recorded commit: `0015f1f Restart/demo.md added`.
-   At the last recorded inspection, the repository contained `.git` and
    `demo.md`, with no Next.js app or `package.json` yet.

**This is historical context, not a guarantee of the current state.**
Antigravity must inspect the actual repository, Git status, branch,
files and installed tools before issuing setup or overwrite commands. Do
not reinstall tools without evidence that they are missing or broken.

------------------------------------------------------------------------

# 20. Immediate execution plan

We will not spend the next several days writing plans without creating a
working application.

The next sequence is:

1.  Save this file as `PROJECT_BLUEPRINT.md` in the repository.
2.  Ask Antigravity to inspect the existing repository and environment.
3.  Ask Antigravity to propose a minimal scaffold plan that follows this
    blueprint.
4.  Review that plan before it makes substantial changes.
5.  Have Antigravity create the initial Next.js + Express TypeScript
    boilerplate, scripts, configuration, health endpoint, frontend
    landing page, environment example and documentation.
6.  Run the frontend and backend locally and verify that they
    communicate.
7.  Review every created file using the Code Ownership Report.
8.  Commit and push the working foundation.
9.  Continue into design system, Storybook, authentication and the
    remaining features.

The initial scaffold is a foundation, not a claim that the MVP is
complete. Do not implement all eight features in one giant generation
request.

------------------------------------------------------------------------

# 21. First implementation milestone --- Boilerplate acceptance criteria

The initial Antigravity scaffold is complete only when:

-   [ ] Existing repository state was inspected before edits.
-   [ ] Next.js App Router frontend exists and starts.
-   [ ] Express backend exists and starts.
-   [ ] Both use TypeScript.
-   [ ] Frontend and backend have clear responsibilities.
-   [ ] A backend health-check endpoint responds successfully.
-   [ ] Frontend can reach the backend through a configurable API base
    URL.
-   [ ] Environment variables are used for configuration.
-   [ ] `.env.example` contains placeholders only.
-   [ ] `.gitignore` protects local secrets and generated files.
-   [ ] Basic error handling is present.
-   [ ] Basic scripts for development and relevant checks are
    documented.
-   [ ] README explains how to run the current skeleton.
-   [ ] No real credentials are committed.
-   [ ] No out-of-scope features have been added.
-   [ ] The code compiles and both services have been run.
-   [ ] Antigravity provides the Code Ownership Report.
-   [ ] A small meaningful Git commit is made.

------------------------------------------------------------------------

# 22. Guiding principle

**AI should build the application, but I must own the understanding of
the application.**

Plan the complete system, scaffold a small working foundation, build one
feature at a time, inspect the code, test the result, document decisions
and deploy continuously.

The objective is not merely to show a generated Twitter clone. The
objective is to demonstrate a working application whose design,
architecture, code and technical decisions can be explained confidently
and independently.
