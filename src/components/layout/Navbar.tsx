"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { GraduationCap, Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
const { user, isLoading, logout } = useAuth();
const router = useRouter();
const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <GraduationCap size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            Learn<span className="text-primary">Hub</span>
          </span>
        </Link>

        {/* Navigation links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-slate-700 hover:text-primary"
          >
            Home
          </Link>
          <Link
            href="/courses"
            className="text-sm font-medium text-slate-700 hover:text-primary"
          >
            Courses
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-slate-700 hover:text-primary"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-sm font-medium text-slate-700 hover:text-primary"
          >
            Contact
          </Link>
        </div>

        {/* Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
            <Search size={20} />
          </button>

          {isLoading ? null : user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-slate-700 hover:text-primary"
              >
                Hi, {user.name}
              </Link>

              <button
                onClick={async () => {
                  await logout();
                  router.push("/");
                  router.refresh();
                }}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-slate-700 hover:text-primary"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu icon */}
        <button className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden">
          <Menu size={24} />
        </button>
      </nav>
    </header>
  );
};

export default Navbar;
