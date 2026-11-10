import { baseApi } from "../../utils/apiBaseQuery";

export const supportApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllSupport: builder.query({
            query: ({ page = 1, limit = 10, searchTerm = "", status = "", type = "" } = {}) => {
                const params = new URLSearchParams();
                if (page) params.append("page", String(page));
                if (limit) params.append("limit", String(limit));
                if (searchTerm && searchTerm.trim()) params.append("searchTerm", searchTerm.trim());
                if (status && status !== "all") params.append("status", status.toLowerCase());
                if (type && type !== "all") params.append("type", type);

                const queryString = params.toString();
                return {
                    url: queryString ? `/supports?${queryString}` : "/supports",
                    method: "GET",
                };
            },
            providesTags: ["support"],
        }),
        getSingleSupport: builder.query({
            query: (id) => {
                const ticketId = typeof id === "object" ? id?.id : id;
                return {
                    url: `/supports/single/${ticketId}`,
                    method: "GET",
                };
            },
            providesTags: ["support"],
        }),

        updateStatus: builder.mutation({
            query: ({ id, status }) => {
                return {
                    url: `/supports/${id}`,
                    method: "PATCH",
                    body: { status },
                };
            },
            invalidatesTags: ["support"],
        }),
    }),
});

export const {
    useGetAllSupportQuery,
    useGetSingleSupportQuery,
    useUpdateStatusMutation,
} = supportApi;
