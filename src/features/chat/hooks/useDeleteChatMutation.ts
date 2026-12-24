import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { deleteChat } from "@/api/chat.api";
import {
  useLocation,
} from "react-router-dom";
import { queryClient } from "@/lib/query-client";
import { queryKeys } from "@/lib/query-keys";
import { getErrorMessage } from "@/lib/error-message";
import type { GetAllChatsResponse } from "@/types/chat.types";

export const useDeleteChatMutation =
  () => {
    const location =
      useLocation();
    const navigate = useNavigate();

    return useMutation({
      mutationFn: deleteChat,

      onSuccess: (
        response,
        deletedChatId
      ) => {
        queryClient.setQueryData<GetAllChatsResponse>(
          queryKeys.chats.all,
          (oldData) => {
            if (!oldData) {
              return oldData;
            }

            return {
              ...oldData,
              data: oldData.data.filter(
                (chat) =>
                  chat._id !== deletedChatId
              ),
            };
          }
        );

        queryClient.removeQueries({
          queryKey:
            queryKeys.chats.detail(
              deletedChatId
            ),
        });

        toast.success(
          response.message
        );

        if (
          location.pathname ===
          `/chat/${deletedChatId}`
        ) {
          navigate("/", {
            replace: true,
          });
        }
      },

      onError: (error) => {
        toast.error(
          getErrorMessage(error)
        );
      },
    });
  };