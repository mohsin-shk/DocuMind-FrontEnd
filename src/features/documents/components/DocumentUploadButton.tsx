import { useRef } from "react";
import { Upload } from "lucide-react";

import SidebarActionButton from "@/components/layout/SidebarActionButton";
import { Button } from "@/components/ui/button";
import type {
  ButtonProps,
} from "@/components/ui/button";
import {
  useUploadDocumentMutation,
} from "@/features/documents/hooks/useUploadDocumentMutation";

import type {
  UploadDocumentResponse,
} from "@/types/document.types";

interface DocumentUploadButtonProps {
  onUploadSuccess?: (
    response: UploadDocumentResponse
  ) => void;
  buttonText?: string;
  variant?: ButtonProps["variant"];
  /** Shrink to an icon when the sidebar collapses. Sidebar use only. */
  collapsible?: boolean;
}

export default function DocumentUploadButton({
  onUploadSuccess,
  buttonText = "Upload Document",
  variant = "default",
  collapsible = false,
}: DocumentUploadButtonProps) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const uploadMutation =
    useUploadDocumentMutation();

  const handleFileSelect =
    async (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      uploadMutation.mutate(
        file,
        {
          onSuccess: (
            response
          ) => {
            onUploadSuccess?.(
              response
            );
          },
        }
      );
    };

  const label = uploadMutation.isPending
    ? "Uploading..."
    : buttonText;

  const buttonProps = {
    type: "button" as const,
    variant,
    onClick: () => inputRef.current?.click(),
    disabled: uploadMutation.isPending,
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="
          .pdf,
          .docx,
          .txt
        "
        hidden
        onChange={
          handleFileSelect
        }
      />

      {collapsible ? (
        <SidebarActionButton
          icon={Upload}
          label={label}
          {...buttonProps}
        />
      ) : (
        <Button {...buttonProps}>
          <Upload className="mr-2 size-4" />

          {label}
        </Button>
      )}
    </>
  );
}