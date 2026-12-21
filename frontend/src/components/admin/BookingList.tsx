import { useEffect, useState } from "react";
import type { Booking } from "../../types/admin";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../../lib/api";

const url = import.meta.env.VITE_API_URL;

export const BookingList = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  async function handleCancelBooking(bookingId: string) {
    setLoading(true);
    setError(null);

    try {
      const response = await authFetch(
        `/api/admin/bookings/${bookingId}/cancel`,
        {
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
      <h2 className="text-xl font-semibold mb-4">Bookings</h2>
      {loading && <p>Loading Bookings...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && bookings.length === 0 && <p>No bookings yet.</p>}

      <div>
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="flex items-center justify-between p-4 bg-midnight rounded-lg border border-slate-700 mb-3"
          >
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
                className="border border-red-500/60 text-red-400 rounded-md px-3 py-1.5 text-sm hover:bg-red-500/10 cursor-pointer"
              >
                Cancel Booking
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
};
