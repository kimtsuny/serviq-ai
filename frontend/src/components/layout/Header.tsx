import { NotificationsButton } from "./NotificationsButton";
import { SearchBar } from "./SearchBar";
import { UserProfileMenu } from "./UserProfileMenu";

export function Header() {
  return (
    <header
      dir="ltr"
      className="sticky top-14 z-20 flex h-16 w-full shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:h-[72px] sm:gap-4 sm:px-6 md:top-0 lg:px-8"
    >
      <div className="flex min-w-0 flex-1 items-center">
        <SearchBar />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <NotificationsButton />
        <UserProfileMenu />
      </div>
    </header>
  );
}
