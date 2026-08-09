import { getProfile } from "@/lib/user.queries";
import { useQuery } from "@tanstack/react-query";

export const useProfile = () => {
  const query = useQuery({
    queryKey: ["user"],
    queryFn: getProfile,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: false,
  });

  const isAuthenticated = Boolean(query.data);
  const isUnauthenticated = !query.isPending && !query.data;

  return {
    ...query,
    isAuthenticated,
    isUnauthenticated,
  };
};