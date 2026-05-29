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

const SAR = (n: number) => `${n.toLocaleString()} SAR`;

export default function AdminSettings() {
  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Platform Settings / إعدادات المنصة</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Configure integrations, AI, payments, plans and centers / إعداد التكاملات والذكاء الاصطناعي والمدفوعات والخطط والمراكز
          </p>
        </div>

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
            <TabsTrigger value="live" className="gap-2 py-2"><Video className="h-4 w-4" /> Live Sessions</TabsTrigger>
            <TabsTrigger value="ai" className="gap-2 py-2"><Sparkles className="h-4 w-4" /> AI & Knowledge</TabsTrigger>
            <TabsTrigger value="payments" className="gap-2 py-2"><CreditCard className="h-4 w-4" /> Payments</TabsTrigger>
            <TabsTrigger value="plans" className="gap-2 py-2"><Layers className="h-4 w-4" /> Teacher Plans</TabsTrigger>
            <TabsTrigger value="centers" className="gap-2 py-2"><Building2 className="h-4 w-4" /> Centers</TabsTrigger>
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

/* ----------------------------- LIVE SESSIONS ----------------------------- */

const VIDEO_PROVIDERS = [
  {
    id: "teams", name: "Microsoft Teams", recommended: true,
    perHost: 4, currency: "USD", capacity: 300,
    note: "Microsoft 365 Business Basic. Cheapest per host AND highest capacity — best value for bulk seats.",
    pros: ["Lowest cost per host", "Largest capacity (300)", "Includes Office apps", "Strong enterprise admin"],
  },
  {
    id: "meet", name: "Google Meet", recommended: false,
    perHost: 6, currency: "USD", capacity: 100,
    note: "Bundled with Google Workspace Business Starter. Simplest UX, no app install.",
    pros: ["No app install (browser)", "Auto recordings to Drive (Standard+)", "Easy for students"],
  },
  {
    id: "zoom", name: "Zoom", recommended: false,
    perHost: 13.33, currency: "USD", capacity: 100,
    note: "Zoom Pro. Most familiar to teachers/students but priciest per host.",
    pros: ["Most familiar UX", "Breakout rooms", "Reliable at scale"],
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
            <TrendingUp className="h-5 w-5 text-primary" /> Cost Comparison — Which is cheapest? / مقارنة التكلفة
          </CardTitle>
          <CardDescription>
            Prices are per host/month for typical education plans. For bulk contracts, Google Meet and Teams are far cheaper than Zoom.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Price / host / month</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Est. for {seats} hosts</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...VIDEO_PROVIDERS].sort((a, b) => a.perHost - b.perHost).map((p) => (
                <TableRow key={p.id} className={provider === p.id ? "bg-primary/5" : ""}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {p.name}
                      {p.recommended && <Badge className="bg-emerald-500 hover:bg-emerald-600 gap-1"><Star className="h-3 w-3" /> Best value</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>${p.perHost.toFixed(2)}</TableCell>
                  <TableCell>{p.capacity} attendees</TableCell>
                  <TableCell className="font-semibold">${(p.perHost * seats).toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant={provider === p.id ? "default" : "outline"} onClick={() => setProvider(p.id)}>
                      {provider === p.id ? "Selected" : "Select"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span>Estimated hosts (teachers running live classes)</span>
              <span>{seats} hosts</span>
            </div>
            <Slider value={[seats]} onValueChange={(v) => setSeats(v[0])} min={10} max={1000} step={10} />
            <div className="flex items-center justify-between rounded-lg bg-white dark:bg-slate-900 border p-4 mt-3">
              <div>
                <p className="text-sm text-slate-500">Projected monthly cost with {selected.name}</p>
                <p className="text-2xl font-bold">${monthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo</p>
              </div>
              <Badge variant="outline" className="text-emerald-600 border-emerald-300">
                {selected.recommended ? "Recommended for bulk" : "Selected"}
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
                      <Label className="text-xs">Google OAuth Client ID</Label>
                      <Input placeholder="xxxx.apps.googleusercontent.com" value={creds.meetClientId} onChange={(e) => setCreds((c) => ({ ...c, meetClientId: e.target.value }))} />
                    </div>
                  )}
                  {p.id === "zoom" && (
                    <>
                      <div className="grid gap-1.5">
                        <Label className="text-xs">Zoom API Key</Label>
                        <Input placeholder="API Key" value={creds.zoomKey} onChange={(e) => setCreds((c) => ({ ...c, zoomKey: e.target.value }))} />
                      </div>
                      <div className="grid gap-1.5">
                        <Label className="text-xs">Zoom API Secret</Label>
                        <Input type="password" placeholder="API Secret" value={creds.zoomSecret} onChange={(e) => setCreds((c) => ({ ...c, zoomSecret: e.target.value }))} />
                      </div>
                    </>
                  )}
                  {p.id === "teams" && (
                    <div className="grid gap-1.5">
                      <Label className="text-xs">Microsoft Tenant ID</Label>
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
        <Button onClick={() => toast({ title: "Saved", description: `Default provider set to ${selected.name}.` })}>
          Save Live Session Settings
        </Button>
      </div>
    </div>
  );
}

/* --------------------------------- AI ----------------------------------- */

function AiTab() {
  const { toast } = useToast();
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-4o");
  const [apiKey, setApiKey] = useState("");
  const [temperature, setTemperature] = useState(40);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are an expert bilingual (Arabic/English) teaching assistant. Generate quizzes, lesson plans and explanations strictly from the uploaded curriculum library. Always cite the source book and chapter."
  );
  const [useLibraryOnly, setUseLibraryOnly] = useState(true);

  const [library, setLibrary] = useState([
    { id: "k1", title: "Mathematics — Grade 10 (MOE)", subject: "Mathematics", grade: "Grade 10", size: "12.4 MB", status: "indexed" },
    { id: "k2", title: "Physics Curriculum 2026", subject: "Physics", grade: "Grade 11", size: "8.1 MB", status: "indexed" },
    { id: "k3", title: "Arabic Grammar Reference", subject: "Arabic", grade: "All", size: "5.7 MB", status: "processing" },
  ]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", grade: "" });

  const addBook = () => {
    if (!form.title || !form.subject) {
      toast({ title: "Missing fields", description: "Title and subject are required.", variant: "destructive" });
      return;
    }
    setLibrary((l) => [...l, { id: `k${Date.now()}`, ...form, grade: form.grade || "All", size: "—", status: "processing" }]);
    toast({ title: "Book Added", description: `"${form.title}" is being indexed for the AI.` });
    setOpen(false);
    setForm({ title: "", subject: "", grade: "" });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> AI Engine / محرك الذكاء الاصطناعي</CardTitle>
            <CardDescription>Connect ChatGPT (OpenAI) or another provider that powers quiz & lesson generation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Provider</Label>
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
                <Label>Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o mini (cheaper)</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>API Key</Label>
              <Input type="password" placeholder="sk-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
              <p className="text-xs text-slate-500">Stored securely. Used server-side only — never exposed to students.</p>
            </div>
            <div className="grid gap-1.5">
              <Label>Creativity (temperature): {(temperature / 100).toFixed(2)}</Label>
              <Slider value={[temperature]} onValueChange={(v) => setTemperature(v[0])} min={0} max={100} step={5} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Answer only from curriculum library</p>
                <p className="text-xs text-slate-500">Restrict AI to uploaded books (reduces hallucination)</p>
              </div>
              <Switch checked={useLibraryOnly} onCheckedChange={setUseLibraryOnly} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Prompt / التعليمات الأساسية</CardTitle>
            <CardDescription>Global instructions applied to every AI request across the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea rows={11} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} className="font-mono text-sm" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> Curriculum Library / مكتبة الكتب والمناهج</CardTitle>
            <CardDescription>Books and curricula the AI reads from when generating content.</CardDescription>
          </div>
          <Button className="gap-2" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add Book</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Status</TableHead>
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
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" aria-label={`Remove ${b.title}`} onClick={() => setLibrary((l) => l.filter((x) => x.id !== b.id))}>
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
        <Button onClick={() => toast({ title: "Saved", description: "AI configuration updated." })}>Save AI Settings</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add Book to Library / إضافة كتاب</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>Book / Curriculum Title *</Label>
              <Input placeholder="e.g. Chemistry — Grade 12" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Subject *</Label>
                <Input placeholder="Chemistry" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Grade</Label>
                <Input placeholder="Grade 12" value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-6 text-center text-sm text-slate-500">
              <div className="space-y-1">
                <Upload className="h-6 w-6 mx-auto text-slate-400" />
                <p>Drop PDF/EPUB here or click to upload</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={addBook}>Add & Index</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ------------------------------ PAYMENTS -------------------------------- */

const GATEWAYS = [
  { id: "moyasar", name: "Moyasar", region: "Saudi Arabia", methods: "mada, Visa, Mastercard, Apple Pay", fee: "2.75% + 1 SAR" },
  { id: "tap", name: "Tap Payments", region: "GCC", methods: "mada, KNET, Visa, Apple Pay, benefit", fee: "2.85%" },
  { id: "hyperpay", name: "HyperPay", region: "MENA", methods: "mada, Visa, STC Pay, Apple Pay", fee: "2.7%" },
  { id: "paymob", name: "Paymob", region: "Egypt / GCC", methods: "Cards, Wallets, Fawry, Valu", fee: "2.5% + 3 EGP" },
  { id: "stripe", name: "Stripe", region: "Global", methods: "Cards, Apple/Google Pay", fee: "2.9% + 0.30 USD" },
  { id: "paypal", name: "PayPal", region: "Global", methods: "PayPal balance, Cards", fee: "3.49% + fixed" },
];

function PaymentsTab() {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ moyasar: true, tap: true, stripe: false, hyperpay: false, paymob: false, paypal: false });
  const [commission, setCommission] = useState(10);
  const [txnFee, setTxnFee] = useState(2);
  const [payoutCycle, setPayoutCycle] = useState("monthly");
  const [minPayout, setMinPayout] = useState(200);

  const exampleStudentFee = 300;
  const platformCut = (exampleStudentFee * commission) / 100;
  const teacherNet = exampleStudentFee - platformCut;

  return (
    <div className="space-y-6">
      {/* Revenue flow explainer */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5 text-primary" /> How money flows / كيف تتدفق الأموال</CardTitle>
          <CardDescription>Two revenue streams: platform subscriptions (you) + student fees (teachers, minus your commission).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><Users className="h-4 w-4" /> 1. Students pay</div>
            <p className="text-sm text-slate-500">Students pay monthly fees to their teacher/center through the platform checkout.</p>
            <p className="text-lg font-bold">{SAR(exampleStudentFee)}<span className="text-xs font-normal text-slate-500"> / student example</span></p>
          </div>
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><TrendingUp className="h-4 w-4" /> 2. You take commission</div>
            <p className="text-sm text-slate-500">The platform automatically deducts a {commission}% commission on every student payment.</p>
            <p className="text-lg font-bold text-emerald-600">+ {SAR(platformCut)}<span className="text-xs font-normal text-slate-500"> to you</span></p>
          </div>
          <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold"><Wallet className="h-4 w-4" /> 3. Teacher gets paid out</div>
            <p className="text-sm text-slate-500">Remaining balance is paid to the teacher on the payout cycle ({payoutCycle}).</p>
            <p className="text-lg font-bold">{SAR(teacherNet)}<span className="text-xs font-normal text-slate-500"> to teacher</span></p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Platform Earnings / أرباح المنصة</CardTitle>
            <CardDescription>Your two income sources.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-2">
              <Label>Commission on student payments: {commission}%</Label>
              <Slider value={[commission]} onValueChange={(v) => setCommission(v[0])} min={0} max={30} step={1} />
              <p className="text-xs text-slate-500">Charged to teachers/centers on every fee they collect.</p>
            </div>
            <div className="grid gap-2">
              <Label>Extra transaction fee passed to payer: {txnFee}%</Label>
              <Slider value={[txnFee]} onValueChange={(v) => setTxnFee(v[0])} min={0} max={5} step={0.5} />
              <p className="text-xs text-slate-500">Optional surcharge to cover gateway costs.</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-sm">
              <span className="font-medium">+ Subscription revenue:</span> teachers & centers also pay you a fixed monthly plan fee (see the <b>Teacher Plans</b> tab).
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Teacher Payouts / صرف مستحقات المعلمين</CardTitle>
            <CardDescription>When and how teachers withdraw their balance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-1.5">
              <Label>Payout cycle</Label>
              <Select value={payoutCycle} onValueChange={setPayoutCycle}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Minimum payout threshold: {SAR(minPayout)}</Label>
              <Slider value={[minPayout]} onValueChange={(v) => setMinPayout(v[0])} min={0} max={2000} step={50} />
            </div>
            <div className="grid gap-1.5">
              <Label>Payout method</Label>
              <Select defaultValue="bank">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer (IBAN)</SelectItem>
                  <SelectItem value="wallet">Digital Wallet (STC Pay / urpay)</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> Payment Gateways / بوابات الدفع</CardTitle>
          <CardDescription>Enable the gateways your students can pay with. MENA-first options included.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Gateway</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Methods</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead className="text-right">Enabled</TableHead>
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
        <Button onClick={() => toast({ title: "Saved", description: "Payment & revenue settings updated." })}>Save Payment Settings</Button>
      </div>
    </div>
  );
}

/* ------------------------------- PLANS ---------------------------------- */

type Plan = {
  id: string; name: string; nameAr: string; targetType: "teacher" | "center";
  price: number; maxStudents: number; aiCredits: number; popular: boolean; features: string[];
};

const INITIAL_PLANS: Plan[] = [
  { id: "plan-free", name: "Free", nameAr: "مجاني", targetType: "teacher", price: 0, maxStudents: 30, aiCredits: 10, popular: false, features: ["Up to 30 students", "5 lessons/month", "Basic analytics"] },
  { id: "plan-basic", name: "Basic", nameAr: "أساسي", targetType: "teacher", price: 149, maxStudents: 150, aiCredits: 100, popular: false, features: ["Up to 150 students", "Exams & assignments", "Analytics dashboard"] },
  { id: "plan-pro", name: "Pro", nameAr: "احترافي", targetType: "teacher", price: 399, maxStudents: 99999, aiCredits: 500, popular: true, features: ["Unlimited students", "AI exam generation", "Live classes", "Custom branding"] },
  { id: "plan-wl", name: "White Label", nameAr: "وايت ليبل", targetType: "teacher", price: 999, maxStudents: 99999, aiCredits: 2000, popular: false, features: ["Everything in Pro", "Custom domain", "Branded mobile app", "API access"] },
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
      toast({ title: "Missing fields", description: "Name and price are required.", variant: "destructive" });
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
    toast({ title: editing ? "Plan Updated" : "Plan Created", description: `${form.name} saved.` });
    setOpen(false);
  };

  const togglePopular = (id: string) => setPlans((ps) => ps.map((p) => ({ ...p, popular: p.id === id })));

  const [deleting, setDeleting] = useState<Plan | null>(null);
  const confirmDelete = () => {
    if (!deleting) return;
    setPlans((ps) => ps.filter((p) => p.id !== deleting.id));
    toast({ title: "Plan Deleted", description: `${deleting.name} has been removed.` });
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Teacher Subscription Plans / خطط اشتراك المعلمين</h2>
          <p className="text-sm text-slate-500">What teachers pay you each month to use the platform.</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus className="h-4 w-4" /> New Plan</Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <Card key={p.id} className={`relative flex flex-col ${p.popular ? "border-primary shadow-lg shadow-primary/10" : ""}`}>
            {p.popular && (
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 gap-1"><Crown className="h-3 w-3" /> Most Popular</Badge>
            )}
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{p.name}</span>
                <span className="text-xs font-normal text-slate-400">{p.nameAr}</span>
              </CardTitle>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">{p.price === 0 ? "Free" : p.price}</span>
                {p.price > 0 && <span className="text-sm text-slate-500">SAR/mo</span>}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Max students</span>
                <span className="font-medium">{p.maxStudents >= 99999 ? "Unlimited" : p.maxStudents}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">AI credits</span>
                <span className="font-medium">{p.aiCredits}/mo</span>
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
                <Button variant="outline" className="flex-1" onClick={() => openEdit(p)}>Edit</Button>
                <Button variant="outline" size="icon" className="text-red-500 hover:text-red-600" aria-label={`Delete ${p.name} plan`} onClick={() => setDeleting(p)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {!p.popular && (
                <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => togglePopular(p.id)}>Mark as popular</Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Plan / حذف الخطة</DialogTitle></DialogHeader>
          <p className="text-sm text-slate-500">
            Are you sure you want to delete the <b>{deleting?.name}</b> plan? This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Plan" : "New Plan"} / خطة</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Name (EN) *</Label>
                <Input placeholder="Pro" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Name (AR)</Label>
                <Input placeholder="احترافي" value={form.nameAr} onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label>Price (SAR) *</Label>
                <Input type="number" placeholder="399" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>Max Students</Label>
                <Input type="number" placeholder="150" value={form.maxStudents} onChange={(e) => setForm((f) => ({ ...f, maxStudents: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>AI Credits</Label>
                <Input type="number" placeholder="500" value={form.aiCredits} onChange={(e) => setForm((f) => ({ ...f, aiCredits: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Features (one per line)</Label>
              <Textarea rows={4} placeholder={"Unlimited students\nAI exam generation\nLive classes"} value={form.features} onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editing ? "Save Changes" : "Create Plan"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ------------------------------ CENTERS --------------------------------- */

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
    erp: "Full ERP system / نظام إدارة متكامل",
    attendance: "Attendance tracking / تتبع الحضور",
    parentPortal: "Parent portal / بوابة أولياء الأمور",
    financialReports: "Financial reports / التقارير المالية",
    multiBranch: "Multi-branch management / إدارة عدة فروع",
    crm: "CRM & lead management / إدارة العملاء المحتملين",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> Center Onboarding / إعداد المراكز</CardTitle>
            <CardDescription>Defaults applied when a tutoring center joins the platform.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Allow self-registration</p>
                <p className="text-xs text-slate-500">Centers can sign up without an invite</p>
              </div>
              <Switch checked={allowSelfReg} onCheckedChange={setAllowSelfReg} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Require admin approval</p>
                <p className="text-xs text-slate-500">Review centers before they go live</p>
              </div>
              <Switch checked={requireApproval} onCheckedChange={setRequireApproval} />
            </div>
            <div className="grid gap-1.5">
              <Label>Default plan for new centers</Label>
              <Select value={defaultPlan} onValueChange={setDefaultPlan}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="plan-center-starter">Center Starter — 499 SAR</SelectItem>
                  <SelectItem value="plan-center-pro">Center Professional — 1,499 SAR</SelectItem>
                  <SelectItem value="plan-center-enterprise">Center Enterprise — 3,999 SAR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Max branches per center: {maxBranches}</Label>
              <Slider value={[maxBranches]} onValueChange={(v) => setMaxBranches(v[0])} min={1} max={50} step={1} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-primary" /> Center Features / مزايا المراكز</CardTitle>
            <CardDescription>Toggle modules available to centers by default.</CardDescription>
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
        <Button onClick={() => toast({ title: "Saved", description: "Center configuration updated." })}>Save Center Settings</Button>
      </div>
    </div>
  );
}
