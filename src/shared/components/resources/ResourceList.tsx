
"use client";

import { Resource } from "@/shared/data/resources";
import ResourceCard from "./ResourceCard";

interface ResourceListProps {
  resources: Resource[];
}

export default function ResourceList({ resources }: ResourceListProps) {
  return (
    <div className="
      grid
      grid-cols-1
      sm:grid-cols-2
      xl:grid-cols-3
      gap-5
      items-stretch
      min-w-0
      animate-in fade-in duration-200
    ">
      {resources.map((resource) => (
        <div key={resource.id} className="min-w-0">
          <ResourceCard resource={resource} />
        </div>
      ))}
    </div>
  );
}
