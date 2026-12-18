import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AvailabilityForm } from "../components/admin/AvailabilityForm";

interface Booking {
  id: string;
  guestName: string;
  guestEmail: string;
  startTime: string;
  endTime: string;
  status: "CONFIRMED" | "CANCELLED";
}

const url = import.meta.env.VITE_API_URL;

export const AdminPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  async function handleCancelBooking(bookingId: string) {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${url}/api/admin/bookings/${bookingId}/cancel`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          method: "PATCH",
        },
      );

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "CANCELLED" }
            : booking,
        ),
      );
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function getBookings() {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      try {
        const resBooking = await fetch(`${url}/api/admin/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (resBooking.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        }

        if (!resBooking.ok) {
          throw new Error(`Response status: ${resBooking.status}`);
        }

        const data: Booking[] = await resBooking.json();
        setBookings(data);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        }
      } finally {
        setLoading(false);
      }
    }
    getBookings();
  }, [navigate]);

  return (
    <>
      <h1>Admin page</h1>

      <button type="button" onClick={handleLogout}>
        Log out
      </button>
      <p>Number of fetched bookings: {bookings.length}</p>
      <section>
        <h2>Bookings</h2>
        {loading && <p>Loading Bookings...</p>}
        {error && <p className="text-danger">{error}</p>}
        {!loading && bookings.length === 0 && <p>No bookings yet.</p>}

        <div>
          {bookings.map((booking) => (
            <div key={booking.id}>
              <div>
                <p>
                  {booking.guestName} ({booking.guestEmail})
                </p>
                <p>
                  {new Date(booking.startTime).toLocaleString("sv-SE", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </p>
                <p>Status: {booking.status}</p>
              </div>

              {booking.status === "CONFIRMED" && (
                <button
                  type="button"
                  onClick={() => handleCancelBooking(booking.id)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
      <section>
        <AvailabilityForm />
      </section>
    </>
  );
};
