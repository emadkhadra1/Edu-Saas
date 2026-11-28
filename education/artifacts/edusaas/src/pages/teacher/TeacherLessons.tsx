import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLessons, useCreateLesson } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Play, FileText, Video, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function TeacherLessons() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", type: "video", duration: "" });
  const { data: lessons, isLoading, refetch } = useGetLessons();
  const createLesson = useCreateLesson();
  const { toast } = useToast();

  const getIcon = (type: string) => {
    switch (type) {
      case 'video': return <Play className="h-4 w-4" />;
      case 'live': return <Video className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const typeLabel = (t: string) => t === 'video' ? 'فيديو' : t === 'live' ? 'مباشر' : t === 'document' ? 'مستند' : t;
  const statusLabel = (s: string) => s === 'published' ? 'منشور' : s === 'draft' ? 'مسودة' : s;

  const handleSubmit = () => {
    if (!form.title || !form.subject) {
      toast({ title: "حقول ناقصة", description: "العنوان والمادة مطلوبين.", variant: "destructive" });
      return;
    }
    createLesson.mutate(
      { data: { title: form.title, subject: form.subject, type: form.type as "video" | "live" | "document", teacherId: "t1", duration: Number(form.duration) || 0 } },
      {
        onSuccess: () => {
          toast({ title: "تم إنشاء الدرس", description: `الدرس "${form.title}" أُضيف إلى مكتبتك.` });
          setOpen(false);
          setForm({ title: "", subject: "", type: "video", duration: "" });
          refetch();
        },
        onError: () => toast({ title: "خطأ", description: "تعذّر إنشاء الدرس.", variant: "destructive" }),
      }
    );
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">مكتبة الدروس</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">إدارة المحتوى التعليمي</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="ابحث في الدروس..."
                className="pl-9 bg-white dark:bg-slate-900"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> إنشاء درس
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-64 animate-pulse bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {lessons?.filter(l => l.title.toLowerCase().includes(search.toLowerCase())).map((lesson) => (
              <Card key={lesson.id} className="overflow-hidden group hover:border-primary/50 transition-colors cursor-pointer">
                <div className="h-40 bg-slate-100 dark:bg-slate-800 relative">
                  {lesson.thumbnail ? (
                    <img src={lesson.thumbnail} alt={lesson.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      {getIcon(lesson.type)}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge className="bg-white/90 text-slate-900 hover:bg-white border-none shadow-sm backdrop-blur-sm">{lesson.duration} د</Badge>
                    <Badge variant={lesson.status === 'published' ? 'default' : 'secondary'} className="shadow-sm">{statusLabel(lesson.status)}</Badge>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="secondary" className="bg-black/50 text-white border-none backdrop-blur-sm gap-1">
                      {getIcon(lesson.type)} {typeLabel(lesson.type)}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-1 mb-4">
                    <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">{lesson.title}</h3>
                    <p className="text-sm text-slate-500">{lesson.subject}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>{lesson.viewsCount} مشاهدة</span>
                    <span>{new Date(lesson.createdAt).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>إنشاء درس جديد</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label>عنوان الدرس *</Label>
              <Input placeholder="مثال: مقدمة في الجبر" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid gap-1.5">
              <Label>المادة *</Label>
              <Input placeholder="مثال: الرياضيات" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>النوع</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">فيديو</SelectItem>
                    <SelectItem value="live">مباشر</SelectItem>
                    <SelectItem value="document">مستند</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>المدة (دقيقة)</Label>
                <Input type="number" placeholder="45" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={handleSubmit} disabled={createLesson.isPending}>
              {createLesson.isPending ? "جاري الإنشاء..." : "إنشاء الدرس"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
