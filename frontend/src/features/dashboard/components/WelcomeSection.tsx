import { DATE_RANGE_OPTIONS } from "../data/dashboard.mock";
import { DateRangeFilter } from "./DateRangeFilter";

interface WelcomeSectionProps {
  userName?: string;
}

export function WelcomeSection({ userName = "محمد" }: WelcomeSectionProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
          مرحباً بك، {userName}
        </h1>
        <p className="text-sm text-muted-foreground">
          نظرة سريعة على أداء خدمة العملاء في متجرك.
        </p>
      </div>

      <DateRangeFilter options={DATE_RANGE_OPTIONS} defaultValue="7d" />
    </header>
  );
}
