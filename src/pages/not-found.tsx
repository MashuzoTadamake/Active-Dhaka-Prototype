import { EmptyState } from "@/components/page-parts";
export function NotFoundPage() {
  return (
    <div className="site-container page-content">
      <EmptyState
        title="A small detour."
        description="We couldn’t find that page. There are plenty of other things to discover in Dhaka."
      />
    </div>
  );
}
