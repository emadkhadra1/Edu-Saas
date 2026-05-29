import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, ShieldCheck, Zap, Globe2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-slate-50 dark:bg-slate-950">
      <header className="px-4 lg:px-8 h-20 flex items-center justify-between border-b bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">EduSaaS</span>
        </Link>
        <nav className="hidden md:flex gap-6">
          <Link href="/explore" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">Explore</Link>
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">Features</a>
          <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">Pricing</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link href="/login">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1">
        <section className="w-full py-24 md:py-32 lg:py-48 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-8 text-center">
              <div className="space-y-4 max-w-3xl">
                <div className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm text-primary dark:bg-primary/20">
                  The ultimate operating system for educators
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl text-slate-900 dark:text-white">
                  Build Your Digital <span className="text-primary">Academy</span> in Minutes
                </h1>
                <p className="mx-auto max-w-[700px] text-slate-600 md:text-xl dark:text-slate-400">
                  Empowering teachers and educational centers across the Middle East with a powerful, AI-driven ERP and LMS platform. 
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <Link href="/login" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2">
                    Start Teaching <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/explore" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full">
                    Explore Academies
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-20 md:py-32 bg-slate-50 dark:bg-slate-950">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-12 lg:grid-cols-3">
              <div className="flex flex-col space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Complete ERP</h3>
                <p className="text-slate-600 dark:text-slate-400">Manage students, attendances, finances, and live classes all from one unified, secure dashboard.</p>
              </div>
              <div className="flex flex-col space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Zap className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">AI-Powered Tools</h3>
                <p className="text-slate-600 dark:text-slate-400">Generate quizzes, draft homework, and grade assignments instantly with our built-in AI assistant.</p>
              </div>
              <div className="flex flex-col space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Globe2 className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Bilingual First</h3>
                <p className="text-slate-600 dark:text-slate-400">Native support for Arabic and English throughout the entire platform, designed specifically for the MENA region.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="w-full py-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">© 2024 EduSaaS. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Terms</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
