import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Users } from "lucide-react";
import {
  useGetParentChildren,
  getGetParentChildrenQueryKey,
} from "@workspace/api-client-react";
import { useParentSession, updateSelectedChild } from "@/lib/parentSession";

interface ChildSwitcherProps {
  onChildChange?: (childId: string) => void;
}

export function ChildSwitcher({ onChildChange }: ChildSwitcherProps) {
  const session = useParentSession();
  const parentId = session?.id ?? "";
  const selectedChildId = session?.selectedChildId ?? "";

  const { data: children = [], isLoading } = useGetParentChildren(parentId, {
    query: {
      enabled: !!parentId,
      queryKey: getGetParentChildrenQueryKey(parentId),
    },
  });

  if (isLoading) {
    return (
      <div className="h-16 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
    );
  }

  if (children.length === 0) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400">
        <Users className="h-5 w-5 shrink-0" />
        <p className="text-sm">لا يوجد أبناء مرتبطون بهذا الحساب</p>
      </div>
    );
  }

  const selectedChild = children.find((c) => c.id === selectedChildId) ?? children[0];

  if (children.length === 1) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
        <Avatar className="h-10 w-10">
          <AvatarImage src={selectedChild.avatar} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
            {selectedChild.name.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-sm">{selectedChild.name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{selectedChild.grade}</p>
        </div>
        <Badge variant="secondary" className="mr-auto text-xs">
          {selectedChild.status === "active" ? "نشط" : "غير نشط"}
        </Badge>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-between h-auto p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={selectedChild.avatar} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                {selectedChild.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="text-right">
              <p className="font-semibold text-sm">{selectedChild.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedChild.grade}</p>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <p className="text-xs font-semibold text-slate-500 px-2 pt-2 pb-1">اختر الابن</p>
        {children.map((child) => (
          <DropdownMenuItem
            key={child.id}
            className="flex items-center gap-3 p-2 cursor-pointer"
            onClick={() => {
              updateSelectedChild(child.id);
              onChildChange?.(child.id);
            }}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={child.avatar} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {child.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-right">
              <p className="font-medium text-sm">{child.name}</p>
              <p className="text-xs text-slate-500">{child.grade}</p>
            </div>
            {child.id === selectedChildId && (
              <Badge variant="default" className="text-xs shrink-0">محدد</Badge>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
