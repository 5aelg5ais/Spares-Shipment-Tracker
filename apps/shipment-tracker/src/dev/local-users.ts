export const localUsers = {
  admin: { objectId: '00000000-0000-4000-8000-000000000061', fullName: 'Local Admin', userPrincipalName: 'admin@example.test' },
  editor: { objectId: '00000000-0000-4000-8000-000000000062', fullName: 'Local Editor', userPrincipalName: 'editor@example.test' },
  viewer: { objectId: '00000000-0000-4000-8000-000000000063', fullName: 'Local Viewer', userPrincipalName: 'viewer@example.test' },
};

export function getLocalRole(): keyof typeof localUsers {
  const selected = new URLSearchParams(window.location.search).get('role');
  return selected === 'editor' || selected === 'viewer' ? selected : 'admin';
}

export function getLocalDirectory() {
  return [
    ...Object.values(localUsers),
    { objectId: '00000000-0000-4000-8000-000000000064', fullName: 'Local Dispatcher', userPrincipalName: 'dispatcher@example.test' },
  ].map(({ objectId, fullName, userPrincipalName }) => ({
    Id: objectId,
    DisplayName: fullName,
    UserPrincipalName: userPrincipalName,
  }));
}
