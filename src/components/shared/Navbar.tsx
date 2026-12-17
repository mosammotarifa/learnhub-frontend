"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserAvatar";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "About", href: "/about" },
];

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isPending, refetch } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isRouteActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const isLoggedIn = Boolean(user);

  const handleLogout = async () => {
    try {
      const result = await authService.logout();

      if (result.error) {
        toast.error(result.error.message || "Logout failed");
        return;
      }

      await refetch();
      toast.success("Logged out successfully");
      setIsMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">
            Learn<span className="text-primary">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => {
            const isActive = isRouteActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-indigo-50 font-semibold text-indigo-600"
                    : "font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? null : isLoggedIn && user ? (
            <MenuPrimitive.Root>
              <MenuPrimitive.Trigger className="inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-background py-1 pl-1 pr-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
                <UserAvatar
                  name={user.name}
                  src={user.image}
                  className="size-8 border-0"
                />
                <span className="max-w-32 truncate text-foreground">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </MenuPrimitive.Trigger>

              <MenuPrimitive.Portal>
                <MenuPrimitive.Positioner
                  align="end"
                  sideOffset={8}
                  className="z-50"
                >
                  <MenuPrimitive.Popup className="w-60 origin-(--transform-origin) rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                    <div className="border-b border-border/70 px-2.5 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {user.name}
                        </p>
                        {user.role && (
                          <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium capitalize text-indigo-700">
                            {user.role}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <MenuPrimitive.LinkItem
                        closeOnClick
                        render={<Link href="/dashboard" />}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none transition-colors data-highlighted:bg-muted"
                      >
                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                        Dashboard
                      </MenuPrimitive.LinkItem>

                      <MenuPrimitive.LinkItem
                        closeOnClick
                        render={<Link href="/profile" />}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none transition-colors data-highlighted:bg-muted"
                      >
                        <UserRound className="h-4 w-4 text-muted-foreground" />
                        Profile
                      </MenuPrimitive.LinkItem>
                    </div>

                    <MenuPrimitive.Separator className="my-1 h-px bg-border/70" />

                    <MenuPrimitive.Item
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-destructive outline-none transition-colors data-highlighted:bg-destructive/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </MenuPrimitive.Item>
                  </MenuPrimitive.Popup>
                </MenuPrimitive.Positioner>
              </MenuPrimitive.Portal>
            </MenuPrimitive.Root>
          ) : (
            <>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Login
              </Button>

              <Button nativeButton={false} render={<Link href="/register" />}>
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </nav>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="border-t bg-background px-4 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = isRouteActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-indigo-50 font-semibold text-indigo-600"
                      : "font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="flex flex-col gap-2 border-t pt-4">
              {isPending ? null : isLoggedIn && user ? (
                <>
                  <div className="mb-2 flex items-center gap-3 rounded-xl border border-border/70 bg-muted/40 p-3">
                    <UserAvatar name={user.name} src={user.image} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <Link
                        href="/dashboard"
                        onClick={() => setIsMenuOpen(false)}
                      />
                    }
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>

                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <Link
                        href="/profile"
                        onClick={() => setIsMenuOpen(false)}
                      />
                    }
                  >
                    <UserRound className="mr-2 h-4 w-4" />
                    Profile
                  </Button>

                  <Button
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <Link
                        href="/login"
                        onClick={() => setIsMenuOpen(false)}
                      />
                    }
                  >
                    Login
                  </Button>

                  <Button
                    nativeButton={false}
                    render={
                      <Link
                        href="/register"
                        onClick={() => setIsMenuOpen(false)}
                      />
                    }
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
