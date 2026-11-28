import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLiveSessions, useCreateLiveSession } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Video, Calendar, Users, Plus, ExternalLink, Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function TeacherLive() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", scheduledAt: "", duration: "60", maxAttendees: "50", platform: "zoom" });
  const { data: sessions, isLoading, refetch } = useGetLiveSessions({ teacherId: "t1" });
  const createSession = useCreateLiveSession();
  const { toast } = useToast();

  const platformLabel = (p?: string) => p === 'zoom' ? 'Zoom' : p === 'meet' ? 'Google Meet' : p === 'teams' ? 'MS Teams' : (p ?? '');
  const statusLabel = (s?: string) => s === 'live' ? 'مباشر الآن' : s === 'ended' ? 'منتهي' : s === 'scheduled' ? 'مجدول' : (s ?? '');

  const handleCopyLink = (sessionId: string) => {
    const link = `https://meet.edusaas.app/session/${sessionId}`;
    navigator.clipboard.writeText(link).then(() => {
      toast({ title: "تم نسخ الرابط!", description: "رابط الجلسة اتنسخ في الحافظة." });
    }).catch(() => {
      toast({ title: "رابط الجلسة", description: link });
    });
  };

  const handleJoin = (title: string) => {
    toast({ title: "جاري الدخول للجلسة", description: `فتح حصة "${title}" المباشرة...` });
    window.open("https://meet.edusaas.app", "_blank");
  };

  const handleViewRecording = (title: string) => {
    toast({ title: "التسجيل", description: `جاري تحميل تسجيل "${title}"...` });
  };

  const handleSubmit = () => {
    if (!form.title || !form.subject || !form.scheduledAt) {
      toast({ title: "حقول ناقصة", description: "العنوان والمادة وموعد الجلسة مطلوبين.", variant: "destructive" });
      return;
    }
    createSession.mutate(
      {
        data: {
          title: form.title,
          subject: form.subject,
          teacherId: "t1",
          scheduledAt: new Date(form.scheduledAt).toISOString(),
          duration: Number(form.duration),
          maxAttendees: Number(form.maxAttendees),
          platform: form.platform as "zoom" | "meet" | "teams",
        }
      },
      {
        onSuccess: () => {
          toast({ title: "تم جدولة الجلسة", description: `الجلسة "${form.title}" اتجدولت.` });
          setOpen(false);
          setForm({ title: "", subject: "", scheduledAt: "", duration: "60", maxAttendees: "50", platform: "zoom" });
          refetch();
        },
        onError: () => toast({ title: "خطأ", description: "تعذّر جدولة الجلسة.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">البث المباشر</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">جدولة وإدارة الفصول المباشرة</p>
          </div>
          <Button className="gap-2" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> جدولة جلسة
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [1, 2, 3].map(i => <Card key={i} className="h-48 animate-pulse bg-slate-100 dark:bg-slate-800" />)
          ) : sessions?.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500">لا توجد جلسات مباشرة مجدولة.</div>
          ) : (
            sessions?.map((session) => (
              <Card key={session.id} className="relative overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={session.status === 'live' ? 'destructive' : session.status === 'ended' ? 'secondary' : 'default'} className={session.status === 'live' ? 'animate-pulse' : ''}>
                      {session.status === 'live' ? '● مباشر الآن' : statusLabel(session.status)}
                    </Badge>
                    <Badge variant="outline">{platformLabel(session.platform)}</Badge>
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{session.title}</CardTitle>
                  <p className="text-sm text-slate-500">{session.subject}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(session.scheduledAt).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Users className="h-4 w-4" />
                    <span>{session.attendeesCount} {session.maxAttendees ? `/ ${session.maxAttendees}` : ''} حاضرين</span>
                  </div>

                  {session.status !== 'ended' ? (
                    <Button
                      className="w-full gap-2"
                      variant={session.status === 'live' ? 'default' : 'secondary'}
                      onClick={() => session.status === 'live' ? handleJoin(session.title) : handleCopyLink(session.id)}
                    >
                      {session.status === 'live' ? (
                        <><Video className="h-4 w-4" /> دخول الجلسة</>
                      ) : (
                        <><Copy className="h-4 w-4" /> نسخ الرابط</>
                      )}
                    </Button>
                  ) : (
                    <Button className="w-full gap-2" variant="outline" onClick={() => handleViewRecording(session.title)}>
                      <ExternalLink className="h-4 w-4" /> عرض التسجيل
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>جدولة حصة مباشرة</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>عنوان الجلسة *</Label>
              <Input placeholder="مثال: مراجعة الجبر — الفصل الخامس" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input placeholder="مثال: الرياضيات" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>التاريخ والوقت *</Label>
              <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-1.5">
                <Label>المنصة</Label>
                <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zoom">Zoom</SelectItem>
                    <SelectItem value="meet">Google Meet</SelectItem>
                    <SelectItem value="teams">MS Teams</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>المدة (دقيقة)</Label>
                <Input type="number" placeholder="60" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
              <div className="grid gap-1.5">
                <Label>أقصى عدد حضور</Label>
                <Input type="number" placeholder="50" value={form.maxAttendees} onChange={e => setForm(f => ({ ...f, maxAttendees: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleSubmit} disabled={createSession.isPending}>
              {createSession.isPending ? "جاري الجدولة..." : "جدولة الجلسة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
