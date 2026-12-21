import { useNavigate } from "react-router-dom";
import { AvailabilityForm } from "../components/admin/AvailabilityForm";
import { BookingList } from "../components/admin/BookingList";

export const AdminPage = () => {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-midnight text-cream p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between border-b border-slate-700 pb-4 mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <button
            type="button"
            onClick={handleLogout}
            className="border border-slate-600 rounded-md px-4 py-2 hover:border-volcanic hover:text-volcanic cursor-pointer"
          >
            Log out
          </button>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-midnight-card p-6 rounded-xl border border-slate-700">
            <BookingList />
          </div>
          <div className="bg-midnight-card p-6 rounded-xl border border-slate-700">
            <AvailabilityForm />
          </div>
        </section>
      </div>
    </div>
  );
};
