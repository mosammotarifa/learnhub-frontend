# LearnHub — Frontend

> A modern, responsive Learning Management System (LMS) frontend built with Next.js (App Router), React, TypeScript, Tailwind CSS, Base UI, and Better Auth.

---

## 1. Project Overview

LearnHub is an online learning platform connecting **Students**, **Teachers**, and **Administrators**.

- **Students:** Discover courses, filter/search/sort the catalog, save courses to a wishlist, enroll/checkout via Stripe, track enrollments, view orders and payments, and apply to become a teacher.
- **Teachers:** Create course drafts, manage personal courses, submit courses for admin review, publish/archive/delete courses, and monitor their teaching overview.
- **Admins:** View platform overview metrics, manage users (suspend/activate), review teacher applications, moderate pending courses, manage categories, and monitor all enrollments, orders, and payments.

The frontend communicates with the LearnHub Express/REST backend (`/api/v1`) and Better Auth (`/api/auth`).

---

## 2. Tech Stack

- **Framework:** Next.js `16.5.2` (App Router, Turbopack, React Compiler enabled)
- **Library:** React `19.3.1`
- **Language:** TypeScript (`^5`, strict mode)
- **Styling:** Tailwind CSS `4.3.3`, `tw-animate-css`
- **UI Primitives & Components:** `@base-ui/react` (`^1.9.0`), shadcn (`^4.24.1`), `class-variance-authority`, `cn`
- **Icons:** Lucide React (`^1.92.0`)
- **Forms & Validation:** React Hook Form (`^7.93.0`), `@hookform/resolvers`, Zod (`^4.6.7`)
- **Authentication:** Better Auth (`^1.7.30`)
- **Notifications:** Sonner (`^2.0.8`)
- **Charts (installed for analytics expansion):** Recharts (`^3.11.3`)

---

## 3. Getting Started

### Prerequisites

- Node.js 20+
- Running LearnHub backend server on `http://localhost:5000` (with CORS and Better Auth `trustedOrigins` configured for `http://localhost:3000` and credentials enabled)

### Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_AUTH_URL=http://localhost:5000
```

> Never expose Stripe secret keys, Better Auth secrets, database credentials, or webhook secrets in frontend environment variables.

### Scripts

```bash
npm run dev     # Start Next.js development server
npm run build   # Build production bundle
npm run start   # Start production server
npm run lint    # Run ESLint
```

---

## 4. Implemented Routes & Features

### Public & Auth Pages

| Route | File | Description |
|---|---|---|
| `/` | `src/app/page.tsx` | Home page with midnight hero, live categories & featured courses (`FeaturedCourses`), 3-step workflow, and CTA banner. |
| `/about` | `src/app/about/page.tsx` | About page covering mission, approach, platform pillars, and role guides. |
| `/courses` | `src/app/courses/page.tsx` | Standalone course catalog with debounced search, category/level/price filters, sorting, pagination, wishlist toggle, and **Add Course** modal. |
| `/courses/[slug]` | `src/app/courses/[slug]/page.tsx` | Course detail view with curriculum sections, student reviews, and checkout/enrollment trigger. |
| `/login` | `src/app/login/page.tsx` | Framed studio login page (`AuthShell` + `LoginForm`). |
| `/register` | `src/app/register/page.tsx` | Framed studio registration page (`AuthShell` + `RegisterForm` with live password guidance). |

### Protected Pages

| Route | File | Description |
|---|---|---|
| `/profile` | `src/app/profile/page.tsx` | User profile page (`ProfileForm`) to edit `name` and `image` (`PATCH /api/v1/users/me`); `email`, `role`, and `phone` are displayed as read-only. |
| `/dashboard` | `src/app/dashboard/page.tsx` | Role-aware workspace with a collapsible sidebar (`DashboardSidebar`) and main topic view (`DashboardShell`) synced via `?tab=<topic>`. |

### Dashboard Topics by Role (`/dashboard`)

- **Student:** `Overview`, `My Enrollments`, `Wishlist`, `Orders`, `Payments`, `Become a Teacher`
- **Teacher:** `Overview`, `My Courses` (create, preview, submit, publish, archive, delete)
- **Admin:** `Overview`, `Users` (suspend/activate), `Teacher Applications` (approve/reject), `Course Moderation` (approve/reject), `Categories` (create/delete), `All Enrollments`, `All Orders`, `All Payments`

### Navigation & Shared UI

- **`Navbar` (`src/components/shared/Navbar.tsx`):** Sticky top navigation (`Home`, `Courses`, `About`) with active route highlighting, Login/Get Started buttons for guests, and a user avatar dropdown (`Dashboard`, `Profile`, `Log out`) when signed in.
- **`Footer` (`src/components/shared/Footer.tsx`):** Platform & quick-start links, inline SVG social icons, and support email.

---

## 5. Project Folder Structure

```text
learnhub-frontend/
├── .env.local
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── page.tsx                        # Home page
    │   ├── about/
    │   │   └── page.tsx                    # About page
    │   ├── courses/
    │   │   ├── page.tsx                    # Courses catalog page
    │   │   └── [slug]/
    │   │       └── page.tsx                # Course detail page
    │   ├── dashboard/
    │   │   └── page.tsx                    # Role-based dashboard
    │   ├── login/
    │   │   └── page.tsx                    # Sign in page
    │   ├── profile/
    │   │   └── page.tsx                    # User profile page
    │   └── register/
    │       └── page.tsx                    # Sign up page
    ├── components/
    │   ├── auth/
    │   │   ├── AuthShell.tsx
    │   │   ├── LoginForm.tsx
    │   │   └── RegisterForm.tsx
    │   ├── courses/
    │   │   ├── AddCourseDialog.tsx
    │   │   ├── CourseDetailView.tsx
    │   │   └── CoursesCatalog.tsx
    │   ├── dashboard/
    │   │   ├── dashboard-topics.ts
    │   │   ├── DashboardShell.tsx
    │   │   ├── DashboardSidebar.tsx
    │   │   └── topics/
    │   │       ├── AdminTopics.tsx
    │   │       ├── OverviewTopic.tsx
    │   │       ├── StudentTopics.tsx
    │   │       ├── TeacherTopics.tsx
    │   │       └── TopicState.tsx
    │   ├── home/
    │   │   └── FeaturedCourses.tsx
    │   ├── profile/
    │   │   └── ProfileForm.tsx
    │   ├── shared/
    │   │   ├── Footer.tsx
    │   │   ├── Navbar.tsx
    │   │   └── UserAvatar.tsx
    │   └── ui/
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── input.tsx
    │       └── label.tsx
    ├── hooks/
    │   ├── use-async-data.ts
    │   └── use-auth.ts
    ├── lib/
    │   ├── api-client.ts
    │   ├── auth-client.ts
    │   ├── response-utils.ts
    │   └── utils.ts
    ├── services/
    │   ├── auth.service.ts
    │   ├── course.service.ts
    │   ├── dashboard.service.ts
    │   └── profile.service.ts
    ├── types/
    │   ├── api.type.ts
    │   ├── auth.type.ts
    │   ├── course.type.ts
    │   ├── dashboard.type.ts
    │   └── profile.type.ts
    └── validations/
        ├── auth.validation.ts
        ├── course.validation.ts
        └── profile.validation.ts
