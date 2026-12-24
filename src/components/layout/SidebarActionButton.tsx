import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSidebar } from "@/hooks/use-sidebar";

interface SidebarActionButtonProps
  extends Omit<ComponentProps<typeof Button>, "children" | "asChild"> {
  icon: LucideIcon;
  label: string;
}

/**
 * Full-width sidebar button that becomes an icon-only square, with a
 * tooltip, when the sidebar is collapsed.
 */
export default function SidebarActionButton({
  icon: Icon,
  label,
  ...props
}: SidebarActionButtonProps) {
  const { state, isMobile } = useSidebar();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          className="w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0"
          {...props}
        >
          <Icon />
          <span className="group-data-[collapsible=icon]:sr-only">
            {label}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        hidden={state !== "collapsed" || isMobile}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
