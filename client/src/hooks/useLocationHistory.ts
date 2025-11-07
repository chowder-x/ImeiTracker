import { useQuery } from "@tanstack/react-query";

export function useLocationHistory(deviceId?: string) {
  const { data: locations = [], isLoading } = useQuery({
    queryKey: ["/api/locations", deviceId],
    enabled: !!deviceId,
  });

  return {
    locations,
    isLoading,
  };
}
