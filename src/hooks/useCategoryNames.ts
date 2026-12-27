import { useGetAllCategoriesQuery } from "@/features/category/categoryApi";
import { useMemo } from "react";

/** The API may send a category reference as an id or as a populated object. */
export type CategoryRef = string | { _id: string; name?: string } | null | undefined;

/** Returns a function that turns category references into display names. */
export function useCategoryNames(entityType: string, skip = false) {
  const { data } = useGetAllCategoriesQuery(
    { entityType, status: "all", limit: 200 },
    { skip }
  );

  return useMemo(() => {
    const names = new Map<string, string>(
      (data?.data || []).map((cat: { _id: string; name: string }) => [cat._id, cat.name])
    );
    return (list?: CategoryRef[] | null, legacy?: CategoryRef): string[] => {
      const refs = list?.length ? list : [legacy];
      return refs
        .map((ref) => {
          if (!ref) return undefined;
          return typeof ref === "string" ? names.get(ref) : ref.name || names.get(ref._id);
        })
        .filter((name): name is string => Boolean(name));
    };
  }, [data]);
}
