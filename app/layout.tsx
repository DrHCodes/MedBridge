import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MedBridge — Medical Research to Commercial Opportunity',
  description: 'Autoresearch agent that maps clinical evidence to device and pharma white space. Built by Hristina Milojevic.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
