import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { userService } from "@/features/users/services/user-service";
import type { ManagedUser, UserInputPayload } from "@/types";

export const useUsersQuery = () =>
  useQuery({
    queryKey: queryKeys.users.all,
    queryFn: () => userService.getUsers(),
  });

export const useCreateUserMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UserInputPayload) => userService.createUser(payload),
    onSuccess: (created) => {
      qc.setQueryData<ManagedUser[]>(
        queryKeys.users.all,
        (prev: ManagedUser[] | undefined) => [created, ...(prev ?? [])],
      );
      void qc.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

export const useUpdateUserMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ManagedUser>;
    }) => userService.updateUser(id, payload),
    onSuccess: (updated) => {
      qc.setQueryData<ManagedUser[]>(
        queryKeys.users.all,
        (prev: ManagedUser[] | undefined) =>
          (prev ?? []).map((u: ManagedUser) =>
            u.id === updated.id ? updated : u,
          ),
      );
      void qc.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

export const useDeleteUserMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userService.deleteUser(id),
    onSuccess: (_void, id) => {
      qc.setQueryData<ManagedUser[]>(
        queryKeys.users.all,
        (prev: ManagedUser[] | undefined) =>
          (prev ?? []).filter((u: ManagedUser) => u.id !== id),
      );
      void qc.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};

export const useToggleUserStatusMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userService.toggleUserStatus(id),
    onSuccess: (updated) => {
      qc.setQueryData<ManagedUser[]>(
        queryKeys.users.all,
        (prev: ManagedUser[] | undefined) =>
          (prev ?? []).map((u: ManagedUser) =>
            u.id === updated.id ? updated : u,
          ),
      );
      void qc.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
};
