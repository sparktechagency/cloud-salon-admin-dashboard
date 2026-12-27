import { baseApi } from "../../utils/apiBaseQuery";

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVerifications: builder.query({
      query: ({ status = "", page = 1, limit = 10 } = {}) => ({
        url: "/verifications",
        method: "GET",
        params: {
          page,
          limit,
          ...(status && status !== "all" ? { status } : {}),
        },
      }),
      providesTags: ["verification"],
    }),

    // Declared as a mutation so the private file is never kept in the query cache.
    // Resolves to an object URL; the caller must revoke it when done.
    openVerificationFile: builder.mutation({
      query: ({ id, docId, mimeType }) => ({
        url: `/verifications/${id}/documents/${docId}/file`,
        method: "GET",
        cache: "no-store",
        responseHandler: async (response) => {
          if (!response.ok) {
            const text = await response.text();
            try {
              return JSON.parse(text);
            } catch {
              return { message: "" };
            }
          }
          const bytes = await response.arrayBuffer();
          return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
        },
      }),
    }),

    reviewVerification: builder.mutation({
      query: ({ id, action, reason }) => ({
        url: `/verifications/${id}/review`,
        method: "PATCH",
        body: { action, ...(reason ? { reason } : {}) },
      }),
      invalidatesTags: ["verification"],
    }),
  }),
});

export const {
  useGetVerificationsQuery,
  useOpenVerificationFileMutation,
  useReviewVerificationMutation,
} = verificationApi;
