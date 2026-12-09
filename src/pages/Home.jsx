
import {
  ArrowRight,
  CalendarCheck,
  Clock3,
  HeartPulse,
  MessageSquareText,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const Home = () => {
  return (
    <main className="min-h-screen bg-[#f5faf7] text-[#17231c]">

      {/* HERO */}
      <section className="px-6 pt-12 pb-16 md:px-12 lg:px-20 lg:pt-20">
        <div className="w-full">
          <p className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#4d9b70]">
            <HeartPulse size={18} />
            Welcome to CareFlow
          </p>

          <h1 className="max-w-6xl text-5xl font-bold leading-[1.08] tracking-tight md:text-7xl lg:text-8xl">
            Healthcare that flows
            <span className="text-[#4d9b70]"> with you.</span>
          </h1>

          <div className="mt-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <p className="max-w-2xl text-lg leading-8 text-gray-600 md:text-xl">
              A simpler way to manage healthcare. Bring appointments,
              communication and everyday care together in one convenient
              place.
            </p>

            <Link
              to="/register"
              className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[#4d9b70] px-8 py-4 font-semibold text-white transition hover:bg-[#397d59]"
            >
              Get started
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>

        {/* IMAGE ONE - NO FACES */}
        <div className="mt-14 overflow-hidden rounded-[1.5rem]">
          <img
            src="https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?auto=format&fit=crop&w=2000&q=85"
            alt="Medical equipment in a healthcare environment"
            className="h-[300px] w-full object-cover md:h-[480px] lg:h-[560px]"
          />
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-6 py-20 md:px-12 lg:px-20 lg:py-28">
        <div className="w-full">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#4d9b70]">
            A better healthcare experience
          </p>

          <h2 className="max-w-6xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Less waiting. Less complexity.
            <span className="text-[#4d9b70]"> More connected care.</span>
          </h2>

          <p className="mt-8 max-w-5xl text-lg leading-9 text-gray-600">
            Healthcare should be easier to navigate. CareFlow helps patients
            manage appointments, follow queue updates and receive important
            notifications. It also gives healthcare providers a more organised
            way to coordinate everyday services.
          </p>
        </div>
      </section>

      {/* WHAT CAREFLOW BRINGS TOGETHER */}
      <section className="border-y border-[#dcebe1] bg-[#e8f5ee] px-6 py-16 md:px-12 lg:px-20">
        <div className="w-full">
          <p className="mb-10 text-sm font-semibold uppercase tracking-[0.2em] text-[#4d9b70]">
            Everything in one flow
          </p>

          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <CalendarCheck size={30} className="mb-5 text-[#4d9b70]" />
              <h3 className="text-2xl font-semibold">Appointments</h3>
              <p className="mt-3 leading-7 text-gray-600">
                Book and manage healthcare visits in one convenient place.
              </p>
            </div>

            <div>
              <Clock3 size={30} className="mb-5 text-[#4d9b70]" />
              <h3 className="text-2xl font-semibold">Queue updates</h3>
              <p className="mt-3 leading-7 text-gray-600">
                Keep track of your queue information and stay informed.
              </p>
            </div>

            <div>
              <MessageSquareText
                size={30}
                className="mb-5 text-[#4d9b70]"
              />
              <h3 className="text-2xl font-semibold">Notifications</h3>
              <p className="mt-3 leading-7 text-gray-600">
                Receive important updates about your healthcare journey.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-20 md:px-12 lg:px-20 lg:py-28">
        <div className="w-full">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#4d9b70]">
            How it works
          </p>

          <h2 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Simple steps.
            <span className="text-[#4d9b70]"> Better flow.</span>
          </h2>

          <div className="mt-14">
            <div className="grid gap-3 border-t border-[#cbded1] py-8 md:grid-cols-[120px_1fr_1.2fr] md:items-center">
              <span className="font-semibold text-[#4d9b70]">01</span>
              <h3 className="text-2xl font-semibold">Book your visit</h3>
              <p className="leading-7 text-gray-600">
                Choose a healthcare service, doctor and available appointment.
              </p>
            </div>

            <div className="grid gap-3 border-t border-[#cbded1] py-8 md:grid-cols-[120px_1fr_1.2fr] md:items-center">
              <span className="font-semibold text-[#4d9b70]">02</span>
              <h3 className="text-2xl font-semibold">Stay organised</h3>
              <p className="leading-7 text-gray-600">
                Follow your appointments and keep up with queue notifications.
              </p>
            </div>

            <div className="grid gap-3 border-y border-[#cbded1] py-8 md:grid-cols-[120px_1fr_1.2fr] md:items-center">
              <span className="font-semibold text-[#4d9b70]">03</span>
              <h3 className="text-2xl font-semibold">Focus on care</h3>
              <p className="leading-7 text-gray-600">
                Spend less time managing the process and more time focusing
                on your healthcare needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* IMAGE TWO - NO FACES */}
      <section className="px-6 pb-20 md:px-12 lg:px-20">
        <div className="relative overflow-hidden rounded-[1.5rem]">
          <img
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=2000&q=85"
            alt="Medical workspace and healthcare equipment"
            className="h-[300px] w-full object-cover md:h-[450px]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-[#172b20]/35" />

          <div className="absolute inset-0 flex items-end p-7 md:p-14">
            <div className="max-w-3xl text-white">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em]">
                Connected healthcare
              </p>
              <h2 className="text-4xl font-bold leading-tight md:text-6xl">
                Bringing people and healthcare services closer together.
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* PROVIDERS */}
      <section className="bg-[#172b20] px-6 py-20 text-white md:px-12 lg:px-20 lg:py-24">
        <div className="w-full">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#a5d8b7]">
            For healthcare providers
          </p>

          <h2 className="max-w-6xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Supporting the people who make care possible.
          </h2>

          <p className="mt-7 max-w-5xl text-lg leading-8 text-gray-300">
            CareFlow helps healthcare teams organise patient appointments,
            coordinate services and keep important information moving.
            A more connected process helps everyone stay focused on care.
          </p>

          <div className="mt-12 grid gap-8 border-t border-white/20 pt-9 md:grid-cols-3">
            <div>
              <UsersRound size={27} className="mb-4 text-[#a5d8b7]" />
              <h3 className="text-xl font-semibold">Patient management</h3>
              <p className="mt-2 leading-7 text-gray-300">
                Keep patient information organised.
              </p>
            </div>

            <div>
              <Stethoscope size={27} className="mb-4 text-[#a5d8b7]" />
              <h3 className="text-xl font-semibold">Service coordination</h3>
              <p className="mt-2 leading-7 text-gray-300">
                Manage appointments and healthcare services.
              </p>
            </div>

            <div>
              <MessageSquareText
                size={27}
                className="mb-4 text-[#a5d8b7]"
              />
              <h3 className="text-xl font-semibold">Patient updates</h3>
              <p className="mt-2 leading-7 text-gray-300">
                Keep patients informed with notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-6 py-20 md:px-12 lg:px-20 lg:py-28">
        <div className="w-full rounded-[1.5rem] bg-[#bfe8d0] px-7 py-14 md:px-14 md:py-20">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#397d59]">
            Start with CareFlow
          </p>

          <h2 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight md:text-7xl">
            Your healthcare journey deserves a better flow.
          </h2>

          <div className="mt-9 flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <p className="max-w-2xl text-lg leading-8 text-[#425c4b]">
              Make appointments, follow updates and bring your healthcare
              experience together.
            </p>

            <Link
              to="/register"
              className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[#397d59] px-8 py-4 font-semibold text-white transition hover:bg-[#285c40]"
            >
              Get started
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Home;
