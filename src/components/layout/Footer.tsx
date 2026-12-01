
import Link from "next/link";
import { GraduationCap } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          {/* Logo and description */}
          <div>
            <Link href="/" className="flex items-center gap-2">
              <GraduationCap size={28} className="text-primary" />
              <span className="text-xl font-bold text-slate-900">
                Learn<span className="text-primary">Hub</span>
              </span>
            </Link>

            <p className="mt-3 max-w-sm text-sm text-muted">
              Learn new skills, explore courses, and grow your knowledge
              with LearnHub.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">
              Quick Links
            </h3>

            <div className="flex flex-col gap-2 text-sm text-muted">
              <Link href="/" className="hover:text-primary">Home</Link>
              <Link href="/courses" className="hover:text-primary">Courses</Link>
              <Link href="/about" className="hover:text-primary">About</Link>
              <Link href="/contact" className="hover:text-primary">Contact</Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-sm text-muted">
          © {new Date().getFullYear()} LearnHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
