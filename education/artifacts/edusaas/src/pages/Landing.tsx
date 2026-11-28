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
          <Link href="/explore" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">استكشف</Link>
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">المميزات</a>
          <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-primary dark:text-slate-300">الباقات</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">تسجيل الدخول</Button>
          </Link>
          <Link href="/login">
            <Button>ابدأ الآن</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1">
        <section className="w-full py-24 md:py-32 lg:py-48 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-8 text-center">
              <div className="space-y-4 max-w-3xl">
                <div className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm text-primary dark:bg-primary/20">
                  النظام المتكامل لكل معلم ومركز تعليمي
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl text-slate-900 dark:text-white">
                  أنشئ <span className="text-primary">أكاديميتك</span> الرقمية في دقائق
                </h1>
                <p className="mx-auto max-w-[700px] text-slate-600 md:text-xl dark:text-slate-400">
                  منصة قوية تعتمد على الذكاء الاصطناعي لإدارة الدروس والمراكز التعليمية في الشرق الأوسط.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <Link href="/login" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2">
                    ابدأ التدريس <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/explore" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full">
                    استكشف الأكاديميات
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
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">نظام إدارة متكامل</h3>
                <p className="text-slate-600 dark:text-slate-400">إدارة الطلاب والحضور والحسابات والحصص المباشرة من لوحة تحكم واحدة وآمنة.</p>
              </div>
              <div className="flex flex-col space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Zap className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">أدوات بالذكاء الاصطناعي</h3>
                <p className="text-slate-600 dark:text-slate-400">جهز الاختبارات والواجبات وصححها على طول من خلال المساعد الذكي المدمج.</p>
              </div>
              <div className="flex flex-col space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Globe2 className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">مصممة للمنطقة العربية</h3>
                <p className="text-slate-600 dark:text-slate-400">دعم كامل للغة العربية في كل أجزاء المنصة، ومصممة خصيصًا لمنطقة الشرق الأوسط وشمال أفريقيا.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="w-full py-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">© 2024 EduSaaS. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4">
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">الشروط</Link>
            <Link href="#" className="text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">الخصوصية</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
