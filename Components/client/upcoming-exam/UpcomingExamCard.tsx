import Link from "next/link";

type UpcomingExam = {
  title: string;
  fullName: string;
  slug: string;
  year: number;
  status: string;
  notificationDate: string | null;
  applicationStartDate: string | null;
  applicationLastDate: string | null;
  examStartDate: string | null;
  examEndDate: string | null;
  examDateText: string | null;
  eligibility: string;
  selectionProcess: string[];
};

const statusLabels: Record<string, string> = {
  NOTIFICATION_AWAITED: "Notification Awaited",
  UPCOMING: "Upcoming",
  APPLICATION_OPEN: "Application Open",
  APPLICATION_CLOSED: "Application Closed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<string, string> = {
  NOTIFICATION_AWAITED: "bg-amber-100 text-amber-900",
  UPCOMING: "bg-sky-100 text-sky-800",
  APPLICATION_OPEN: "bg-emerald-100 text-emerald-800",
  APPLICATION_CLOSED: "bg-rose-100 text-rose-800",
  COMPLETED: "bg-slate-200 text-slate-700",
  CANCELLED: "bg-red-100 text-red-800",
};

function formatDate(date: string | null) {
  if (!date) return "To be announced";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

const titleColumnColors = ["bg-[#E9F3FF]", "bg-[#EBFFE4]", "bg-[#FFF1DF]"];

export default function UpcomingExamCard({ exam, colorIndex = 0 }: { exam: UpcomingExam; colorIndex?: number }) {
  const examDate =
    exam.examDateText ||
    (exam.examStartDate ? formatDate(exam.examStartDate) : "To be announced");

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-teal-300 hover:shadow-md">
      <div className="grid lg:grid-cols-[minmax(240px,1fr)_minmax(150px,0.55fr)_minmax(460px,1.8fr)_minmax(150px,0.5fr)]">
        <div className={`${titleColumnColors[colorIndex % titleColumnColors.length]} p-6`}>
          <p className="text-sm font-semibold text-teal-700">
            {exam.year} examination
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            {exam.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {exam.fullName}
          </p>
        </div>

        <div className="flex items-center justify-center text-center border-slate-200 px-5 py-5 lg:border-r">
          <span
            className={`rounded-full px-3 py-2 text-sm font-semibold ${statusStyles[exam.status] || "bg-slate-100 text-slate-700"}`}
          >
            {statusLabels[exam.status] || exam.status}
          </span>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
            <DateItem
              label="Notification"
              value={formatDate(exam.notificationDate)}
            />
            <DateItem
              label="Apply start"
              value={formatDate(exam.applicationStartDate)}
            />
            <DateItem
              label="Last date"
              value={formatDate(exam.applicationLastDate)}
            />
            <DateItem label="Exam date" value={examDate} />
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">Eligibility:</span>{" "}
              {exam.eligibility}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-slate-900">Selection:</span>{" "}
              {exam.selectionProcess.join(", ")}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center border-t border-slate-200 p-5 lg:border-l lg:border-t-0">
          <Link
            href={`/upcoming-exam-page/${exam.slug}`}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2.5 font-semibold text-white hover:bg-teal-800"
          >
            <span>View details</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function DateItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}
