import Link from "next/link";
import { ArrowRight, BookOpen, Users, GraduationCap } from "lucide-react";

const HeroSection = () => {
  return (
<section className="bg-gradient-to-br from-indigo-50 via-white to-blue-50">
   
      
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">
            {/* Hero content */}
            <div>
              <span className="inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-primary">
                Learn Without Limits
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-6xl">
                Unlock Your Potential with{" "}
                <span className="text-primary">LearnHub</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                Discover quality courses, learn from expert instructors, and
                build the skills you need for your future.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-dark"
                >
                  Explore Courses
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Get Started
                </Link>
              </div>

              {/* Quick highlights */}
              <div className="mt-12 flex flex-wrap gap-8">
                <div className="flex items-center gap-3">
                  <BookOpen className="text-primary" size={24} />
                  <span className="text-sm font-medium text-slate-600">
                    Quality Courses
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Users className="text-primary" size={24} />
                  <span className="text-sm font-medium text-slate-600">
                    Expert Instructors
                  </span>
                </div>
              </div>
            </div>

            {/* Hero visual */}
            <div className="flex items-center justify-center">
              <div className="flex aspect-square w-full max-w-md items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-2xl shadow-indigo-200">
                <GraduationCap
                  size={180}
                  strokeWidth={1.2}
                  className="text-white"
                />
              </div>
            </div>
          </div>
 
    </section>
  );
};

export default HeroSection;
