import './globals.css';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html><body><main style={{maxWidth:900,margin:'0 auto',padding:16}}>{children}</main></body></html>;
}
