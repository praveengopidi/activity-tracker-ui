import { useState } from "react";
import { Bell, Settings, LogOut, Users, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useGetGitRecentQuery } from "@/store/api";
import { useNavigate } from "react-router-dom";
import { Settings as SettingsDrawer } from "@/components/Settings";
import logo from "@/assets/logo.png";

interface HeaderProps {
  isMyDashboard: boolean;
  onToggleDashboard: (checked: boolean) => void;
}

function getInitials(email: string): string {
  const namePart = email.split("@")[0];
  const parts = namePart.split(".");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return namePart.slice(0, 2).toUpperCase();
}

function getNameFromEmail(email: string): string {
  const namePart = email.split("@")[0];
  const parts = namePart.split(".");
  if (parts.length >= 2) {
    return parts.map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }
  return namePart.charAt(0).toUpperCase() + namePart.slice(1);
}

export function Header({ isMyDashboard, onToggleDashboard }: HeaderProps) {
  const { data: gitData } = useGetGitRecentQuery();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const userEmail = gitData?.user_record?.email || "user@company.com";
  const userRole = gitData?.user_role || gitData?.user_record?.role || localStorage.getItem('userRole') || "USER";
  const userName = getNameFromEmail(userEmail);
  const userInitials = getInitials(userEmail);

  const handleLogout = () => {
    localStorage.removeItem('idToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const notifications: Array<{ id: number; title: string; description: string; time: string; unread: boolean }> = [];
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-50 w-full glass-header overflow-x-hidden">
      <div className="flex h-16 items-center justify-between px-3 sm:px-4 md:px-6 w-full">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 glass-card rounded-xl px-3 py-2">
            <img src={logo} alt="AI WorkTracker" className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="font-heading text-sm sm:text-base font-bold text-foreground truncate">AI WorkTracker</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider hidden sm:block">Team Analytics</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
          <div className="flex items-center gap-2 sm:gap-3 glass-card rounded-xl px-2 sm:px-3 py-1.5 sm:py-2">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <Users className={`h-4 w-4 sm:h-3.5 sm:w-3.5 transition-colors cursor-pointer ${
                !isMyDashboard ? 'text-primary' : 'text-muted-foreground'
              }`} onClick={() => !isMyDashboard || onToggleDashboard(false)} />
              <Label htmlFor="dashboard-toggle" className={`hidden sm:block text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                !isMyDashboard ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                Team Insights
              </Label>
            </div>
            <Switch
              id="dashboard-toggle"
              checked={isMyDashboard}
              onCheckedChange={onToggleDashboard}
              className="data-[state=checked]:bg-primary scale-90 sm:scale-100"
            />
            <div className="flex items-center gap-1 sm:gap-1.5">
              <Label htmlFor="dashboard-toggle" className={`hidden sm:block text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                isMyDashboard ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                My Dashboard
              </Label>
              <User className={`h-4 w-4 sm:h-3.5 sm:w-3.5 transition-colors cursor-pointer ${
                isMyDashboard ? 'text-primary' : 'text-muted-foreground'
              }`} onClick={() => isMyDashboard || onToggleDashboard(true)} />
            </div>
          </div>

          <div className="flex items-center gap-2 glass-card rounded-xl px-2 py-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground h-8 w-8">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-[9px] bg-destructive text-destructive-foreground border-2 border-white/50">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary/80">
                    Mark all read
                  </Button>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <DropdownMenuItem className="flex flex-col items-center gap-1 p-3 cursor-pointer">
                    <span className="text-sm text-muted-foreground">No notifications</span>
                  </DropdownMenuItem>
                ) : (
                  <>
                    {notifications.map((notification) => (
                      <DropdownMenuItem key={notification.id} className="flex flex-col items-start gap-1 p-3 cursor-pointer">
                        <div className="flex items-center gap-2 w-full">
                          {notification.unread && <span className="w-2 h-2 bg-primary rounded-full" />}
                          <span className="font-medium text-sm flex-1">{notification.title}</span>
                          <span className="text-xs text-muted-foreground">{notification.time}</span>
                        </div>
                        <span className="text-xs text-muted-foreground pl-4">{notification.description}</span>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="justify-center text-primary font-medium">
                      View all notifications
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="h-6 w-px bg-border/50" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative rounded-full p-0 h-8 w-8">
                  <Avatar className="h-8 w-8 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">{userInitials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{userName}</span>
                    <span className="text-xs text-muted-foreground font-normal">{userEmail}</span>
                    <Badge variant="secondary" className="text-[10px] mt-1 w-fit">
                      {userRole}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer" onClick={() => setSettingsOpen(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive cursor-pointer" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <SettingsDrawer open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
