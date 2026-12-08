'use client';

import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import { MantineProvider, createTheme } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { AuthProvider } from '@/context/AuthContext';

const burgundy = ['#fdeef1', '#f6d3da', '#ecaab7', '#e17b8f', '#d6546e', '#cc3a58', '#c42b4c', '#ab1f3d', '#991a37', '#821230'];

const theme = createTheme({
  primaryColor: 'burgundy',
  colors: { burgundy },
  primaryShade: { light: 6, dark: 5 },
  defaultRadius: 'md',
});

export default function AdminRootLayout({ children }) {
  return (
    <MantineProvider theme={theme} forceColorScheme="dark">
      <Notifications position="top-right" />
      <AuthProvider>{children}</AuthProvider>
    </MantineProvider>
  );
}
