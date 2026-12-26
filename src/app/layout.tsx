import type { Metadata } from "next";
import { Anek_Latin } from "next/font/google";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek" });

export const metadata: Metadata = {
  title: { default: "Applied: job application tracker", template: "%s | Applied" },
  description:
    "Keep track of your job applications and see which ones need a follow-up. Your data stays in your browser.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={anek.variable}>
      <body className="min-h-dvh font-sans text-[1.0625rem] leading-normal antialiased">
        <header className="bg-sky">
          <div className="mx-auto flex max-w-5xl items-baseline justify-between px-5 pt-5">
            <Link href="/" className="text-2xl font-bold tracking-tight [font-stretch:118%]">
              Applied
            </Link>
            <NavLinks />
          </div>
        </header>
        <main>{children}</main>
        <footer className="mx-auto max-w-5xl px-5 pt-16 pb-10 text-base text-soft">
          Your applications are saved only in this browser. Built by{" "}
          <a className="underline underline-offset-4" href="https://rohidbaig18.github.io/">
            Rohid Baig
          </a>{" "}
          with Next.js and TypeScript.
        </footer>
      </body>
    </html>
  );
}
