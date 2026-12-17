# LearnHub — Frontend

> A modern, responsive Learning Management System (LMS) frontend built with Next.js (App Router), React, TypeScript, Tailwind CSS, Base UI, Recharts, and Better Auth.

---

## 1. Project Overview

LearnHub is an online learning platform connecting **Students**, **Teachers**, and **Administrators**.

- **Students:** Browse, search, filter, and sort published courses; inspect course details, curriculum, and instructor profiles; manage wishlists; enroll via Stripe Checkout; track lesson completion in the Learning Player; post/edit/delete course reviews; view orders and payments; and apply to become a teacher.
- **Teachers:** Create and submit an instructor profile for admin approval; create, edit, delete, restore, submit, publish, and archive courses; build course sections and lessons; and monitor teaching analytics.
- **Admins:** View platform analytics charts; manage users (suspend/activate); approve or reject teacher applications and teacher profiles (with required rejection reasons); moderate pending/all courses; manage categories; and monitor all enrollments, orders, and payments.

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
- **Charts:** Recharts (`^3.11.3`)
- **Notifications:** Sonner (`^2.0.8`)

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
| `/` | `src/app/page.tsx` | Home page with hero, auth-aware CTAs (`HomeHeroActions`), live categories & featured courses (`FeaturedCourses`), 3-step workflow, and CTA banner. |
| `/about` | `src/app/about/page.tsx` | About page with mission, pillars, and auth/role-aware role cards and CTAs (`AboutDynamicSections`). |
| `/courses` | `src/app/courses/page.tsx` | Standalone course catalog (`CoursesCatalog`) with debounced search, category/level/price filters, sorting, pagination, wishlist toggle, and **Add Course** modal (`CourseFormDialog`). |
| `/courses/[slug]` | `src/app/courses/[slug]/page.tsx` | Course detail view (`CourseDetailView`) showing subtitle, metadata, learning outcomes, requirements, curriculum, instructor profile link, Stripe checkout button, and student reviews CRUD (`CourseReviewsSection`). |
| `/teachers` | `src/app/teachers/page.tsx` | Searchable directory of approved instructors (`TeachersDirectory`). |
| `/teachers/[teacherId]` | `src/app/teachers/[teacherId]/page.tsx` | Instructor profile page (`TeacherPublicProfile`) showing headline, bio, expertise, qualifications, experience, social links, and published courses (publicly visible once approved; previewable by admins and the profile owner). |
| `/login` | `src/app/login/page.tsx` | Framed studio login page (`AuthShell` + `LoginForm`). |
| `/register` | `src/app/register/page.tsx` | Framed studio registration page (`AuthShell` + `RegisterForm` with live password guidance). |
| `*` (404) | `src/app/not-found.tsx` | Custom Not Found page with navigation back home or to courses. |

### Protected & Checkout Pages

| Route | File | Description |
|---|---|---|
| `/profile` | `src/app/profile/page.tsx` | User profile page (`ProfileForm`) to edit `name`, `phone`, and `image` (`PATCH /api/v1/users/me`); `email` and `role` are read-only. *(Note: `phone` persistence requires backend `updateProfile` support.)* |
| `/dashboard` | `src/app/dashboard/page.tsx` | Role-aware dashboard with collapsible sidebar (`DashboardSidebar`) and main topic view (`DashboardShell`) synced via `?tab=<topic>`. Includes Recharts analytics (`OverviewTopic`), search, filters, and pagination (`DashboardTableControls`). |
| `/dashboard/courses/[courseId]` | `src/app/dashboard/courses/[courseId]/page.tsx` | Teacher Curriculum Builder (`CurriculumManager`) for creating, editing, and deleting course sections and lessons. |
| `/learn/[courseId]` | `src/app/learn/[courseId]/page.tsx` | Student Learning Player (`CoursePlayer`) with section/lesson sidebar, video & text rendering, previous/next navigation, and lesson completion toggles (`PATCH /lesson-progress/:lessonId`). |
| `/payment/success`, `/payments/success` | `src/app/payment/success/page.tsx` | Stripe Checkout success page (`PaymentStatusView`) refreshing enrollments and payment status. |
| `/payment/cancel`, `/payments/cancel` | `src/app/payment/cancel/page.tsx` | Stripe Checkout cancellation page (`PaymentStatusView`). |

### Dashboard Topics by Role (`/dashboard`)

