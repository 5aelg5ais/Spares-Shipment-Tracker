import { useQuery } from '@tanstack/react-query';
import { initialize } from '@microsoft/power-apps/app';

import type { User } from '@/generated/models/Office365UsersModel';
import { Office365UsersService } from '@/generated/services/Office365UsersService';
import { isLocalDevelopment } from '@/dev/local-mode';

const wait = (milliseconds: number) => new Promise<void>((resolve: () => void) => window.setTimeout(resolve, milliseconds));

export function useDirectoryUsers(searchTerm: string) {
  const normalizedSearch = searchTerm.trim();

  return useQuery<User[]>({
    queryKey: ['office-365-users', normalizedSearch],
    queryFn: async () => {
      if (normalizedSearch.length === 0) {
        return [];
      }

      if (import.meta.env.DEV && isLocalDevelopment()) {
        const { getLocalDirectory } = await import('@/dev/local-users');
        const search = normalizedSearch.toLowerCase();
        return getLocalDirectory().filter(({ DisplayName, UserPrincipalName }) =>
          DisplayName.toLowerCase().includes(search) || UserPrincipalName.toLowerCase().includes(search),
        );
      }

      await wait(500);
      await initialize();

      const profileResult = await Office365UsersService.MyProfile_V2('id,displayName,userPrincipalName');
      if (!profileResult.success) {
        throw profileResult.error;
      }

      const result = await Office365UsersService.SearchUserV2(normalizedSearch, 20, true);
      if (!result.success) {
        throw result.error;
      }

      return result.data?.value ?? [];
    },
    enabled: normalizedSearch.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
