
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaTasks,
  FaChartLine,
  FaBell,
  FaFilter,
  FaComments,
  FaCalendarAlt,
  FaArrowRight,
  FaCheckCircle,
  FaRocket,
} from "react-icons/fa";

function Home() {
  const { token } = useAuth();

  const features = [
    {
      icon: <FaTasks />,
      title: "Task Management",
      description: "Create, organize and manage your tasks with priorities, labels and due dates.",
    },
    {
      icon: <FaChartLine />,
      title: "Track Progress",
      description: "Monitor your projects and visualize your productivity through dashboard charts.",
    },
    {
      icon: <FaBell />,
      title: "Smart Notifications",
      description: "Stay updated with task assignments, upcoming deadlines and important activities.",
    },
    {
      icon: <FaFilter />,
      title: "Search & Filters",
      description: "Find the tasks you need with powerful search, filters and sorting options.",
    },
    {
      icon: <FaComments />,
      title: "Task Discussions",
      description: "Keep conversations and activity history organized with your tasks.",
    },
    {
      icon: <FaCalendarAlt />,
      title: "Deadline Tracking",
      description: "Keep track of upcoming deadlines and stay on top of your work.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create a Project",
      description: "Start by creating a project for your work or goals.",
    },
    {
      number: "02",
      title: "Organize Your Tasks",
      description: "Add tasks, set priorities and assign due dates.",
    },
    {
      number: "03",
      title: "Track Your Progress",
      description: "Monitor progress and keep everything on track.",
    },
  ];

  return (
    <div className="w-full overflow-hidden bg-white text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100">
      {/* Hero Section */}
      <section className="relative px-5 py-20 sm:py-28 lg:py-32">
        <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-900/20" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300">
              <FaRocket />
              Manage your work. Stay organized.
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Manage <span className="text-violet-600">Projects.</span>
              <br />
              Get Things <span className="text-violet-600">Done.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:text-lg lg:mx-0">
              ProjectFlow helps you organize projects, manage tasks, track progress and stay focused on what matters
              most. Everything you need, in one simple workspace.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to={token ? "/dashboard" : "/register"}
                className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3"
              >
                {token ? "Explore Workspace" : "Get Started"}
                <FaArrowRight size={14} />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-6 py-3 font-medium transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-gray-500 dark:text-gray-400 lg:justify-start">
              <span className="flex items-center gap-2">
                <FaCheckCircle className="text-violet-600" />
                Stay Organized
              </span>
              <span className="flex items-center gap-2">
                <FaCheckCircle className="text-violet-600" />
                Track Progress
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-violet-200/50 blur-2xl dark:bg-violet-900/20" />

            <div className="relative rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4 dark:border-gray-700">
                <div>
                  <p className="text-lg font-bold">Project Overview</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Your workspace at a glance
                  </p>
                </div>
                <span className="rounded-lg bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  Dashboard
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  ["Total Projects", "12"],
                  ["Total Tasks", "48"],
                  ["Completed", "32"],
                  ["In Progress", "16"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800"
                  >
                    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                    <p className="mt-2 text-2xl font-bold text-violet-700 dark:text-violet-400">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-gray-100 p-4 dark:border-gray-800">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">Project Progress</span>
                  <span className="font-bold text-violet-600 dark:text-violet-400">75%</span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                  <div className="h-full w-3/4 rounded-full bg-violet-600" />
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {["Design Homepage", "Build Dashboard", "Review Tasks"].map((task, index) => (
                  <div
                    key={task}
                    className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                  >
                    <FaCheckCircle className={index === 0 ? "text-green-500" : "text-gray-300 dark:text-gray-600"} />
                    <span className="text-sm font-medium">{task}</span>
                    <span className="ml-auto text-xs text-gray-400">
                      {index === 0 ? "Done" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-50 px-5 py-20 dark:bg-gray-900 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              Features
            </span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Everything you need to stay productive
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Powerful tools to help you plan, organize and manage your work without unnecessary complexity.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-200 bg-white p-6 transition duration-300 hover:border-violet-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-950 dark:hover:border-violet-700"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-xl text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-950 dark:text-violet-400">
                  {feature.icon}
                </div>

                <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>

                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              Simple Workflow
            </span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Get started in three simple steps
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-xl font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-400">
                  {step.number}
                </div>

                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>

                <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20 sm:pb-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-violet-700 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to get things done?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-violet-100">
            Bring your projects and tasks together. Start organizing your work with ProjectFlow today.
          </p>

          <Link
            to={token ? "/dashboard" : "/register"}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-violet-700 transition hover:bg-violet-50"
          >
            {token ? "Go to Dashboard" : "Create Your Account"}
            <FaArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