```

---

## 6. What Is Left To Do

### High-Priority Core LMS Flows

1. **Learning Player & Lesson Progress UI**
   - Build a dedicated learning interface (e.g. `/learn/[courseId]` or `/courses/[slug]/learn`) wired to:
     - `GET /lessons/course/:courseId`, `GET /lessons/learning/section/:sectionId`, `GET /lessons/learning/:lessonId`
     - `PATCH /lesson-progress/:lessonId` and `GET /lesson-progress/course/:courseId`
   - Support lesson content display, previous/next lesson navigation, and mark complete/incomplete toggles.

2. **Teacher Curriculum & Course Editing**
   - Add **Edit Course** (`PATCH /courses/:courseId`) and **Restore Course** (`PATCH /courses/:courseId/restore`) actions in `TeacherTopics.tsx`.
   - Build a **Section & Lesson Management** UI for teachers (`POST/PATCH/DELETE /sections/...`, `POST/GET/PATCH/DELETE /lessons/section/:sectionId` and `/:lessonId`).

3. **Student Course Reviews (Create / Edit / Delete)**
   - Add review submission, editing, and deletion forms on `CourseDetailView.tsx` or the learning page using `POST /reviews/course/:courseId`, `PATCH /reviews/:reviewId`, and `DELETE /reviews/:reviewId`.

4. **Stripe Checkout Success & Cancel Pages**
   - Add `/payment/success` and `/payment/cancel` pages so Stripe redirects land cleanly, confirm enrollment state, and route back to `/dashboard?tab=enrollments`.

### Auth, Profile & Navigation Polish

5. **Forgot Password / Reset Password & 404 Page**
   - Add `/forgot-password` and `/reset-password` flows via Better Auth.
   - Add `src/app/not-found.tsx` for unknown routes.
   - Update `Footer.tsx` `"Become a Teacher"` link from `/teacher/apply` to `/dashboard?tab=apply-teacher` (or create `/teacher/apply`).

6. **Editable Phone Number on `/profile` (Requires Backend Update)**
   - Currently `PATCH /api/v1/users/me` on the backend only validates `name` and `image` (`.strict()`), so `phone` is read-only on `/profile`.
   - Add `phone` to the backend validator/controller if users should be able to update their phone number, then re-enable it in `ProfileForm.tsx`.

### Dashboard & Admin Enhancements

7. **Search, Filters, Pagination & Charts in Dashboard**
   - Add search/filter/pagination controls to Admin `Users`, `Orders`, `Payments`, and `Enrollments` tables.
   - Add `PATCH /categories/:categoryId`, `PATCH /categories/:categoryId/status`, and `PATCH /categories/:categoryId/restore` UI actions in `AdminCategoriesTopic`.
   - Add optional rejection reason/feedback input when admins reject teacher applications or courses.
   - Add Recharts visualizations to `OverviewTopic.tsx` for Admin/Teacher analytics.

8. **Testing & Production Build Verification**
   - Add confirmation dialogs for destructive actions (delete course, delete category, suspend user).
   - Run full end-to-end tests against the running backend and verify `npm run build` in your deployment environment.
