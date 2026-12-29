import { Skeleton } from "@/components/ui/loading";

function Line({ width = "w-32", height = "h-4" }) {
  return <Skeleton className={`${width} ${height} max-w-full`} />;
}

function Panel({ children, className = "" }) {
  return (
    <section className={`min-w-0 rounded-card bg-surface p-5 lg:p-6 ${className}`}>
      {children}
    </section>
  );
}

function Header() {
  return (
    <header className="flex flex-col gap-2 lg:h-[52px]">
      <Line width="w-48" height="h-6" />
      <Line width="w-40" height="h-3" />
    </header>
  );
}

function Rows({ count = 5, columns = 6 }) {
  return (
    <div className="mt-5 divide-y divide-border-subtle">
      {Array.from({ length: count }, (_, row) => (
        <div key={row} className="flex items-center gap-4 py-4">
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton
              key={column}
              className={`h-4 min-w-0 flex-1 ${column > 2 ? "hidden sm:block" : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Listing({ kind }) {
  const product = kind === "products" || kind === "campaigns";
  const columns = kind === "users" ? 7 : kind === "campaigns" ? 5 : 8;
  return (
    <>
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: kind === "campaigns" ? 4 : 6 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-28 shrink-0 rounded-lg" />
        ))}
      </div>
      <Panel className="flex flex-col gap-4 sm:flex-row">
        <Skeleton className="h-11 flex-1 rounded-lg" />
        <Skeleton className="h-11 w-full rounded-lg sm:w-52" />
        <Skeleton className="h-11 w-full rounded-lg sm:w-52" />
      </Panel>
      <Panel className="hidden lg:block">
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="mt-4 divide-y divide-border-subtle">
          {Array.from({ length: 7 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 py-3">
              {product && <Skeleton className="size-12 shrink-0 rounded-lg" />}
              <Line width="w-24" />
              <div className="flex flex-1 items-center gap-4">
                {Array.from({ length: columns - 2 }, (_, column) => (
                  <Skeleton key={column} className="h-4 min-w-0 flex-1" />
                ))}
              </div>
              <Skeleton className="h-6 w-20 shrink-0 rounded-lg" />
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-between">
          <Line width="w-32" />
          <Line width="w-44" />
        </div>
      </Panel>
      <div className="flex flex-col gap-3 lg:hidden">
        {Array.from({ length: 5 }, (_, index) => (
          <Panel key={index}>
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Line width="w-32" />
                <Line width="w-24" height="h-3" />
              </div>
              <Skeleton className="h-6 w-16 rounded-lg" />
            </div>
            <Skeleton className="mt-4 h-10 w-full rounded-lg" />
          </Panel>
        ))}
      </div>
    </>
  );
}

function Finance() {
  return (
    <Panel className="flex flex-col gap-4">
      <Line width="w-32" height="h-5" />
      <Line width="w-48" />
      <Rows count={6} columns={4} />
    </Panel>
  );
}

function Dashboard() {
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Panel key={index} className="flex h-36 flex-col justify-between">
            <Line width="w-24" />
            <Line width="w-32" height="h-7" />
            <Line width="w-16" height="h-3" />
          </Panel>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_450px]">
        <Panel className="h-80">
          <Line width="w-48" height="h-5" />
          <div className="mt-12 flex h-48 items-end justify-around gap-3">
            {["h-36", "h-24", "h-44", "h-20", "h-32", "h-40"].map((height, index) => (
              <Skeleton key={index} className={`${height} w-8 rounded-md`} />
            ))}
          </div>
        </Panel>
        <Panel className="h-80">
          <Line width="w-40" height="h-5" />
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="mt-4 h-12 w-full rounded-lg" />
          ))}
        </Panel>
      </div>
      <Panel>
        <Line width="w-40" height="h-5" />
        <Rows count={5} />
      </Panel>
    </>
  );
}

function Detail({ order = false }) {
  return order ? (
    <>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        {Array.from({ length: 2 }, (_, index) => (
          <Panel key={index} className="h-64">
            <Line width="w-36" height="h-5" />
            {Array.from({ length: 4 }, (_, row) => (
              <Skeleton key={row} className="mt-5 h-4 w-3/4" />
            ))}
          </Panel>
        ))}
      </div>
      <Panel className="min-h-96">
        <Line width="w-36" height="h-5" />
        <Skeleton className="mt-5 h-10 w-full rounded-lg" />
        <Rows count={4} columns={7} />
      </Panel>
    </>
  ) : (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6">
        <Panel className="h-96">
          <Line width="w-40" height="h-5" />
          <Rows count={6} columns={2} />
        </Panel>
        <Panel className="h-64">
          <Line width="w-36" height="h-5" />
          <Rows count={3} columns={3} />
        </Panel>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <Panel className="h-96">
          <Skeleton className="h-64 w-full rounded-lg" />
          <div className="mt-4 flex flex-wrap gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-16 rounded-lg" />
            ))}
          </div>
        </Panel>
        <Panel className="h-64">
          <Line width="w-36" height="h-5" />
          <Rows count={3} columns={3} />
        </Panel>
      </div>
    </div>
  );
}

function Form() {
  return (
    <>
      <div className="flex gap-3">
        <Skeleton className="h-9 w-44 rounded-pill" />
        <Skeleton className="h-9 w-44 rounded-pill" />
      </div>
      <Panel>
        <Line width="w-48" height="h-5" />
        <Skeleton className="my-5 h-11 w-full rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full rounded-lg" />
          ))}
        </div>
      </Panel>
    </>
  );
}

function ProductCreate() {
  return (
    <Panel className="flex flex-col gap-6">
      <Line width="w-48" height="h-5" />
      <Skeleton className="h-11 w-full rounded-lg" />
      <Line width="w-32" />
      <div className="divide-y divide-border-subtle">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 py-3">
            <Skeleton className="size-12 shrink-0 rounded-lg sm:size-16" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Line width="w-32" />
              <Line width="w-24" height="h-3" />
            </div>
            <Skeleton className="h-10 w-20 shrink-0 rounded-lg sm:w-24" />
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Branches() {
  return (
    <>
      <Panel className="flex flex-col gap-4">
        <Line width="w-48" height="h-5" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </Panel>
      <Panel className="flex flex-col gap-4">
        <Line width="w-36" height="h-5" />
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <Rows count={4} columns={3} />
      </Panel>
    </>
  );
}

function Profile() {
  return (
    <>
      <Panel className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 shrink-0 rounded-circle" />
        <div className="flex min-w-0 flex-col gap-3">
          <Line width="w-40" height="h-5" />
          <Line width="w-64" />
        </div>
      </Panel>
      {Array.from({ length: 3 }, (_, index) => (
        <Panel key={index}>
          <Line width="w-40" height="h-5" />
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, field) => (
              <div key={field} className="flex flex-col gap-3">
                <Line width="w-28" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </>
  );
}

function Messages() {
  return (
    <div className="flex h-[calc(100dvh-136px)] min-h-0 bg-surface lg:h-dvh">
      <div className="flex w-full flex-col gap-5 border-l border-border-subtle p-5 lg:w-[345px]">
        <Line width="w-40" height="h-6" />
        <Skeleton className="h-11 w-full rounded-lg" />
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex gap-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-circle" />
            <div className="flex flex-col gap-2">
              <Line width="w-32" />
              <Line width="w-48" height="h-3" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden flex-1 flex-col justify-between p-6 lg:flex">
        <Line width="w-48" height="h-6" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-14 w-2/3 rounded-lg" />
          <Skeleton className="h-14 w-1/2 self-end rounded-lg" />
          <Skeleton className="h-14 w-2/3 rounded-lg" />
        </div>
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function sellerSkeletonVariant(pathname) {
  const [, , section, detail] = (pathname || "").split("/");
  if (section === "products") return detail === "new" ? "product-create" : detail ? "product-detail" : "products";
  if (section === "orders") return detail ? "order-detail" : "orders";
  if (section === "discounts") return detail ? "campaign-editor" : "campaigns";
  if (["messages", "profile", "branches", "users", "finance"].includes(section)) return section;
  return "dashboard";
}

function SidebarSkeleton() {
  return (
    <>
      <div className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border-subtle bg-surface px-6 lg:hidden">
        <Skeleton className="h-9 w-[133px] rounded-md" />
        <Skeleton className="size-10 rounded-lg" />
      </div>

      <aside
        aria-hidden="true"
        className="hidden w-[300px] shrink-0 flex-col border-l border-border-subtle bg-surface p-8 lg:flex lg:min-h-screen"
      >
        <Skeleton className="h-10 w-[133px] rounded-md" />

        <div className="my-10 flex items-center gap-2">
          <Skeleton className="size-12 shrink-0 rounded-md" />
          <Line width="w-32" height="h-4" />
        </div>

        <div className="flex flex-col gap-2">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="flex h-[50px] items-center gap-3 px-4">
              <Skeleton className="size-5 shrink-0 rounded-sm" />
              <Line width={index % 2 === 0 ? "w-28" : "w-24"} height="h-4" />
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

export default function SellerPageSkeleton({ variant = "dashboard", withSidebar = false }) {
  const content =
    variant === "messages" ? (
      <div
        role="status"
        aria-busy="true"
        aria-label="در حال بارگذاری پیام‌ها"
        className="flex-1 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
      >
        <Messages />
      </div>
    ) : (
      <div
        role="status"
        aria-label="در حال بارگذاری صفحه"
        aria-busy="true"
        className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-6 px-4 pb-28 pt-5 sm:p-6 lg:p-10 lg:pb-10 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
      >
        <Header />
        {variant === "dashboard" && <Dashboard />}
        {["products", "orders", "users", "campaigns"].includes(variant) && (
          <Listing kind={variant} />
        )}
        {variant === "finance" && <Finance />}
        {variant === "order-detail" && <Detail order />}
        {variant === "product-detail" && <Detail />}
        {variant === "product-create" && <ProductCreate />}
        {variant === "campaign-editor" && <Form />}
        {variant === "profile" && <Profile />}
        {variant === "branches" && <Branches />}
      </div>
    );

  if (!withSidebar) return content;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface-muted bg-pattern-diagonal lg:flex-row">
      <SidebarSkeleton />
      <div className="flex min-w-0 flex-1 flex-col">{content}</div>
    </div>
  );
}
