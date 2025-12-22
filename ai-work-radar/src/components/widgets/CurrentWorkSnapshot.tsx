import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, GitBranch, TicketCheck } from "lucide-react";
import { useGetRecentActivityQuery, useGetGitRecentQuery } from "@/store/api";
import { formatDistanceToNow } from "date-fns";

interface WorkItem {
  id: string;
  title: string;
  priority: "critical" | "high" | "medium" | "low";
  assignee: {
    name: string;
    avatar?: string;
    initials: string;
  };
  status: string;
  lastUpdate: string;
}

interface CurrentWorkSnapshotProps {
  isPersonal?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTimeAgo(timestamp: string): string {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  } catch {
    return "recently";
  }
}

function mapPriority(priority: string): "critical" | "high" | "medium" | "low" {
  const lower = priority.toLowerCase();
  if (lower.includes("critical") || lower.includes("highest")) return "critical";
  if (lower.includes("high")) return "high";
  if (lower.includes("medium")) return "medium";
  return "low";
}

export function CurrentWorkSnapshot({ isPersonal = false }: CurrentWorkSnapshotProps) {
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 7);
  
  const fromDateStr = fromDate.toISOString().split('T')[0];
  const toDateStr = toDate.toISOString().split('T')[0];

  const { data: jiraData, isLoading: jiraLoading } = useGetRecentActivityQuery({
    from_date: fromDateStr,
    to_date: toDateStr,
  });
  
  const { data: gitData, isLoading: gitLoading } = useGetGitRecentQuery();

  const jiraItems: WorkItem[] = jiraData?.data?.slice(0, 4).map((item) => ({
    id: item.issue_id,
    title: item.raw?.fields?.summary || "Issue",
    priority: mapPriority(item.priority),
    assignee: {
      name: item.assignee,
      initials: getInitials(item.assignee),
    },
    status: item.status,
    lastUpdate: formatTimeAgo(item.timestamp),
  })) || [];

  const prItems: WorkItem[] = gitData?.recent_pull_requests?.slice(0, 3).map((pr) => ({
    id: `#${pr.pr_number}`,
    title: pr.title,
    priority: pr.state === "open" ? "high" : "medium",
    assignee: {
      name: pr.author_login,
      initials: getInitials(pr.author_login),
    },
    status: pr.state === "open" ? "Open" : pr.merged ? "Merged" : "Closed",
    lastUpdate: formatTimeAgo(pr.timestamp),
  })) || [];

  const isLoading = jiraLoading || gitLoading;

  const priorityClasses = {
    critical: "priority-critical",
    high: "priority-high",
    medium: "priority-medium",
    low: "priority-low",
  };

  const WorkItemRow = ({ item }: { item: WorkItem }) => (
    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer">
      <Avatar className="h-8 w-8 border border-border">
        <AvatarImage src={item.assignee.avatar} />
        <AvatarFallback className="text-xs bg-primary/10 text-primary">{item.assignee.initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">{item.id}</span>
          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${priorityClasses[item.priority]}`}>
            {item.priority}
          </Badge>
        </div>
        <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
          {item.title}
        </p>
      </div>
      <div className="text-right shrink-0">
        <Badge variant="secondary" className="text-[10px] mb-1">{item.status}</Badge>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span className="whitespace-nowrap">{item.lastUpdate}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="widget animate-fade-in stagger-4">
      <h2 className="widget-title">
        <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-subtle" />
        {isPersonal ? "My Work Snapshot" : "Current Work Snapshot"}
      </h2>

      {isLoading ? (
        <div className="text-sm text-muted-foreground p-3">Loading work items...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TicketCheck className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Jira Items</span>
              <Badge variant="secondary" className="text-[10px]">{jiraItems.length}</Badge>
            </div>
            {jiraItems.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3">No Jira items</div>
            ) : (
              <div className="space-y-1">
                {jiraItems.map((item) => (
                  <WorkItemRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <GitBranch className="h-4 w-4 text-success" />
              <span className="text-sm font-medium text-foreground">GitHub PR/Commits</span>
              <Badge variant="secondary" className="text-[10px]">{prItems.length}</Badge>
            </div>
            {prItems.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3">No pull requests</div>
            ) : (
              <div className="space-y-1">
                {prItems.map((item) => (
                  <WorkItemRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
