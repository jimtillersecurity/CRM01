import { ReactNode, useEffect } from 'react';
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal,
  useMsalAuthentication,
} from '@azure/msal-react';
import { InteractionType } from '@azure/msal-browser';
import { Box, Button, Typography, CircularProgress, Stack } from '@mui/material';
import { loginRequest } from './authConfig';
import { useAuthStore } from '../stores/authStore';

interface AuthProviderProps {
  children: ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
  const { error } = useMsalAuthentication(InteractionType.Silent, loginRequest);
  const { instance, accounts, inProgress } = useMsal();
  const setUser = useAuthStore((s) => s.setUser);
  const setIsAuthenticated = useAuthStore((s) => s.setIsAuthenticated);

  useEffect(() => {
    if (accounts.length > 0) {
      const account = accounts[0];
      setUser({
        id: account.localAccountId,
        email: account.username,
        displayName: account.name || account.username,
        firstName: account.name?.split(' ')[0] || '',
        lastName: account.name?.split(' ').slice(1).join(' ') || '',
        role: (account.idTokenClaims?.['roles'] as string[])?.[0] as never || 'SalesRep' as never,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      setIsAuthenticated(true);
    }
  }, [accounts, setUser, setIsAuthenticated]);

  const handleLogin = () => {
    instance.loginRedirect(loginRequest);
  };

  if (inProgress !== 'none') {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress size={48} />
          <Typography variant="body1" color="text.secondary">
            Authenticating...
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <>
      <AuthenticatedTemplate>{children}</AuthenticatedTemplate>
      <UnauthenticatedTemplate>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            gap: 3,
          }}
        >
          <Typography variant="h4" fontWeight={700}>
            CRM Application
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please sign in to continue
          </Typography>
          {error && (
            <Typography variant="body2" color="error">
              Authentication error: {error.message}
            </Typography>
          )}
          <Button variant="contained" size="large" onClick={handleLogin}>
            Sign in with Azure AD
          </Button>
        </Box>
      </UnauthenticatedTemplate>
    </>
  );
}

export default AuthProvider;
