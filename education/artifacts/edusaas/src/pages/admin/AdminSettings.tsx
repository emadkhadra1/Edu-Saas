import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Video, Sparkles, CreditCard, Layers, Building2, BookOpen, Plus, Trash2,
  CheckCircle2, Wallet, TrendingUp, Users, Star, Crown, Upload, FileText, Trophy,
} from "lucide-react";

const EGP = (n: number) => `${n.toLocaleString()} ج.م`;

export default function AdminSettings() {
  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إعدادات المنصة</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            إعداد التكاملات والذكاء الاصطناعي والمدفوعات والباقات والمراكز
          </p>
        </div>

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
            <TabsTrigger value="live" className="gap-2 py-2"><Video className="h-4 w-4" /> البث المباشر</TabsTrigger>
            <TabsTrigger value="ai" className="gap-2 py-2"><Sparkles className="h-4 w-4" /> الذكاء الاصطناعي والمكتبة</TabsTrigger>
            <TabsTrigger value="payments" className="gap-2 py-2"><CreditCard className="h-4 w-4" /> المدفوعات</TabsTrigger>
            <TabsTrigger value="plans" className="gap-2 py-2"><Layers className="h-4 w-4" /> باقات المعلمين</TabsTrigger>
            <TabsTrigger value="centers" className="gap-2 py-2"><Building2 className="h-4 w-4" /> المراكز</TabsTrigger>
          </TabsList>

          <TabsContent value="live"><LiveSessionsTab /></TabsContent>
          <TabsContent value="ai"><AiTab /></TabsContent>
          <TabsContent value="payments"><PaymentsTab /></TabsContent>
          <TabsContent value="plans"><PlansTab /></TabsContent>
          <TabsContent value="centers"><CentersTab /></TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

const VIDEO_PROVIDERS = [
  {
    id: "teams", name: "Microsoft Teams", recommended: true,
    perHost: 4, currency: "USD", capacity: 300,
    note: "باقة Microsoft 365 Business Basic. أرخص سعر للمستخدم وأعلى سعة في نفس الوقت — أفضل قيمة لعدد كبير من الحسابات.",
    pros: ["أقل تكلفة لكل مستخدم", "أعلى سعة (300 حضور)", "يتضمن تطبيقات أوفيس", "إدارة مؤسسية قوية"],
  },
  {
    id: "meet", name: "Google Meet", recommended: false,
    perHost: 6, currency: "USD", capacity: 100,
    note: "يأتي مع Google Workspace Business Starter. أبسط واجهة استخدام، بدون تثبيت تطبيق.",
    pros: ["بدون تثبيت تطبيق (يفتح من المتصفح)", "تسجيل تلقائي على Drive (Standard فأعلى)", "سهل للطلاب"],
  },
  {
    id: "zoom", name: "Zoom", recommended: false,
    perHost: 13.33, currency: "USD", capacity: 100,
    note: "باقة Zoom Pro. الأكثر شهرة بين المعلمين والطلاب لكن الأغلى سعرًا للمستخدم.",
    pros: ["أكثر واجهة استخدام مألوفة", "غرف فرعية (Breakout Rooms)", "أداء ثابت مع الأعداد الكبيرة"],
  },
];

function LiveSessionsTab() {
  const { toast } = useToast();
  const [provider, setProvider] = useState("teams");
  const [seats, setSeats] = useState(100);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ teams: true, meet: false, zoom: false });
  const [creds, setCreds] = useState({ meetClientId: "", zoomKey: "", zoomSecret: "", teamsTenant: "" });

  const selected = VIDEO_PROVIDERS.find((p) => p.id === provider)!;
  const monthly = selected.perHost * seats;

  return (
    <div className="space-y-6">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> مقارنة التكلفة — أيهم الأرخص؟
          </CardTitle>
          <CardDescription>
            الأسعار حسب كل مستخدم في الشهر للباقات التعليمية المعتادة. للعقود الكبيرة، Google Meet و Teams أرخص بكثير من Zoom.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المزود</TableHead>
                <TableHead>السعر / مستخدم / شهر</TableHead>
                <TableHead>السعة</TableHead>
                <TableHead>التقدير لـ {seats} مستخدم</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...VIDEO_PROVIDERS].sort((a, b) => a.perHost - b.perHost).map((p) => (
                <TableRow key={p.id} className={provider === p.id ? "bg-primary/5" : ""}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {p.name}
                      {p.recommended && <Badge className="bg-emerald-500 hover:bg-emerald-600 gap-1"><Star className="h-3 w-3" /> أفضل قيمة</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>${p.perHost.toFixed(2)}</TableCell>
                  <TableCell>{p.capacity} حضور</TableCell>
                  <TableCell className="font-semibold">${(p.perHost * seats).toLocaleString(undefined, { maximumFractionDigits: 0 })}/شهر</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant={provider === p.id ? "default" : "outline"} onClick={() => setProvider(p.id)}>
                      {provider === p.id ? "مختار" : "اختيار"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span>عدد المضيفين المتوقع (المعلمين اللي بيشغلوا حصص لايف)</span>
              <span>{seats} مضيف</span>
            </div>
            <Slider value={[seats]} onValueChange={(v) => setSeats(v[0])} min={10} max={1000} step={10} />
            <div className="flex items-center justify-between rounded-lg bg-white dark:bg-slate-900 border p-4 mt-3">
              <div>
                <p className="text-sm text-slate-500">التكلفة الشهرية المتوقعة باستخدام {selected.name}</p>
                <p className="text-2xl font-bold">${monthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}/شهر</p>
              </div>
              <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                {selected.recommended ? "موصى به للأعداد الكبيرة" : "مختار"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {VIDEO_PROVIDERS.map((p) => (
          <Card key={p.id} className={enabled[p.id] ? "border-primary/40" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{p.name}</CardTitle>
                <Switch checked={enabled[p.id]} onCheckedChange={(v) => setEnabled((e) => ({ ...e, [p.id]: v }))} />
              </div>
              <CardDescription>{p.note}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <ul className="space-y-1.5 text-sm">
                {p.pros.map((pro) => (
                  <li key={pro} className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> {pro}
                  </li>
                ))}
              </ul>
              {enabled[p.id] && (
                <div className="space-y-2 pt-2 border-t">
                  {p.id === "meet" && (
                    <div className="grid gap-1.5">
                      <Label className="text-xs">معرّف عميل Google OAuth</Label>
                      <Input placeholder="xxxx.apps.googleusercontent.com" value={creds.meetClientId} onChange={(e) => setCreds((c) => ({ ...c, meetClientId: e.target.value }))} />
                    </div>
                  )}
                  {p.id === "zoom" && (
                    <>
                      <div className="grid gap-1.5">
                        <Label className="text-xs">مفتاح Zoom API</Label>
                        <Input placeholder="مفتاح API" value={creds.zoomKey} onChange={(e) => setCreds((c) => ({ ...c, zoomKey: e.target.value }))} />
                      </div>
                      <div className="grid gap-1.5">
                        <Label className="text-xs">سر Zoom API</Label>
                        <Input type="password" placeholder="كلمة سر API" value={creds.zoomSecret} onChange={(e) => setCreds((c) => ({ ...c, zoomSecret: e.target.value }))} />
                      </div>
                    </>
                  )}
                  {p.id === "teams" && (
                    <div className="grid gap-1.5">
                      <Label className="text-xs">معرّف Microsoft Tenant</Label>
                      <Input placeholder="Tenant / Directory ID" value={creds.teamsTenant} onChange={(e) => setCreds((c) => ({ ...c, teamsTenant: e.target.value }))} />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: "تم الحفظ", description: `تم اختيار ${selected.name} كمزود افتراضي.` })}>
          حفظ إعدادات البث المباشر
        </Button>
      </div>
    </div>
  );
}

function AiTab() {
  const { toast } = useToast();
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-4o");
  const [apiKey, setApiKey] = useState("");
  const [temperature, setTemperature] = useState(40);
  const [systemPrompt, setSystemPrompt] = useState(
    "أنت مساعد تدريس خبير يتكلم العربية والإنجليزية. ولّد اختبارات وخطط دروس وشروحات اعتمادًا فقط على مكتبة المناهج المرفوعة. اذكر دائمًا الكتاب والفصل المرجعي."
  );
  const [useLibraryOnly, setUseLibraryOnly] = useState(true);

  const [library, setLibrary] = useState([
    { id: "k1", title: "رياضيات — الصف العاشر (وزارة التربية)", subject: "رياضيات", grade: "الصف العاشر", size: "12.4 ميجا", status: "indexed" },
    { id: "k2", title: "منهج فيزياء 2026", subject: "فيزياء", grade: "الصف الحادي عشر", size: "8.1 ميجا", status: "indexed" },
    { id: "k3", title: "مرجع قواعد اللغة العربية", subject: "عربي", grade: "كل الصفوف", size: "5.7 ميجا", status: "processing" },
  ]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", grade: "" });

  const STATUS_LABEL: Record<string, string> = {
    indexed: "مفهرس",
    processing: "قيد المعالجة",
  };

  const addBook = () => {
    if (!form.title || !form.subject) {
      toast({ title: "حقول ناقصة", description: "العنوان والمادة مطلوبين.", variant: "destructive" });
      return;
    }
    setLibrary((l) => [...l, { id: `k${Date.now()}`, ...form, grade: form.grade || "كل الصفوف", size: "—", status: "processing" }]);
    toast({ title: "تم إضافة الكتاب", description: `"${form.title}" قيد الفهرسة للذكاء الاصطناعي.` });
    setOpen(false);
    setForm({ title: "", subject: "", grade: "" });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> محرك الذكاء الاصطناعي</CardTitle>
            <CardDescription>اربط ChatGPT (OpenAI) أو أي مزود آخر لتوليد الاختبارات والدروس.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>المزود</Label>
                <Select value={provider} onValueChange={setProvider}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI (ChatGPT)</SelectItem>
                    <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>الموديل</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o mini (أرخص)</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>مفتاح API</Label>
              <Input type="password" placeholder="sk-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
              <p className="text-xs text-slate-500">محفوظ بشكل آمن. يُستخدم من الخادم فقط — مش بيتعرّض للطلاب.</p>
            </div>
            <div className="grid gap-1.5">
              <Label>درجة الإبداع (Temperature): {(temperature / 100).toFixed(2)}</Label>
              <Slider value={[temperature]} onValueChange={(v) => setTemperature(v[0])} min={0} max={100} step={5} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">الرد فقط من مكتبة المناهج</p>
                <p className="text-xs text-slate-500">قَيّد الذكاء الاصطناعي على الكتب المرفوعة (يقلل الأخطاء)</p>
              </div>
              <Switch checked={useLibraryOnly} onCheckedChange={setUseLibraryOnly} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>التعليمات الأساسية</CardTitle>
            <CardDescription>تعليمات عامة بتتطبق على كل طلبات الذكاء الاصطناعي في المنصة.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea rows={11} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} className="font-mono text-sm" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> مكتبة المناهج</CardTitle>
            <CardDescription>الكتب والمناهج اللي بيقرأ منها الذكاء الاصطناعي عند توليد المحتوى.</CardDescription>
          </div>
          <Button className="gap-2" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> إضافة كتاب</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>العنوان</TableHead>
                <TableHead>المادة</TableHead>
                <TableHead>الصف</TableHead>
                <TableHead>الحجم</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {library.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium flex items-center gap-2"><FileText className="h-4 w-4 text-slate-400" /> {b.title}</TableCell>
                  <TableCell>{b.subject}</TableCell>
                  <TableCell>{b.grade}</TableCell>
                  <TableCell>{b.size}</TableCell>
                  <TableCell>
                    <Badge variant={b.status === "indexed" ? "default" : "secondary"} className={b.status === "indexed" ? "bg-emerald-500 hover:bg-emerald-600" : ""}>
                      {STATUS_LABEL[b.status] ?? b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" aria-label={`حذف ${b.title}`} onClick={() => setLibrary((l) => l.filter((x) => x.id !== b.id))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: "تم الحفظ", description: "تم تحديث إعدادات الذكاء الاصطناعي." })}>حفظ إعدادات الذكاء الاصطناعي</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>إضافة كتاب للمكتبة</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>عنوان الكتاب أو المنهج *</Label>
              <Input placeholder="مثال: كيمياء — الصف الثاني عشر" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>المادة *</Label>
                <Input placeholder="كيمياء" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الصف</Label>
                <Input placeholder="الصف الثاني عشر" value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-6 text-center text-sm text-slate-500">
              <div className="space-y-1">
                <Upload className="h-6 w-6 mx-auto text-slate-400" />
                <p>اسحب ملف PDF/EPUB هنا أو اضغط للرفع</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={addBook}>إضافة وفهرسة</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const GATEWAYS = [
  { id: "visa", name: "Visa / Mastercard — فيزا/ماستركارد", region: "مصر", methods: "بطاقات ائتمان وخصم (Visa, Mastercard, Meeza)", fee: "2.5% + 3 ج.م" },
  { id: "instapay", name: "InstaPay — انستاباي", region: "مصر", methods: "تحويل فوري من أي حساب بنكي (IPN)", fee: "0.5% (حد أقصى 20 ج.م)" },
  { id: "fawry", name: "Fawry — فوري", region: "مصر", methods: "دفع نقدي عبر منافذ فوري والكود المرجعي", fee: "1% + 2 ج.م" },
  { id: "wallets", name: "محافظ الموبايل", region: "مصر", methods: "Vodafone Cash, Orange Cash, Etisalat Cash, WE Pay", fee: "1.5%" },
];

function PaymentsTab() {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ visa: true, instapay: true, fawry: true, wallets: true });
  const [commission, setCommission] = useState(10);
  const [txnFee, setTxnFee] = useState(2);
  const [payoutCycle, setPayoutCycle] = useState("monthly");
  const [minPayout, setMinPayout] = useState(500);

  const CYCLE_LABEL: Record<string, string> = {
    weekly: "أسبوعي",
    biweekly: "كل أسبوعين",
    monthly: "شهري",
  };

  const exampleStudentFee = 600;
  const platformCut = (exampleStudentFee * commission) / 100;
  const teacherNet = exampleStudentFee - platformCut;

  return (
    <div className="space-y-6">
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5 text-primary" /> كيف تتدفق الأموال</CardTitle>
          <CardDescription>مصدران للإيرادات: اشتراكات المنصة (ليك) + رسوم الطلاب (للمعلمين بعد خصم العمولة).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><Users className="h-4 w-4" /> 1. الطلاب بيدفعوا</div>
            <p className="text-sm text-slate-500">الطلاب بيدفعوا رسوم شهرية للمعلم أو المركز عن طريق صفحة الدفع.</p>
            <p className="text-lg font-bold">{EGP(exampleStudentFee)}<span className="text-xs font-normal text-slate-500"> / كمثال لكل طالب</span></p>
          </div>
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><TrendingUp className="h-4 w-4" /> 2. أنت تأخذ العمولة</div>
            <p className="text-sm text-slate-500">المنصة بتخصم تلقائيًا عمولة {commission}% على كل دفعة من الطالب.</p>
            <p className="text-lg font-bold text-emerald-600">+ {EGP(platformCut)}<span className="text-xs font-normal text-slate-500"> ليك</span></p>
          </div>
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><Wallet className="h-4 w-4" /> 3. المعلم يقبض مستحقاته</div>
            <p className="text-sm text-slate-500">الرصيد المتبقي يتم تحويله للمعلم حسب دورة الصرف ({CYCLE_LABEL[payoutCycle] ?? payoutCycle}).</p>
            <p className="text-lg font-bold">{EGP(teacherNet)}<span className="text-xs font-normal text-slate-500"> للمعلم</span></p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>أرباح المنصة</CardTitle>
            <CardDescription>مصدرين دخلك.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-2">
              <Label>العمولة على دفعات الطلاب: {commission}%</Label>
              <Slider value={[commission]} onValueChange={(v) => setCommission(v[0])} min={0} max={30} step={1} />
              <p className="text-xs text-slate-500">بتتخصم من المعلمين والمراكز على كل دفعة بيقبضوها.</p>
            </div>
            <div className="grid gap-2">
              <Label>رسوم معاملة إضافية يتحملها الدافع: {txnFee}%</Label>
              <Slider value={[txnFee]} onValueChange={(v) => setTxnFee(v[0])} min={0} max={5} step={0.5} />
              <p className="text-xs text-slate-500">رسوم اختيارية لتغطية تكاليف بوابة الدفع.</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-sm">
              <span className="font-medium">+ إيرادات الاشتراكات:</span> المعلمين والمراكز كمان بيدفعوا اشتراك شهري ثابت (شوف تبويب <b>باقات المعلمين</b>).
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>صرف مستحقات المعلمين</CardTitle>
            <CardDescription>إمتى وإزاي المعلمين بيسحبوا رصيدهم.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-1.5">
              <Label>دورة الصرف</Label>
              <Select value={payoutCycle} onValueChange={setPayoutCycle}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">أسبوعي</SelectItem>
                  <SelectItem value="biweekly">كل أسبوعين</SelectItem>
                  <SelectItem value="monthly">شهري</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>الحد الأدنى للصرف: {EGP(minPayout)}</Label>
              <Slider value={[minPayout]} onValueChange={(v) => setMinPayout(v[0])} min={0} max={2000} step={50} />
            </div>
            <div className="grid gap-1.5">
              <Label>طريقة الصرف</Label>
              <Select defaultValue="bank">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">تحويل بنكي (IBAN)</SelectItem>
                  <SelectItem value="wallet">محفظة إلكترونية (Vodafone Cash / InstaPay)</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> بوابات الدفع</CardTitle>
          <CardDescription>فعّل البوابات اللي تحب طلابك يدفعوا من خلالها. الخيارات الموجودة مناسبة للسوق المصري والمنطقة.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>البوابة</TableHead>
                <TableHead>المنطقة</TableHead>
                <TableHead>وسائل الدفع</TableHead>
                <TableHead>الرسوم</TableHead>
                <TableHead className="text-right">مفعّل</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {GATEWAYS.map((g) => (
                <TableRow key={g.id}>
                  <TableCell className="font-medium">{g.name}</TableCell>
                  <TableCell>{g.region}</TableCell>
                  <TableCell className="text-sm text-slate-500">{g.methods}</TableCell>
                  <TableCell className="text-sm">{g.fee}</TableCell>
                  <TableCell className="text-right">
                    <Switch checked={enabled[g.id]} onCheckedChange={(v) => setEnabled((e) => ({ ...e, [g.id]: v }))} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: "تم الحفظ", description: "تم تحديث إعدادات المدفوعات والإيرادات." })}>حفظ إعدادات المدفوعات</Button>
      </div>
    </div>
  );
}

type Plan = {
  id: string; name: string; nameAr: string; targetType: "teacher" | "center";
  price: number; maxStudents: number; aiCredits: number; popular: boolean; features: string[];
};

const INITIAL_PLANS: Plan[] = [
  { id: "plan-free", name: "Free", nameAr: "مجاني", targetType: "teacher", price: 0, maxStudents: 30, aiCredits: 10, popular: false, features: ["حتى 30 طالب", "5 دروس في الشهر", "تحليلات أساسية"] },
  { id: "plan-basic", name: "Basic", nameAr: "أساسي", targetType: "teacher", price: 149, maxStudents: 150, aiCredits: 100, popular: false, features: ["حتى 150 طالب", "امتحانات وواجبات", "لوحة تحليلات"] },
  { id: "plan-pro", name: "Pro", nameAr: "احترافي", targetType: "teacher", price: 399, maxStudents: 99999, aiCredits: 500, popular: true, features: ["طلاب بدون حد", "توليد امتحانات بالذكاء الاصطناعي", "حصص لايف", "هوية مخصصة"] },
  { id: "plan-wl", name: "White Label", nameAr: "وايت ليبل", targetType: "teacher", price: 999, maxStudents: 99999, aiCredits: 2000, popular: false, features: ["كل مزايا الاحترافي", "دومين مخصص", "تطبيق موبايل باسمك", "وصول للـ API"] },
];

function PlansTab() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState({ name: "", nameAr: "", price: "", maxStudents: "", aiCredits: "", features: "" });

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", nameAr: "", price: "", maxStudents: "", aiCredits: "", features: "" });
    setOpen(true);
  };
  const openEdit = (p: Plan) => {
    setEditing(p);
    setForm({ name: p.name, nameAr: p.nameAr, price: String(p.price), maxStudents: String(p.maxStudents), aiCredits: String(p.aiCredits), features: p.features.join("\n") });
    setOpen(true);
  };

  const save = () => {
    if (!form.name || !form.price) {
      toast({ title: "حقول ناقصة", description: "الاسم والسعر مطلوبين.", variant: "destructive" });
      return;
    }
    const payload: Plan = {
      id: editing?.id ?? `plan-${Date.now()}`,
      name: form.name, nameAr: form.nameAr, targetType: "teacher",
      price: Number(form.price), maxStudents: Number(form.maxStudents) || 0, aiCredits: Number(form.aiCredits) || 0,
      popular: editing?.popular ?? false,
      features: form.features.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    setPlans((ps) => (editing ? ps.map((p) => (p.id === editing.id ? payload : p)) : [...ps, payload]));
    toast({ title: editing ? "تم تحديث الباقة" : "تم إنشاء الباقة", description: `تم حفظ ${form.name}.` });
    setOpen(false);
  };

  const togglePopular = (id: string) => setPlans((ps) => ps.map((p) => ({ ...p, popular: p.id === id })));

  const [deleting, setDeleting] = useState<Plan | null>(null);
  const confirmDelete = () => {
    if (!deleting) return;
    setPlans((ps) => ps.filter((p) => p.id !== deleting.id));
    toast({ title: "تم حذف الباقة", description: `تم حذف ${deleting.name}.` });
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">باقات اشتراك المعلمين</h2>
          <p className="text-sm text-slate-500">المبلغ اللي بيدفعوه المعلمين شهريًا لاستخدام المنصة.</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus className="h-4 w-4" /> باقة جديدة</Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <Card key={p.id} className={`relative flex flex-col ${p.popular ? "border-primary shadow-lg shadow-primary/10" : ""}`}>
            {p.popular && (
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 gap-1"><Crown className="h-3 w-3" /> الأكثر طلبًا</Badge>
            )}
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{p.nameAr || p.name}</span>
                <span className="text-xs font-normal text-slate-400">{p.name}</span>
              </CardTitle>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">{p.price === 0 ? "مجاني" : p.price}</span>
                {p.price > 0 && <span className="text-sm text-slate-500">ج.م/شهر</span>}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">الحد الأقصى للطلاب</span>
                <span className="font-medium">{p.maxStudents >= 99999 ? "بدون حد" : p.maxStudents}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">رصيد الذكاء الاصطناعي</span>
                <span className="font-medium">{p.aiCredits}/شهر</span>
              </div>
              <ul className="space-y-1.5 pt-2 border-t">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </CardContent>
            <div className="p-4 pt-0 space-y-2">
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => openEdit(p)}>تعديل</Button>
                <Button variant="outline" size="icon" className="text-red-500 hover:text-red-600" aria-label={`حذف باقة ${p.name}`} onClick={() => setDeleting(p)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {!p.popular && (
                <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => togglePopular(p.id)}>تحديدها كالأكثر طلبًا</Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>حذف الباقة</DialogTitle></DialogHeader>
          <p className="text-sm text-slate-500">
            هل أنت متأكد من حذف باقة <b>{deleting?.name}</b>؟ لا يمكن التراجع عن هذه العملية.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>إلغاء</Button>
            <Button variant="destructive" onClick={confirmDelete}>حذف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? "تعديل الباقة" : "باقة جديدة"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>الاسم (إنجليزي) *</Label>
                <Input placeholder="Pro" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الاسم (عربي)</Label>
                <Input placeholder="احترافي" value={form.nameAr} onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label>السعر (ج.م) *</Label>
                <Input type="number" placeholder="399" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>الحد الأقصى للطلاب</Label>
                <Input type="number" placeholder="150" value={form.maxStudents} onChange={(e) => setForm((f) => ({ ...f, maxStudents: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>رصيد الذكاء الاصطناعي</Label>
                <Input type="number" placeholder="500" value={form.aiCredits} onChange={(e) => setForm((f) => ({ ...f, aiCredits: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>المزايا (ميزة في كل سطر)</Label>
              <Textarea rows={4} placeholder={"طلاب بدون حد\nتوليد امتحانات بالذكاء الاصطناعي\nحصص لايف"} value={form.features} onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={save}>{editing ? "حفظ التعديلات" : "إنشاء الباقة"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CentersTab() {
  const { toast } = useToast();
  const [allowSelfReg, setAllowSelfReg] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);
  const [maxBranches, setMaxBranches] = useState(3);
  const [defaultPlan, setDefaultPlan] = useState("plan-center-pro");
  const [features, setFeatures] = useState<Record<string, boolean>>({
    erp: true, attendance: true, parentPortal: true, financialReports: true, multiBranch: true, crm: false,
  });

  const FEATURE_LABELS: Record<string, string> = {
    erp: "نظام إدارة متكامل (ERP)",
    attendance: "تتبع الحضور",
    parentPortal: "بوابة أولياء الأمور",
    financialReports: "التقارير المالية",
    multiBranch: "إدارة عدة فروع",
    crm: "إدارة العملاء المحتملين (CRM)",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> إعداد المراكز</CardTitle>
            <CardDescription>الإعدادات الافتراضية اللي بتتطبق لما مركز جديد ينضم للمنصة.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">السماح بالتسجيل الذاتي</p>
                <p className="text-xs text-slate-500">المراكز تقدر تسجل بدون دعوة</p>
              </div>
              <Switch checked={allowSelfReg} onCheckedChange={setAllowSelfReg} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">يلزم موافقة المدير</p>
                <p className="text-xs text-slate-500">مراجعة المراكز قبل تفعيلها</p>
              </div>
              <Switch checked={requireApproval} onCheckedChange={setRequireApproval} />
            </div>
            <div className="grid gap-1.5">
              <Label>الباقة الافتراضية للمراكز الجديدة</Label>
              <Select value={defaultPlan} onValueChange={setDefaultPlan}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="plan-center-starter">ستارتر — 499 ج.م</SelectItem>
                  <SelectItem value="plan-center-pro">احترافي — 1,499 ج.م</SelectItem>
                  <SelectItem value="plan-center-enterprise">إنتربرايز — 3,999 ج.م</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>الحد الأقصى للفروع لكل مركز: {maxBranches}</Label>
              <Slider value={[maxBranches]} onValueChange={(v) => setMaxBranches(v[0])} min={1} max={50} step={1} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-primary" /> مزايا المراكز</CardTitle>
            <CardDescription>فعّل أو عطّل الوحدات المتاحة للمراكز افتراضيًا.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.keys(FEATURE_LABELS).map((key) => (
              <div key={key} className="flex items-center justify-between rounded-lg border p-3">
                <p className="text-sm font-medium">{FEATURE_LABELS[key]}</p>
                <Switch checked={features[key]} onCheckedChange={(v) => setFeatures((f) => ({ ...f, [key]: v }))} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: "تم الحفظ", description: "تم تحديث إعدادات المراكز." })}>حفظ إعدادات المراكز</Button>
      </div>
    </div>
  );
}
