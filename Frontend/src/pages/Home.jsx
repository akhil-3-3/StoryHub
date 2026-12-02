import Bg from "../assets/bg2.jpg";

function Home() {
  const token = localStorage.getItem("token");

  return (
    <div className="min-h-screen bg-[#111827]">
      <section className="relative mx-auto flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        {/* Background Image */}
        <img
          src={Bg}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
          alt=""
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-[#111827]/3" />

        {/* Soft glow */}
        <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />

        {/* Content */}
        <div className="relative z-10">
          <p className="mb-4 animate-fade-in-up text-sm font-medium uppercase tracking-[0.25em] text-blue-300/80">
            Welcome to Storyhub
          </p>

          <h1 className="animate-hero-title max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Where stories meet the people who bring them to life.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl animate-fade-in-up text-base leading-7 text-white/60 sm:text-lg [animation-delay:300ms]">
            Storyhub connects writers, directors and producers to discover
            stories and creative opportunities.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 animate-fade-in-up sm:flex-row [animation-delay:600ms]">
            {!token && (
              <a
                href="/register"
                className="rounded-xl bg-white px-7 py-3 font-semibold text-[#111827] transition-all duration-300 hover:-translate-y-1 hover:bg-white/90 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
              >
                Get Started
              </a>
            )}

            <a
              href="/writer-posts"
              className="rounded-xl border border-white/15 bg-white/[0.08] px-7 py-3 font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.13] hover:shadow-[0_0_30px_rgba(96,165,250,0.15)]"
            >
              Explore Stories
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
