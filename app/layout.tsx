import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'Jira Clone - Tester Studio',
    description: 'A dedicated workspace for software testers.',
};

import { JiraProvider } from './context/JiraContext';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es">
            <body className={inter.className}>
                <JiraProvider>
                    <div className="app-container" style={{ display: 'flex', height: '100vh', width: '100vw' }}>
                        {children}
                    </div>
                </JiraProvider>
            </body>
        </html>
    );
}
