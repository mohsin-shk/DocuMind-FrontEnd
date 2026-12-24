import { useState } from "react";
import {
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { SidebarMenuAction } from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  useDeleteDocumentMutation,
} from "@/features/documents/hooks/useDeleteDocumentMutation";

interface DocumentItemActionsProps {
  documentId: string;
}

export default function DocumentItemActions({
  documentId,
}: DocumentItemActionsProps) {
  const deleteDocumentMutation =
    useDeleteDocumentMutation();

  const navigate = useNavigate();

  const [isDeleteOpen, setIsDeleteOpen] =
    useState(false);

  return (
    <AlertDialog
      open={isDeleteOpen}
      onOpenChange={setIsDeleteOpen}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuAction
            showOnHover
            aria-label="Document actions"
            className="text-muted-foreground"
          >
            <MoreHorizontal />
          </SidebarMenuAction>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
        > <DropdownMenuItem
          onClick={() =>
            navigate(
              `/documents/${documentId}`
            )
          }
        >
            <FileText className="mr-2 size-4" />

            Open Document
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              setIsDeleteOpen(true)
            }
            className="text-destructive"
          >
            <Trash2 className="mr-2 size-4" />

            Delete Document
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete Document?
          </AlertDialogTitle>

          <AlertDialogDescription>
            This will permanently remove
            the document, vectors and
            associated metadata.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={() =>
              deleteDocumentMutation.mutate(
                documentId
              )
            }
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}