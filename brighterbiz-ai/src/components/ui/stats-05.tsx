import { Banknote, Clock, MessagesSquare } from "lucide-react";

const stats = [
  {
    icon: Clock,
    iconClass: "text-blue-500",
    value: "5–8 hrs",
    label: "Back each week. Coverage, reminders, and replies that used to wait.",
  },
  {
    icon: Banknote,
    iconClass: "text-emerald-500",
    value: "$300–600",
    label: "A month. Orders, bookings, and empty slots the business was already losing.",
  },
  {
    icon: MessagesSquare,
    iconClass: "text-violet-500",
    value: "1 chat",
    label: "From a sentence to a plan. No account, no setup project.",
  },
];

function Stats() {
  return (
    <div>
      <h2 className="text-3xl font-semibold tracking-[-0.02em] text-primary md:text-4xl">
        Hours back. Money back.
      </h2>
      <p className="mt-3 max-w-[42ch] text-secondary leading-relaxed">
        Ranges from the sample plans. Yours is specific to the business.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.value}
            className="rounded-xl border border-primary bg-primary p-6 py-7 shadow-[var(--highlight-hairline),var(--elevate-sm)]"
          >
            <stat.icon className={`mb-8 h-10 w-10 stroke-[1.75px] ${stat.iconClass}`} aria-hidden="true" />
            <span className="font-medium text-5xl tracking-[-0.01em] text-primary">{stat.value}</span>
            <p className="mt-4 text-lg leading-snug text-secondary">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Stats;
