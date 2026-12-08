/* =====================================================================
   ROOT LAYOUT — Bira Sofa Repairing (Birsanagar, Jamshedpur, Jharkhand)
   ===================================================================== */

export const metadata = {
  title: "Bira Sofa Repairing | AI Review Generator",
  description:
    "Share your experience with Bira Sofa Repairing at Zone No-08, Centre Rd, Birsanagar, Jamshedpur — sofa repairing, foam & upholstery restoration, wooden frame repair, custom sectional sofas, upholstered beds and old furniture exchange since 2006.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f7f3ed",
        }}
      >
        {children}
      </body>
    </html>
  );
}
