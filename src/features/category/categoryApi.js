import { baseApi } from "../../utils/apiBaseQuery";

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCategory: builder.mutation({
      query: (data) => {
        return {
          url: "/categories/create",
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: ["category"],
    }),

    getAllCategories: builder.query({
      query: (params = {}) => {
        return {
          url: "/categories",
          method: "GET",
          params: {
            page: params.page || 1,
            limit: params.limit || 10,
            ...(params.status ? { status: params.status } : {}),
            ...(params.entityType ? { entityType: params.entityType } : {}),
            ...(params.parentCategory ? { parentCategory: params.parentCategory } : {}),
            ...(params.searchTerm ? { searchTerm: params.searchTerm } : {}),
          },
        };
      },
      providesTags: ["category"],
    }),

    reviewCategory: builder.mutation({
      query: ({ id, action, rejectionReason, clarificationNote }) => {
        return {
          url: `/categories/${id}/review`,
          method: "PATCH",
          body: {
            action,
            ...(rejectionReason ? { rejectionReason } : {}),
            ...(clarificationNote ? { clarificationNote } : {}),
          },
        };
      },
      invalidatesTags: ["category"],
    }),

    updateCategory: builder.mutation({
      query: ({ id, data }) => {
        return {
          url: `/categories/${id}`,
          method: "PATCH",
          body: data,
        };
      },
      invalidatesTags: ["category"],
    }),

    deleteCategory: builder.mutation({
      query: ({ id }) => {
        return {
          url: `/categories/${id}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["category"],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetAllCategoriesQuery,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useReviewCategoryMutation,
} = categoryApi;
