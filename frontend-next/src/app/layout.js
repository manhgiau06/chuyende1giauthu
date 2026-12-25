import "./globals.css";

export const metadata = {
  title: "Tri Thức Số — Thư Viện & Nhà Sách Manga",
  description: "Hệ thống thư viện trực tuyến và cửa hàng sách Manga Tri Thức Số.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className="antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('library_theme');document.documentElement.setAttribute('data-theme',s==='light'?'light':'dark');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
