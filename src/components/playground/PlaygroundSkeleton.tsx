export function PlaygroundSkeleton() {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5 animate-pulse" role="status" aria-label="Loading playground">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-8 w-56" />
            <div className="skeleton h-20 rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-5">
                <div className="space-y-5">
                    <div className="skeleton h-36 rounded-xl" />
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-80 rounded-xl" />)}
                    </div>
                </div>
                <div className="skeleton h-96 rounded-xl" />
            </div>
        </div>
    );
}
