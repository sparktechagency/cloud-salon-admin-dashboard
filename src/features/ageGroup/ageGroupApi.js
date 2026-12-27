import { baseApi } from "../../utils/apiBaseQuery";

export const ageGroupApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgeGroups: builder.query({
      query: () => ({
        url: "/age-groups",
        method: "GET",
        params: { includeInactive: true },
      }),
      providesTags: ["ageGroup"],
    }),

    createAgeGroup: builder.mutation({
      query: (data) => ({
        url: "/age-groups",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ageGroup"],
    }),

    updateAgeGroup: builder.mutation({
      query: ({ id, data }) => ({
        url: `/age-groups/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["ageGroup"],
    }),

    deleteAgeGroup: builder.mutation({
      query: (id) => ({
        url: `/age-groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ageGroup"],
    }),
  }),
});

export const {
  useGetAgeGroupsQuery,
  useCreateAgeGroupMutation,
  useUpdateAgeGroupMutation,
  useDeleteAgeGroupMutation,
} = ageGroupApi;
