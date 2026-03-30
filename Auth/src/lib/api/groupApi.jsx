import { apiSlice } from "./apiSlice";

export const groupApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createGroup: builder.mutation({
      query: (data) => ({
        url: "/groups",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Group"],
    }),

    getGroups: builder.query({
      query: () => "/groups",
      providesTags: ["Group"],
    }),

    joinGroup: builder.mutation({
      query: (data) => ({
        url: "/groups/join",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Group"],
    }),

    getGroupBySlug: builder.query({
      query: (slug) => `/groups/slug/${slug}`,
    }),
  }),
});

export const {
  useCreateGroupMutation,
  useGetGroupsQuery,
  useJoinGroupMutation,
  useGetGroupBySlugQuery,
} = groupApi;
