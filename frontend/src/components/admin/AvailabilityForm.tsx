import { useEffect, useState } from "react";
import { authFetch } from "../../lib/api";

interface AvailabilitySlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

const DAYS_OF_WEEK = [
  { dayOfWeek: 1, label: "Monday" },
  { dayOfWeek: 2, label: "Tuesday" },
  { dayOfWeek: 3, label: "Wednesday" },
  { dayOfWeek: 4, label: "Thursday" },
  { dayOfWeek: 5, label: "Friday" },
  { dayOfWeek: 6, label: "Saturday" },
  { dayOfWeek: 0, label: "Sunday" },
];

const url = import.meta.env.VITE_API_URL;

export const AvailabilityForm = () => {
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  function handleToggleDay(dayOfWeek: number) {
    const exists = availability.some((item) => item.dayOfWeek === dayOfWeek);

    if (exists) {
      setAvailability((prev) =>
        prev.filter((item) => item.dayOfWeek !== dayOfWeek),
      );
    } else {
      setAvailability((prev) => [
        ...prev,
        { dayOfWeek, startTime: "09:00", endTime: "17:00" },
      ]);
    }
  }

  function handleTimeChange(
    dayOfWeek: number,
    field: "startTime" | "endTime",
    value: string,
  ) {
    setAvailability((prev) =>
      prev.map((item) =>
        item.dayOfWeek === dayOfWeek ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${url}/api/admin/availability`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        method: "PUT",
        body: JSON.stringify({ availability }),
      });

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const data: AvailabilitySlot[] = await response.json();

      setAvailability(data);
      setSaveSuccess(true);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    async function getAvailability() {
      setLoading(true);
      setError(null);
      try {
        const response = await authFetch(`/api/admin/availability`);

        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        const data: AvailabilitySlot[] = await response.json();

        setAvailability(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    getAvailability();
  }, []);

  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Weekly Hours</h2>
      {loading && <p>Loading schedule...</p>}
      {error && <p className="text-danger">{error}</p>}
      {saveSuccess && <p className="text-success">Schedule saved!</p>}
      <form onSubmit={handleSave}>
        {DAYS_OF_WEEK.map(({ dayOfWeek, label }) => {
          const activeSlot = availability.find(
            (item) => item.dayOfWeek === dayOfWeek,
          );

          return (
            <div
              key={dayOfWeek}
              className="flex items-center justify-between p-4 bg-midnight rounded-lg border border-slate-700 mb-3"
            >
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(activeSlot)}
                  onChange={() => handleToggleDay(dayOfWeek)}
                />{" "}
                {label}
              </label>

              {activeSlot && (
                <div>
                  <input
                    type="time"
                    value={activeSlot.startTime}
                    onChange={(e) =>
                      handleTimeChange(dayOfWeek, "startTime", e.target.value)
                    }
                    className="bg-midnight-card border border-slate-600 rounded px-2 py-1 text-cream"
                  />
                  <span> </span>
                  <input
                    type="time"
                    value={activeSlot.endTime}
                    onChange={(e) =>
                      handleTimeChange(dayOfWeek, "endTime", e.target.value)
                    }
                    className="bg-midnight-card border border-slate-600 rounded px-2 py-1 text-cream"
                  />
                </div>
              )}
            </div>
          );
        })}

        <button
          type="submit"
          className="w-full mt-4 border border-slate-600 rounded-md py-2 hover:border-volcanic hover:text-volcanic cursor-pointer"
        >
          {saving ? "Saving... " : "Save Changes"}
        </button>
      </form>
    </>
  );
};
