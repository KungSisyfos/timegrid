import { useState } from "react";
import { useNavigate } from "react-router-dom";

const url = import.meta.env.VITE_API_URL;

export const LoginPage = () => {
  const [email, setEmail] = useState<string>("anna@timegrid.se");
  const [password, setPassword] = useState<string>("password123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const request = new Request(`${url}/api/auth/login`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    try {
      const resLogin = await fetch(request);

      if (!resLogin.ok) {
        throw new Error("Invalid email or password");
      }

      if (resLogin.ok) {
        const data: { token: string } = await resLogin.json();
        localStorage.setItem("token", data.token);
        navigate("/admin");
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-midnight text-cream px-4">
      <div>
        <h1 className="text-3xl font-bold mb-2">Log in</h1>
      </div>
      <div>
        {error && (
          <div>
            <p>{error}</p>
          </div>
        )}
        <div>
          <p>As a showcase there is already a user ready to be logged in</p>
        </div>
      </div>
      <form
        onSubmit={handleLogin}
        className="flex flex-col w-full max-w-md bg-midnight-card p-6 rounded-xl border border-slate-700 gap-4"
      >
        <div>
          <div className="p-1 flex flex-col">
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              className="border rounded-md pl-2 bg-midnight-card "
              required
            />
          </div>
          <div className="p-1 flex flex-col">
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              className="border rounded-md pl-2 bg-midnight-card"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="self-end border rounded-md py-2 px-4 mt-2 hover:border-volcanic hover:text-volcanic hover:cursor-pointer"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
};
