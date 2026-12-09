"use client";

import React, { useContext } from "react";
import logo from "@/assets/logo.png";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bounce, toast } from "react-toastify";
import { FitDataContext } from "@/context/FitDataContext";
import { signOut, useSession } from "@/lib/auth-client";
import { IData } from "@/types/dataType";

const Navbar = () => {
  const { savedPlan, todaysPlan } = useContext(FitDataContext) as {
    savedPlan: IData[];
    todaysPlan: IData[];
  };
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully.", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "dark",
      transition: Bounce,
    });
    router.refresh();
  };

  const getNavClass = (path: string) =>
    pathname === path
      ? "rounded-full bg-[#1A2312] px-4 py-2 text-xs font-semibold text-[#C2F800]"
      : "rounded-full px-4 py-2 text-xs text-gray-400 transition hover:bg-[#151619] hover:text-white";

  const navMenu = (
    <>
      <li>
        <Link href="/" className={getNavClass("/")}>
          Workouts
        </Link>
      </li>

      <li>
        <Link href="/my-plan" className={getNavClass("/my-plan")}>
          My Plan
        </Link>
      </li>
    </>
  );
  return (
    <nav className="border-b border-[#1F2023] bg-[#0B0C0E] shadow-[0_4px_20px_rgba(0,0,0,0.3)] sticky top-0 z-50">
      <div className="container mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* ================= LOGO ================= */}
        <Link href="/" className="flex shrink-0 items-center gap-2 text-white">
          <Image
            src={logo}
            width={28}
            height={28}
            alt="FitLog"
            className="h-7 w-7"
          />

          <span className="text-sm font-bold tracking-wide sm:text-base">
            FITLOG
          </span>
        </Link>

        {/* ================= DESKTOP MENU ================= */}
        <div className="hidden lg:flex">
          <ul className="flex items-center gap-1">{navMenu}</ul>
        </div>

        {/* ================= RIGHT DESKTOP ================= */}
        <div className="hidden items-center gap-5 lg:flex">
          <Link
            href="/my-plan"
            className="flex items-center gap-2 text-xs text-gray-300 transition hover:text-white"
          >
            Plan
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C2F800] text-[9px] font-bold text-black">
              {todaysPlan.length}
            </span>
          </Link>

          <Link
            href="/my-plan"
            className="flex items-center gap-2 text-xs text-gray-500 transition hover:text-white"
          >
            Saved
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#303136] text-[9px]">
              {savedPlan.length}
            </span>
          </Link>

          <div className="h-4 w-px bg-[#25282D]" />

          {session?.user ? (
            <div className="flex items-center gap-3">
              <span className="max-w-[140px] truncate text-xs font-medium text-gray-300">
                {session.user.name || session.user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="cursor-pointer rounded-md border border-[#30343A] bg-[#111318] px-3 py-1.5 text-[11px] font-semibold text-gray-300 transition hover:border-[#454A52] hover:bg-[#191A1D] hover:text-white"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold transition ${
                  pathname === "/sign-in"
                    ? "border-[#C2F800] bg-[#1A2312] text-[#C2F800]"
                    : "border-[#30343A] bg-[#111318] text-gray-300 hover:border-[#454A52] hover:text-white"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-md bg-[#C2F800] px-3 py-1.5 text-[11px] font-bold text-black transition hover:bg-[#b1e600]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* ================= MOBILE MENU ================= */}
        <div className="dropdown dropdown-end lg:hidden sticky top-0 z-50">
          <button
            tabIndex={0}
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#242528] bg-[#111214] text-gray-300 transition hover:bg-[#191A1D] hover:text-white"
            aria-label="Open navigation menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Dropdown */}
          <ul
            tabIndex={-1}
            className="menu dropdown-content z-50 mt-3 w-60 rounded-xl border border-[#242528] bg-[#111214] p-3 shadow-[0_15px_40px_rgba(0,0,0,0.5)]"
          >
            {/* Navigation */}
            {navMenu}

            <div className="my-2 border-t border-[#242528]" />

            {/* Plan */}
            <li>
              <Link
                href="/my-plan"
                className="flex items-center justify-between rounded-lg px-4 py-2.5 text-xs text-gray-300 hover:bg-[#191A1D] hover:text-white"
              >
                <span>Plan</span>

                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C2F800] text-[9px] font-bold text-black">
                  {todaysPlan.length}
                </span>
              </Link>
            </li>

            {/* Saved */}
            <li>
              <Link
                href="/my-plan"
                className="flex items-center justify-between rounded-lg px-4 py-2.5 text-xs text-gray-300 hover:bg-[#191A1D] hover:text-white"
              >
                <span>Saved</span>

                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#303136] text-[9px] text-gray-400">
                  {savedPlan.length}
                </span>
              </Link>
            </li>

            <div className="my-2 border-t border-[#242528]" />

            {session?.user ? (
              <>
                <li className="px-4 py-1.5 text-[11px] font-medium text-gray-400">
                  <span className="truncate p-0 hover:bg-transparent">
                    {session.user.name || session.user.email}
                  </span>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-lg px-4 py-2.5 text-xs font-semibold text-gray-300 hover:bg-[#191A1D] hover:text-white"
                  >
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    href="/sign-in"
                    className={getNavClass("/sign-in")}
                  >
                    Sign In
                  </Link>
                </li>
                <li className="mt-1">
                  <Link
                    href="/sign-up"
                    className="rounded-lg bg-[#C2F800] px-4 py-2 text-center text-xs font-bold text-black hover:bg-[#b1e600]"
                  >
                    Sign Up
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
