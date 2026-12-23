import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
      <div className="text-center">
        <h1 className="mb-4 font-display text-6xl font-bold text-brand-red">404</h1>
        <p className="mb-4 text-xl text-text-muted">Oops! Page not found</p>
        <Link to="/" className="font-semibold text-brand-blue underline hover:text-brand-navy">
          Return to Home
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
