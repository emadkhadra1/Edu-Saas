import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetCenters } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MoreHorizontal, Building, Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminCenters() {
  const [search, setSearch] = useState("");
  const { data: centers, isLoading } = useGetCenters({ search });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Centers Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage educational centers / إدارة المراكز التعليمية</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search centers..." 
                className="pl-9 bg-white dark:bg-slate-900" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button className="gap-2">
              <Building2 className="h-4 w-4" /> Add Center
            </Button>
          </div>
        </div>

        <div className="rounded-md border bg-white dark:bg-slate-900">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Center</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Branches</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">Loading...</TableCell>
                </TableRow>
              ) : centers?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">No centers found.</TableCell>
                </TableRow>
              ) : (
                centers?.map((center) => (
                  <TableRow key={center.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 rounded-md">
                          <AvatarImage src={center.logo} />
                          <AvatarFallback className="rounded-md"><Building className="h-4 w-4" /></AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">{center.name}</span>
                          <span className="text-xs text-slate-500">{center.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{center.city}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {center.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>{center.branchesCount}</TableCell>
                    <TableCell className="font-medium">${center.monthlyRevenue?.toLocaleString() ?? 0}</TableCell>
                    <TableCell>
                      <Badge variant={center.status === 'active' ? 'default' : 'secondary'} className={center.status === 'active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                        {center.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
