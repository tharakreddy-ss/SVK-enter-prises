"use client";

import { motion } from "framer-motion";
import { Eye, Pencil, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/helpers";

type Props = {
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function MaterialRowActions({ onView, onEdit, onDelete }: Props) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center gap-1">
        <ActionBtn tip="View" onClick={onView} className="hover:text-primary hover:bg-primary/10">
          <Eye className="h-4 w-4" />
        </ActionBtn>
        <ActionBtn tip="Edit" onClick={onEdit} className="hover:text-amber-700 hover:bg-amber-50">
          <Pencil className="h-4 w-4" />
        </ActionBtn>
        <ActionBtn tip="Delete" onClick={onDelete} className="hover:text-danger hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </ActionBtn>
      </div>
    </TooltipProvider>
  );
}

function ActionBtn({
  tip,
  onClick,
  className,
  children,
}: {
  tip: string;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.button
          type="button"
          whileHover={{ scale: 1.12, y: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors",
            className,
          )}
          aria-label={tip}
        >
          {children}
        </motion.button>
      </TooltipTrigger>
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}
