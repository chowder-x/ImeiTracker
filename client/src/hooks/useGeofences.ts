import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export function useGeofences() {
  const { toast } = useToast();

  const { data: geofences = [], isLoading } = useQuery({
    queryKey: ["/api/geofences"],
  });

  const createGeofence = useMutation({
    mutationFn: async (data: {
      deviceId: string;
      name: string;
      centerLat: number;
      centerLng: number;
      radius: number;
      alertOnEnter: boolean;
      alertOnExit: boolean;
    }) => {
      return await apiRequest("POST", "/api/geofences", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geofences"] });
      toast({
        title: "Geofence created",
        description: "Your geofence has been successfully created",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to create geofence",
        variant: "destructive",
      });
    },
  });

  const deleteGeofence = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/geofences/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geofences"] });
      toast({
        title: "Geofence deleted",
        description: "The geofence has been removed",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete geofence",
        variant: "destructive",
      });
    },
  });

  return {
    geofences,
    isLoading,
    createGeofence,
    deleteGeofence,
  };
}
