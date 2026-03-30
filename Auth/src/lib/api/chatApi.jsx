import { apiSlice } from "./apiSlice";

export const chatApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: () => "/chat",
      providesTags: ["Chat"],
    }),
    getUserMessages: builder.query({
      query: ({ receiverId, page = 0, limit = 50 }) =>
        `/chat/${receiverId}?page=${page}&limit=${limit}`,

      providesTags: (result, error, { receiverId }) => [
        { type: "Chat", id: receiverId },
      ],
    }),
    sendMessages: builder.mutation({
      query: (data) => ({
        url: "/chat",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (result, error, { receiverId }) => [
        { type: "Chat", id: receiverId },
      ],
    }),
    deleteMessages: builder.mutation({
      query: (data) => ({
        url: "/chat",
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Chat"],
    }),
    updateMessages: builder.mutation({
      query: (data) => ({
        url: "/chat",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Chat"],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetUserMessagesQuery,
  useSendMessagesMutation,
  useDeleteMessagesMutation,
  useUpdateMessagesMutation,
} = chatApi;
