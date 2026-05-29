import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLessons } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Play, FileText, Video, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function TeacherLessons() {
  const [search, setSearch] = useState("");
  const { data: lessons, isLoading } = useGetLessons();

  const getIcon = (type: string) => {
    switch(type) {
      case 'video': return <Play className="h-4 w-4" />;
      case 'live': return <Video className="h-4 w-4" />;
      case 'document': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Lessons Library</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your educational content / إدارة المحتوى التعليمي</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search lessons..." 
                className="pl-9 bg-white dark:bg-slate-900" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Create Lesson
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
              <Card key={lesson.id} className="overflow-hidden group hover:border-primary/50 transition-colors">
                <div className="h-40 bg-slate-100 dark:bg-slate-800 relative">
                  {lesson.thumbnail ? (
                    <img src={lesson.thumbnail} alt={lesson.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      {getIcon(lesson.type)}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge className="bg-white/90 text-slate-900 hover:bg-white border-none shadow-sm backdrop-blur-sm">
                      {lesson.duration}m
                    </Badge>
                    <Badge variant={lesson.status === 'published' ? 'default' : 'secondary'} className="shadow-sm">
                      {lesson.status}
                    </Badge>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="secondary" className="capitalize bg-black/50 text-white border-none backdrop-blur-sm gap-1">
                      {getIcon(lesson.type)} {lesson.type}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-1 mb-4">
                    <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">{lesson.title}</h3>
                    <p className="text-sm text-slate-500">{lesson.subject}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Search className="h-4 w-4" /> {lesson.viewsCount} views
                    </span>
                    <span>{new Date(lesson.createdAt).toLocaleDateString()}</span>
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
