import { Link, useLocation } from "react-router-dom";

export const NavBar = () => {
  useLocation();

  const token = localStorage.getItem("token");

  return (
    <nav className="bg-midnight text-cream px-6 py-4 border-b border-slate-700 flex items-center justify-between">
      <h1 className="text-xl font-bold">
        <Link to="/">TimeGrid</Link>
      </h1>

      {token ? <Link to="/admin">Admin</Link> : <Link to="/login">Log In</Link>}
    </nav>
  );
};
