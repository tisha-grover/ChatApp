import { apiSlice } from "./apiSlice";

export const groupMessageApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getGroupMessages: builder.query({
      query: (groupId) => `/groups/messages/${groupId}`,
      providesTags: ["GroupMessage"],
    }),

    sendGroupMessage: builder.mutation({
      query: (data) => ({
        url: "/groups/messages",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["GroupMessage"],
    }),
  }),
});

export const { useGetGroupMessagesQuery, useSendGroupMessageMutation } =
  groupMessageApi;
