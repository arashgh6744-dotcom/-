export default function ShopLoading() {
  return (
    <div className="shell py-8">
      <div className="skeleton mb-3 h-4 w-40 rounded" />
      <div className="skeleton mb-6 h-8 w-56 rounded" />
      <div className="flex gap-6">
        <div className="skeleton hidden h-[520px] w-[248px] shrink-0 rounded-[20px] lg:block" />
        <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[20px] border border-brand-line bg-white">
              <div className="skeleton aspect-[4/5] w-full" />
              <div className="space-y-2 p-4">
                <div className="skeleton h-3 w-1/3 rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-4 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
