import { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import { useParams } from "react-router-dom";

const url = import.meta.env.VITE_API_URL;

export const BookingPage = () => {
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const { slug = "anna-andersson" } = useParams<{ slug: string }>();

  async function handleBooking(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const request = new Request(`${url}/api/bookings`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        slug,
        guestName,
        guestEmail,
        startTime: selectedSlot,
      }),
    });

    try {
      const resBooking = await fetch(request);
      if (resBooking.status === 409) {
        throw new Error(
          "This time slot has already been booked, please try again with another",
        );
      }
      if (!resBooking.ok) {
        throw new Error(`Response status: ${resBooking.status}`);
      }

      if (resBooking.ok) {
        setBookingSuccess(true);
        setAvailableSlots((prev) =>
          prev.filter((slot) => slot !== selectedSlot),
        );
      }
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
        setBookingSuccess(false);
      }
    }
  }
  useEffect(() => {
    let ignore = false;

    async function getData() {
      setLoading(true);
      setError(null);
      setSelectedSlot(null);
      setBookingSuccess(false);

      const availableSlotsURL: string = `${url}/api/slots/${slug}?date=${selectedDate}`;

      try {
        const response = await fetch(availableSlotsURL);

        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        const result: string[] = await response.json();

        if (!ignore) {
          setAvailableSlots(result);
        }
        console.log(result);
      } catch (error) {
        if (!ignore && error instanceof Error) {
          setError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    getData();

    return () => {
      ignore = true;
    };
  }, [selectedDate, slug]);
  return (
    <div className="min-h-screen items-center bg-midnight text-cream ">
      <div className="max-w-3xl lg:flex-row mx-auto">
        <form onSubmit={handleBooking} className="px-5 pb-5">
          <div className="flex flex-col md:flex-row gap-6 items-center lg:items-start">
            <div id="date-selector" className="rdp-root pt-3  w-fit shrink-0">
              <DayPicker
                className="pt-3"
                mode="single"
                selected={new Date(`${selectedDate}T00:00:00`)}
                id="date-selector"
                onSelect={(day) => {
                  if (day) {
                    setSelectedDate(day.toLocaleDateString("sv-CA"));
                  }
                }}
                disabled={{ before: new Date() }}
              />
            </div>

            <div className="flex flex-col flex-1 my-auto">
              {error && <p className="text-danger">{error}</p>}
              {!loading && availableSlots.length === 0 && (
                <p>No available time slots</p>
              )}
              {loading && <p>Loading available time slots... </p>}
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => {
                  const time = new Date(slot).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  {
                    if (!loading) {
                      return (
                        <button
                          className="p-4 border border-slate-600 rounded hover:border-volcanic"
                          type="button"
                          key={slot}
                          onClick={() => {
                            setSelectedSlot(slot);
                          }}
                        >
                          {time}
                        </button>
                      );
                    }
                  }
                })}
              </div>
              {selectedSlot && !bookingSuccess && (
                <div>
                  <div className="flex flex-row-reverse my-5 gap-2">
                    <input
                      className="text-right p-2 bg-midnight-card border rounded-xl"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your Name"
                    />
                    <input
                      className="text-right p-2 bg-midnight-card border rounded-xl"
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="Your Email"
                    />
                  </div>
                </div>
              )}
              <button
                type="submit"
                className="bg-midnight-card p-2 border rounded hover:border-volcanic"
              >
                Confirm booking
              </button>
              {bookingSuccess && (
                <div className="border border-green-500 rounded-lg p-4 max-w-md mx-auto ">
                  <p className="text-green-500">Booking Successful</p>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