- **Student:** `Overview` (with Recharts chart), `My Enrollments` (with **Continue Learning** → `/learn/[courseId]`), `Wishlist` (course cards with **View Course** & **Enroll Now**), `Orders`, `Payments`, `Become a Teacher`
- **Teacher:** `Overview` (with Recharts chart), `My Courses` (summary pills, thumbnails, status badges, **Edit**, **Curriculum**, **Preview**, **Submit for Review**, **Publish**, **Archive**, **Restore**, **Delete**), `Teacher Profile` (3-step workflow: create `POST /teacher-profiles/me`, update `PATCH /teacher-profiles/me`, submit `PATCH /teacher-profiles/me/submit`, and view approval/rejection status)
- **Admin:** `Overview` (with Recharts chart), `Users` (search, role/status filter, suspend/activate), `Teacher Applications` (approve/reject), `Teacher Profiles` (approve/reject with required `rejectionReason`), `Course Moderation` (approve/reject with `rejectionReason`), `Categories` (create, edit, activate/deactivate, restore, delete), `All Enrollments`, `All Orders`, `All Payments`

---

## 5. Project Folder Structure

```text
learnhub-frontend/
├── .env.local
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── README.md
├── tsconfig.json
└── src/
    ├── app/
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   ├── page.tsx
    │   ├── about/
    │   │   └── page.tsx
    │   ├── courses/
    │   │   ├── page.tsx
    │   │   └── [slug]/
    │   │       └── page.tsx
    │   ├── dashboard/
    │   │   ├── page.tsx
    │   │   └── courses/
    │   │       └── [courseId]/
    │   │           └── page.tsx
    │   ├── learn/
    │   │   └── [courseId]/
    │   │       └── page.tsx
    │   ├── login/
    │   │   └── page.tsx
    │   ├── payment/
    │   │   ├── cancel/page.tsx
    │   │   └── success/page.tsx
    │   ├── payments/
    │   │   ├── cancel/page.tsx
    │   │   └── success/page.tsx
    │   ├── profile/
    │   │   └── page.tsx
    │   ├── register/
    │   │   └── page.tsx
    │   └── teachers/
    │       ├── page.tsx
    │       └── [teacherId]/
    │           └── page.tsx
    ├── components/
    │   ├── about/
    │   │   └── AboutDynamicSections.tsx
    │   ├── auth/
    │   │   ├── AuthShell.tsx
    │   │   ├── LoginForm.tsx
    │   │   └── RegisterForm.tsx
    │   ├── courses/
    │   │   ├── AddCourseDialog.tsx
    │   │   ├── CourseDetailView.tsx
    │   │   ├── CourseReviewsSection.tsx
    │   │   └── CoursesCatalog.tsx
    │   ├── dashboard/
    │   │   ├── CurriculumManager.tsx
    │   │   ├── dashboard-topics.ts
    │   │   ├── DashboardShell.tsx
    │   │   ├── DashboardSidebar.tsx
    │   │   └── topics/
    │   │       ├── AdminTeacherProfilesTopic.tsx
    │   │       ├── AdminTopics.tsx
    │   │       ├── DashboardTableControls.tsx
    │   │       ├── OverviewTopic.tsx
    │   │       ├── StudentTopics.tsx
    │   │       ├── TeacherProfileTopic.tsx
    │   │       ├── TeacherTopics.tsx
    │   │       └── TopicState.tsx
    │   ├── home/
    │   │   ├── FeaturedCourses.tsx
    │   │   └── HomeHeroActions.tsx
    │   ├── learn/
    │   │   └── CoursePlayer.tsx
    │   ├── payment/
    │   │   └── PaymentStatusView.tsx
    │   ├── profile/
    │   │   └── ProfileForm.tsx
    │   ├── shared/
    │   │   ├── Footer.tsx
    │   │   ├── Navbar.tsx
    │   │   └── UserAvatar.tsx
    │   ├── teachers/
    │   │   ├── TeacherPublicProfile.tsx
    │   │   └── TeachersDirectory.tsx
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
    │   ├── profile.service.ts
    │   └── teacher-profile.service.ts
    ├── types/
    │   ├── api.type.ts
    │   ├── auth.type.ts
    │   ├── course.type.ts
    │   ├── dashboard.type.ts
    │   ├── profile.type.ts
    │   └── teacher-profile.type.ts
    └── validations/
        ├── auth.validation.ts
        ├── course.validation.ts
        ├── profile.validation.ts
        └── teacher-profile.validation.ts
```

---

## 6. Remaining Optional / Backend-Dependent Items

1. **Phone Persistence on `/profile` (Backend):**
   - `PATCH /api/v1/users/me` currently rejects `"phone"` (`Unrecognized key: "phone"`). Add `phone` to your backend `updateProfile` Zod validator and controller/DB update to persist phone numbers.
2. **Forgot Password / Reset Password Pages:**
   - Dedicated `/forgot-password` and `/reset-password` UI pages if password reset emails are enabled on Better Auth.
3. **End-to-End Testing & Production Build:**
   - Verify all Student, Teacher, Admin, and Stripe webhook flows end-to-end against your backend and run `npm run build` in your target deployment environment.
