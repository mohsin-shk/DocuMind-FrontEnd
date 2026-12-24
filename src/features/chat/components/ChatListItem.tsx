import { MessageSquare } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ChatItemActions from "./ChatItemActions";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import type {
  ChatListItem as ChatListItemType,
} from "@/types/chat.types";

interface ChatListItemProps {
  chat: ChatListItemType;
}

export default function ChatListItem({
  chat,
}: ChatListItemProps) {
  const { chatId } = useParams();

  const isActive =
    chatId === chat._id;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={{
          children: chat.title,
          className: "wrap-anywhere",
        }}
      >
        <Link
          to={`/chat/${chat._id}`}
        >
          <MessageSquare />

          <span>{chat.title}</span>
        </Link>
      </SidebarMenuButton>

      <ChatItemActions
        chatId={chat._id}
      />
    </SidebarMenuItem>
  );
}