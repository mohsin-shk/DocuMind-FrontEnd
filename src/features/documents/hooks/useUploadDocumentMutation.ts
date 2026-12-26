import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { uploadDocument } from "@/api/document.api";

import { queryClient } from "@/lib/query-client";
import { queryKeys } from "@/lib/query-keys";

import { getErrorMessage } from "@/lib/error-message";

export const useUploadDocumentMutation =
  () => {
    return useMutation({
      mutationFn: uploadDocument,

      onSuccess: (response) => {
        toast.success(
          response.message
        );
      },

      onError: (error) => {
        toast.error(
          getErrorMessage(error)
        );
      },

      // Runs after success AND failure: a document that failed
      // processing is still saved and still uses an upload slot
      onSettled: () => {
        queryClient.invalidateQueries({
          queryKey:
            queryKeys.documents.all,
        });
      },
    });
  };