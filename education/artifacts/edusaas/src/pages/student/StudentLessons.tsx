import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLessons, getGetLessonsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Play, FileText, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useRequireStudentId } from "@/lib/studentSession";

export default function StudentLessons() {
  const [search, setSearch] = useState("");
  const studentId = useRequireStudentId();
  const { data: lessons, isLoading } = useGetLessons(
    { studentId: studentId ?? "" },
    {
      query: {
        enabled: !!studentId,
        queryKey: getGetLessonsQueryKey({ studentId: studentId ?? "" }),
      },
    },
  );

  const getIcon = (type: string) => {
    switch(type) {
      case 'video': return <Play className="h-4 w-4" />;
      case 'live': return <Video className="h-4 w-4" />;
      case 'document': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch(type) {
      case 'video': return 'فيديو';
      case 'live': return 'بث مباشر';
      case 'document': return 'مستند';
      default: return type;
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">دروسي</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">المواد التعليمية المتاحة</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <Input 
              placeholder="ابحث في الدروس..." 
              className="pl-9 bg-white dark:bg-slate-900" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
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
            {lessons?.filter(l => l.status === "published" && l.title.toLowerCase().includes(search.toLowerCase())).map((lesson) => (
              <Card key={lesson.id} className="overflow-hidden group hover:shadow-md transition-all cursor-pointer border-slate-200 dark:border-slate-800">
                <div className="h-40 bg-slate-100 dark:bg-slate-800 relative">
                  {lesson.thumbnail ? (
                    <img src={lesson.thumbnail} alt={lesson.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      {getIcon(lesson.type)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="secondary" className="rounded-full shadow-lg">ابدأ التعلم</Button>
                  </div>
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge className="bg-white/90 text-slate-900 hover:bg-white border-none shadow-sm backdrop-blur-sm">
                      {lesson.duration} دقيقة
                    </Badge>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="secondary" className="bg-black/50 text-white border-none backdrop-blur-sm gap-1">
                      {getIcon(lesson.type)} {getTypeLabel(lesson.type)}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">{lesson.title}</h3>
                    <p className="text-sm text-slate-500">{lesson.subject} • بواسطة {lesson.teacherName || "المعلم"}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
