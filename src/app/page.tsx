import type { Metadata } from 'next';
import LoginPageContent from './LoginPageContent';

export const metadata: Metadata = {
  title: 'Inventory AI - Sign In',
};

// Root page serves as login for admins, with a link to the storefront
export default function HomePage() {
  return <LoginPageContent />;
}
