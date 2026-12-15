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
    <div className=" items-center bg-midnight text-cream w-full p-10">
      <div className="flex">
        {error && <p>{error}</p>}
        <p>As a showcase there is already a user ready to be logged in</p>
      </div>
      <form onSubmit={handleLogin} className="flex-col m-20">
        <div>
          <label htmlFor="email" className="m-2">
            Email:{" "}
          </label>
          <input
            className="p-2 bg-midnight-card border rounded-xl"
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            required
          />

          <label htmlFor="password" className="m-2">
            Password:
          </label>
          <input
            className=" p-2 bg-midnight-card border rounded-xl"
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-midnight-card p-2 border rounded hover:border-volcanic"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
};
