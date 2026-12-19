import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, UserCheck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { getStudentStats } from '../api/students.js';
import DashboardLayout from '../components/DashboardLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import { getApiErrorMessage } from '../utils/apiError.js';

const statDefinitions = [
  {
    key: 'totalStudents',
    title: 'Total students',
    note: 'Student records in the system',
    icon: Users,
    tone: 'blue'
  },
  {
    key: 'newThisWeek',
    title: 'New this week',
    note: 'Registered in the last 7 days',
    icon: GraduationCap,
    tone: 'violet'
  },
  {
    key: 'activeStudents',
    title: 'Active students',
    note: 'Currently active enrollment',
    icon: UserCheck,
    tone: 'green'
  }
];

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

function EnrollmentTrend({ registrations = [], loading }) {
  const width = 640;
  const height = 220;
  const padding = { top: 16, right: 16, bottom: 34, left: 42 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxCount = Math.max(1, ...registrations.map(({ count }) => count));
  const points = registrations.map(({ month, count }, index) => ({
    x:
      padding.left +
      (registrations.length > 1 ? (index * chartWidth) / (registrations.length - 1) : chartWidth / 2),
    y: padding.top + chartHeight - (count / maxCount) * chartHeight,
    month,
    count
  }));
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ');
  const area = points.length
    ? `M ${points[0].x} ${padding.top + chartHeight} L ${points.map(({ x, y }) => `${x} ${y}`).join(' L ')} L ${points[points.length - 1].x} ${padding.top + chartHeight} Z`
    : '';

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="px-5 py-4">
        <h2 className="font-semibold text-slate-900">Enrollment over time</h2>
        <p className="mt-1 text-sm text-slate-500">Student registrations across the last six months.</p>
      </div>
      {loading ? (
        <div aria-label="Loading enrollment trend" className="h-56 animate-pulse border-t border-slate-100 bg-slate-50" />
      ) : (
        <div className="border-t border-slate-100 px-4 py-3">
          <svg
            aria-label="Student registrations over the last six months"
            className="h-auto w-full"
            role="img"
            viewBox={`0 0 ${width} ${height}`}
          >
            {[0, 0.5, 1].map((fraction) => {
              const y = padding.top + chartHeight * fraction;
              const value = Math.round(maxCount * (1 - fraction));
              return (
                <g key={fraction}>
                  <line
                    className="stroke-slate-100"
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={y}
                    y2={y}
                  />
                  <text className="fill-slate-400" fontSize="11" textAnchor="end" x={padding.left - 8} y={y + 4}>
                    {value}
                  </text>
                </g>
              );
            })}
            <path d={area} fill="url(#enrollment-fill)" />
            <polyline
              fill="none"
              points={line}
              stroke="#3867d6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />
            {points.map(({ x, y, month, count }) => (
              <g key={month}>
                <circle cx={x} cy={y} fill="white" r="4" stroke="#3867d6" strokeWidth="2" />
                <text className="fill-slate-500" fontSize="11" textAnchor="middle" x={x} y={height - 8}>
                  {new Intl.DateTimeFormat(undefined, { month: 'short' }).format(
                    new Date(`${month}-01T00:00:00`)
                  )}
                </text>
                <title>{`${month}: ${count} registrations`}</title>
              </g>
            ))}
            <defs>
              <linearGradient id="enrollment-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#3867d6" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#3867d6" stopOpacity="0.02" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}
    </section>
  );
}

function EnrollmentStatus({ stats, loading }) {
  const total = stats?.totalStudents ?? 0;
  const active = stats?.activeStudents ?? 0;
  const inactive = Math.max(total - active, 0);
  const activePercentage = total ? Math.min(100, Math.round((active / total) * 100)) : 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Enrollment status</h2>
      <p className="mt-1 text-sm text-slate-500">Current active and inactive student records.</p>
      {loading ? (
        <div aria-label="Loading enrollment status" className="mt-7 h-24 animate-pulse rounded-lg bg-slate-100" />
      ) : (
        <>
          <div
            aria-label={`${active} active students and ${inactive} inactive students`}
            className="mt-7 flex h-3 overflow-hidden rounded-full bg-slate-100"
            role="img"
          >
            <span className="bg-brand-600" style={{ width: `${activePercentage}%` }} />
            <span className="flex-1 bg-slate-200" />
          </div>
          <dl className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <dt className="flex items-center gap-2 text-slate-600">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                Active
              </dt>
              <dd className="font-semibold text-slate-900">{active.toLocaleString()}</dd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <dt className="flex items-center gap-2 text-slate-600">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                Inactive
              </dt>
              <dd className="font-semibold text-slate-900">{inactive.toLocaleString()}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}

function RecentRegistrations({ students }) {
  if (students.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Users aria-hidden="true" className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-800">No registrations yet</h3>
        <p className="mt-1 text-sm text-slate-500">New student registrations will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-y border-slate-100 bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold" scope="col">Student</th>
            <th className="px-5 py-3 font-semibold" scope="col">Roll number</th>
            <th className="px-5 py-3 font-semibold" scope="col">Course</th>
            <th className="px-5 py-3 font-semibold" scope="col">Registered</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => (
            <tr className="transition hover:bg-slate-50/70" key={student._id}>
              <td className="px-5 py-3.5">
                <div className="font-medium text-slate-800">{student.name}</div>
                <div className="mt-0.5 text-xs text-slate-500">{student.email}</div>
              </td>
              <td className="px-5 py-3.5 text-slate-600">{student.rollNumber}</td>
              <td className="px-5 py-3.5 text-slate-600">{student.course}</td>
              <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                {formatDate(student.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStudentStats();
      setDashboard(data);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardLayout>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="text-sm font-medium text-slate-400">Workspace&nbsp; / &nbsp;Dashboard</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">
            A clear picture of student records across your school.
          </p>
        </div>

        {error && (
          <div
            aria-live="polite"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
            role="alert"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              className="rounded-md px-2 py-1 text-sm font-semibold text-red-700 hover:bg-red-100"
              onClick={loadDashboard}
              type="button"
            >
              Try again
            </button>
          </div>
        )}

        <section aria-label="Student statistics" className="grid gap-4 sm:grid-cols-3">
          {statDefinitions.map((stat) => (
            <StatCard
              icon={stat.icon}
              key={stat.key}
              loading={loading}
              note={stat.note}
              title={stat.title}
              tone={stat.tone}
              value={(dashboard?.stats?.[stat.key] ?? 0).toLocaleString()}
            />
          ))}
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
          <EnrollmentTrend registrations={dashboard?.monthlyRegistrations} loading={loading} />
          <EnrollmentStatus stats={dashboard?.stats} loading={loading} />
        </div>

        <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">Recent registrations</h2>
              <p className="mt-1 text-sm text-slate-500">The latest students added to the system.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Latest 5
            </span>
          </div>
          {loading ? (
            <div aria-label="Loading recent registrations" className="space-y-3 border-t border-slate-100 p-5">
              {Array.from({ length: 5 }, (_, index) => (
                <div className="flex animate-pulse items-center gap-4" key={index}>
                  <div className="h-9 w-36 rounded bg-slate-100" />
                  <div className="h-9 flex-1 rounded bg-slate-100" />
                  <div className="h-9 w-24 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <p className="border-t border-slate-100 px-5 py-8 text-center text-sm text-slate-500">
              Recent registrations could not be loaded.
            </p>
          ) : (
            <div className="border-t border-slate-100">
              <RecentRegistrations students={dashboard?.recentRegistrations || []} />
            </div>
          )}
        </section>
      </main>
    </DashboardLayout>
  );
}
