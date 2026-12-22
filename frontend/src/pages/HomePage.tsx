import { Link } from "react-router-dom";

export const HomePage = () => {
  const hosts = [
    {
      name: "Anna Andersson",
      role: "Product Designer",
      slug: "anna-andersson",
      duration: "30 min",
    },
  ];

  return (
    <div className="min-h-screen bg-midnight text-cream">
      <section
        id="hero"
        className="max-w-2xl mx-auto text-center pt-16 pb-12 px-4"
      >
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          Effortless scheduling without the back-and-forth
        </h1>

        <p className="text-lg text-slate-300 mt-4 ">
          TimeGrid simplifies scheduling. Log in with the pre-filled demo
          account to manage availability in the admin panel, or select a host
          below to book a time slot.
        </p>
      </section>
      <section id="host-grid" className="px-4 pb-16">
        <h2 className="text-center uppercase pt-16 pb-8">
          Book a meeting with one of our users
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {hosts.map((host) => (
            <Link
              key={host.slug}
              to={`/${host.slug}`}
              className="block bg-midnight-card border border-slate-700 rounded-xl p-6 hover:border-volcanic transition-colors"
            >
              <h2 className="text-xl font-semibold mb-1">{host.name}</h2>
              <h3 className="text-sm text-volcanic font-medium mb-4">
                {host.role}
              </h3>
              <p className="text-sm text-slate-400">
                Meeting duration: {host.duration}
              </p>
              <p className="mt-4 text-sm font-medium text-cream">
                Click here to book a meeting
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
