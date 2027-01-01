import React from 'react';

export function DishGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-white border border-stone-200 p-2.5 flex flex-col gap-2"
        >
          <div className="aspect-[4/3] rounded-xl bg-stone-200" />
          <div className="h-3.5 w-3/4 rounded bg-stone-200" />
          <div className="h-3 w-1/2 rounded bg-stone-100" />
          <div className="flex justify-between items-center pt-1">
            <div className="h-4 w-10 rounded bg-stone-200" />
            <div className="h-7 w-16 rounded-full bg-stone-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
