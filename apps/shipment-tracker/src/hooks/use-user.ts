import { useQuery } from '@tanstack/react-query';
import { getContext } from '@microsoft/power-apps/app';
import { isLocalDevelopment } from '@/dev/local-mode';

export const useUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async (): Promise<Awaited<ReturnType<typeof getContext>>['user']> => {
      if (import.meta.env.DEV && isLocalDevelopment()) {
        const { getLocalRole, localUsers } = await import('@/dev/local-users');
        return localUsers[getLocalRole()];
      }
      const context = await getContext();
      return context.user;
    },
  });
};
