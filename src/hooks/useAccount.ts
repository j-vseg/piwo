import { getAccount } from "@/services/firebase/accounts";
import { getCurrentUser } from "@/services/firebase/auth";
import { QueryClient, useQuery } from "@tanstack/react-query";

export function useAccount(client?: QueryClient, uid?: string | null) {
  const userId = uid !== undefined ? uid : getCurrentUser()?.uid ?? null;
  const query = useQuery(
    {
      queryKey: ["account", userId],
      queryFn: () => getAccount(userId!),
      enabled: !!userId,
    },
    client,
  );
  return query;
}
