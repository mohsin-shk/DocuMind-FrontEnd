import { useState } from "react";
import {
  MoreHorizontal,
  Trash2,
} from "lucide-react";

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

import { SidebarMenuAction } from "@/components/ui/sidebar";

import {
  useDeleteChatMutation,
} from "@/features/chat/hooks/useDeleteChatMutation";

interface ChatItemActionsProps {
  chatId: string;
}

export default function ChatItemActions({
  chatId,
}: ChatItemActionsProps) {
  const deleteChatMutation =
    useDeleteChatMutation();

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
            aria-label="Chat actions"
            className="text-muted-foreground"
          >
            <MoreHorizontal />
          </SidebarMenuAction>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
        >
          <DropdownMenuItem
            onSelect={() =>
              setIsDeleteOpen(true)
            }
            className="text-destructive"
          >
            <Trash2 className="mr-2 size-4" />
            Delete Chat
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete Chat?
          </AlertDialogTitle>

          <AlertDialogDescription>
            This will permanently remove
            the conversation and all
            messages inside it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={() =>
              deleteChatMutation.mutate(
                chatId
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