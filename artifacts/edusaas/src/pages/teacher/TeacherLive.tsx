import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLiveSessions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Calendar, Users, Plus, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TeacherLive() {
  const { data: sessions, isLoading } = useGetLiveSessions({ teacherId: "t1" });

  return (
    <DashboardLayout role="teacher">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Live Sessions</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Schedule and manage live classes / جدولة وإدارة الفصول المباشرة</p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Schedule Session
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [1, 2, 3].map(i => <Card key={i} className="h-48 animate-pulse bg-slate-100 dark:bg-slate-800" />)
          ) : sessions?.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500">
              No live sessions scheduled.
            </div>
          ) : (
            sessions?.map((session) => (
              <Card key={session.id} className="relative overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={session.status === 'live' ? 'destructive' : session.status === 'ended' ? 'secondary' : 'default'} className={session.status === 'live' ? 'animate-pulse' : ''}>
                      {session.status === 'live' ? '● LIVE NOW' : session.status}
                    </Badge>
                    <Badge variant="outline" className="capitalize">{session.platform}</Badge>
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{session.title}</CardTitle>
                  <p className="text-sm text-slate-500">{session.subject}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(session.scheduledAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{session.attendeesCount} {session.maxAttendees ? `/ ${session.maxAttendees}` : ''} attending</span>
                    </div>
                  </div>
                  
                  {session.status !== 'ended' ? (
                    <Button className="w-full gap-2" variant={session.status === 'live' ? 'default' : 'secondary'}>
                      {session.status === 'live' ? (
                        <><Video className="h-4 w-4" /> Join Session</>
                      ) : (
                        <><ExternalLink className="h-4 w-4" /> Copy Link</>
                      )}
                    </Button>
                  ) : (
                    <Button className="w-full gap-2" variant="outline">
                      <Video className="h-4 w-4" /> View Recording
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
