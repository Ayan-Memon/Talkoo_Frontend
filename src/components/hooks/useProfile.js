import { getProfile } from "@/lib/user.queries";
import { useQuery } from "@tanstack/react-query";

export const useProfile = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: getProfile,

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    
  });
};
