import Image from "next/image";

import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

type ProjectCoverProps = {
  project: Project;
  index: number;
  title: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export function ProjectCover({
  project,
  index,
  title,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: ProjectCoverProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-line bg-surface-2",
        className,
      )}
    >
      {project.thumbnailUrl ? (
        <Image
          src={project.thumbnailUrl}
          alt={title}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
        />
      ) : (
        <ProjectArtwork
          art={project.art}
          index={index}
          year={project.year}
        />
      )}
    </div>
  );
}
