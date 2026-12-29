import {
  AI_PERFORMANCE_DATA,
  CONVERSATIONS_ACTIVITY_DATA,
  DASHBOARD_STATS,
  QUICK_ACTIONS,
  RECENT_CONVERSATIONS,
} from "../data/dashboard.mock";
import { AIActivity } from "./AIActivity";
import { ConversationsChart } from "./ConversationsChart";
import { QuickActions } from "./QuickActions";
import { RecentConversations } from "./RecentConversations";
import { StatsGrid } from "./StatsGrid";
import { WelcomeSection } from "./WelcomeSection";

export function DashboardOverview() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 lg:gap-6">
      <WelcomeSection />

      <StatsGrid stats={DASHBOARD_STATS} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="order-2 min-w-0 lg:order-1 lg:col-span-4">
          <AIActivity data={AI_PERFORMANCE_DATA} />
        </div>
        <div className="order-1 min-w-0 lg:order-2 lg:col-span-8">
          <ConversationsChart data={CONVERSATIONS_ACTIVITY_DATA} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="order-2 min-w-0 lg:order-1 lg:col-span-4">
          <QuickActions actions={QUICK_ACTIONS} />
        </div>
        <div className="order-1 min-w-0 lg:order-2 lg:col-span-8">
          <RecentConversations conversations={RECENT_CONVERSATIONS} />
        </div>
      </div>
    </div>
  );
}
