import { baseApi } from "../../utils/apiBaseQuery";

export const chairApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllChairs: builder.query({
      query: ({
        searchTerm = "",
        status = "",
        page = 1,
        limit = 10,
        latitude,
        longitude,
        distance,
      } = {}) => {
        const params = new URLSearchParams();
        if (page) params.append("page", String(page));
        if (limit) params.append("limit", String(limit));
        if (searchTerm && searchTerm.trim()) {
          params.append("searchTerm", searchTerm.trim());
        }
        if (status && status.toLowerCase() !== "all") {
          params.append("status", status.toLowerCase());
        }
        if (latitude !== undefined && latitude !== "") {
          params.append("latitude", String(latitude));
        }
        if (longitude !== undefined && longitude !== "") {
          params.append("longitude", String(longitude));
        }
        if (distance !== undefined && distance !== "") {
          params.append("distance", String(distance));
        }

        const queryString = params.toString();
        return {
          url: queryString ? `/chairs?${queryString}` : "/chairs",
          method: "GET",
        };
      },
      providesTags: ["chair"],
    }),

    getMyChairs: builder.query({
      query: ({ searchTerm = "", status = "", page = 1, limit = 10 } = {}) => {
        const params = new URLSearchParams();
        if (page) params.append("page", String(page));
        if (limit) params.append("limit", String(limit));
        if (searchTerm && searchTerm.trim()) {
          params.append("searchTerm", searchTerm.trim());
        }
        if (status && status.toLowerCase() !== "all") {
          params.append("status", status.toLowerCase());
        }
        const queryString = params.toString();
        return {
          url: queryString ? `/chairs/my-chairs?${queryString}` : "/chairs/my-chairs",
          method: "GET",
        };
      },
      providesTags: ["chair"],
    }),

    getSingleChair: builder.query({
      query: (id) => ({
        url: `/chairs/single/${id}`,
        method: "GET",
      }),
      providesTags: ["chair"],
    }),

    getChairAvailability: builder.query({
      query: (id) => ({
        url: `/chairs/${id}/availability`,
        method: "GET",
      }),
      providesTags: ["chair"],
    }),

    createChair: builder.mutation({
      query: (data) => ({
        url: "/chairs/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["chair"],
    }),

    updateChair: builder.mutation({
      query: ({ id, data }) => ({
        url: `/chairs/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["chair"],
    }),

    deleteChair: builder.mutation({
      query: (id) => ({
        url: `/chairs/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["chair"],
    }),
  }),
});

export const {
  useGetAllChairsQuery,
  useGetMyChairsQuery,
  useGetSingleChairQuery,
  useGetChairAvailabilityQuery,
  useCreateChairMutation,
  useUpdateChairMutation,
  useDeleteChairMutation,
} = chairApi;
