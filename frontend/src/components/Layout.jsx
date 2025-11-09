import Sidebar from "./Sidebar";

// Ensures main content is always centered to its area
const Layout = ({ children }) => (
  <div className="flex min-h-screen bg-[#0A0F1F]">
    <Sidebar />
    <main className="flex-1 flex flex-col items-center justify-start px-0 py-10">
      <div className="w-full max-w-6xl flex flex-col items-center">
        {children}
      </div>
    </main>
  </div>
);

export default Layout;
