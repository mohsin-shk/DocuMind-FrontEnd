import { FileText, TriangleAlert } from "lucide-react";
import { Link, useParams }
  from "react-router-dom";
import DocumentItemActions from "./DocumentItemActions";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import type {
  Document,
} from "@/types/document.types";

interface DocumentListItemProps {
  document: Document;
}

export default function DocumentListItem({
  document,
}: DocumentListItemProps) {
  const { documentId } =
    useParams();

  const isActive =
    documentId === document._id;

  const hasFailed =
    document.processingStatus === "failed";

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={{
          children: document.title,
          className: "wrap-anywhere",
        }}
      >
        <Link
          to={`/documents/${document._id}`}
        >
          {hasFailed ? (
            <TriangleAlert className="text-destructive" />
          ) : (
            <FileText />
          )}

          <span className="truncate">
            {document.title}
          </span>

          {hasFailed && (
            <span className="ml-auto shrink-0 text-xs text-destructive">
              Failed
            </span>
          )}
        </Link>
      </SidebarMenuButton>

      <DocumentItemActions
        documentId={document._id}
      />
    </SidebarMenuItem>
  );
}