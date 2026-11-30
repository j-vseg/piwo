import { getAccount } from "@/services/firebase/accounts";
import { getCurrentUser } from "@/services/firebase/auth";
import { QueryClient, useQuery } from "@tanstack/react-query";

export function useAccount(client?: QueryClient) {
  const user = getCurrentUser();
  const query = useQuery(
    {
      queryKey: ["account", user?.uid],
      queryFn: () => getAccount(user!.uid),
      enabled: !!user,
    },
    client,
  );
  console.log("useAccount", query.data);
  return query;
}
