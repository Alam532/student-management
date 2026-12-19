import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { deleteStudent, getStudentStats, getStudents } from '../api/students.js';
import DashboardLayout from '../components/DashboardLayout.jsx';
import LoadingButton from '../components/LoadingButton.jsx';
import Loader from '../components/Loader.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { getApiErrorMessage } from '../utils/apiError.js';

const allowedLimits = [10, 25, 50, 100];
const allowedSorts = ['-createdAt', 'createdAt', 'name', '-name', 'rollNumber', '-rollNumber', 'course', '-course'];

function safePositiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function StatusBadge({ status }) {
  const active = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function StudentActions({ student, canManage, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        aria-label={`View ${student.name}`}
        className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-700"
        to={`/students/${student._id}`}
      >
        <Eye aria-hidden="true" className="h-4 w-4" />
      </Link>
      {canManage && (
        <>
          <Link
            aria-label={`Edit ${student.name}`}
            className="rounded-md p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
            to={`/students/${student._id}/edit`}
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
          </Link>
          <button
            aria-label={`Delete ${student.name}`}
            className="rounded-md p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-700"
            onClick={() => onDelete(student)}
            type="button"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}

export default function StudentsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = safePositiveInteger(searchParams.get('page'), 1);
  const rawLimit = safePositiveInteger(searchParams.get('limit'), 10);
  const limit = allowedLimits.includes(rawLimit) ? rawLimit : 10;
  const rawSort = searchParams.get('sort') || '-createdAt';
  const sort = allowedSorts.includes(rawSort) ? rawSort : '-createdAt';
  const urlSearch = searchParams.get('search') || '';
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = useDebounce(search);
  const lastUrlSearch = useRef(urlSearch);
  const skipSearchParamSync = useRef(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const canManage = user?.role === 'admin';
  const queryString = useMemo(() => searchParams.toString(), [searchParams]);

  useEffect(() => {
    if (urlSearch === lastUrlSearch.current) return;
    lastUrlSearch.current = urlSearch;
    skipSearchParamSync.current = true;
    setSearch(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    getStudentStats()
      .then((data) => {
        if (active) setSummary(data.stats);
      })
      .catch((requestError) => {
        if (!active) return;
        const message = getApiErrorMessage(requestError);
        setSummaryError(message);
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (skipSearchParamSync.current) {
      skipSearchParamSync.current = false;
      return;
    }
    const normalized = debouncedSearch.trim();
    if (normalized === urlSearch) return;
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (normalized) next.set('search', normalized);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [debouncedSearch, urlSearch, setSearchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getStudents({
      page,
      limit,
      search: urlSearch || undefined,
      sort
    })
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((requestError) => {
        if (!active) return;
        const message = getApiErrorMessage(requestError);
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, limit, urlSearch, sort, queryString, retryCount]);

  function updateQuery(changes) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') next.delete(key);
        else next.set(key, String(value));
      });
      return next;
    });
  }

  async function confirmDelete() {
    if (!studentToDelete) return;
    setDeleting(true);
    try {
      await deleteStudent(studentToDelete._id);
      toast.success(`${studentToDelete.name} was deleted`);
      setStudentToDelete(null);
      setResult((current) => {
        if (!current) return current;
        const total = Math.max(0, current.pagination.total - 1);
        const totalPages = Math.ceil(total / limit);
        return {
          ...current,
          students: current.students.filter((student) => student._id !== studentToDelete._id),
          pagination: {
            ...current.pagination,
            total,
            totalPages
          }
        };
      });
      if (result?.students.length === 1 && page > 1) {
        updateQuery({ page: Math.max(1, page - 1) });
      }
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  }

  const students = result?.students || [];
  const pagination = result?.pagination || { page, limit, total: 0, totalPages: 0 };

  return (
    <DashboardLayout>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-400">Workspace&nbsp; / &nbsp;Students</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Student directory
            </h1>
            <p className="mt-2 text-sm text-slate-500">Manage student records and enrollment status.</p>
          </div>
          {canManage && (
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              to="/students/new"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Add student
            </Link>
          )}
        </div>

        {summaryError ? (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            Student summary is unavailable: {summaryError}
          </p>
        ) : (
          <section aria-label="Student summary" className="mb-5 grid gap-3 sm:grid-cols-3">
            <StatCard
              icon={Users}
              loading={summaryLoading}
              note="Across all programs"
              title="Students in directory"
              tone="blue"
              value={(summary?.totalStudents ?? 0).toLocaleString()}
            />
            <StatCard
              icon={BookOpen}
              loading={summaryLoading}
              note="Programs represented"
              title="Academic programs"
              tone="violet"
              value={(summary?.totalCourses ?? 0).toLocaleString()}
            />
            <StatCard
              icon={Users}
              loading={summaryLoading}
              note="Currently enrolled"
              title="Active students"
              tone="green"
              value={(summary?.activeStudents ?? 0).toLocaleString()}
            />
          </section>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="relative w-full sm:max-w-sm">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                aria-label="Search students by name, roll number, email, or course"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                maxLength={100}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search students..."
                type="search"
                value={search}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Sort by
              <select
                aria-label="Sort students"
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                onChange={(event) => updateQuery({ sort: event.target.value, page: 1 })}
                value={sort}
              >
                <option value="-createdAt">Newest first</option>
                <option value="createdAt">Oldest first</option>
                <option value="name">Name A–Z</option>
                <option value="-name">Name Z–A</option>
                <option value="rollNumber">Roll number A–Z</option>
                <option value="-rollNumber">Roll number Z–A</option>
                <option value="course">Course A–Z</option>
                <option value="-course">Course Z–A</option>
              </select>
            </label>
          </div>

          {loading ? (
            <Loader label="Loading student records..." />
          ) : error ? (
            <div className="px-5 py-14 text-center">
              <p className="font-medium text-slate-800">Could not load students</p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <LoadingButton className="mt-5" loading={false} onClick={() => setRetryCount((count) => count + 1)} type="button">
                Try again
              </LoadingButton>
            </div>
          ) : students.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                {urlSearch ? <Search aria-hidden="true" className="h-5 w-5" /> : <Users aria-hidden="true" className="h-5 w-5" />}
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {urlSearch ? 'No students found' : 'No students yet'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {urlSearch
                  ? `No students match “${urlSearch}”. Try a different search.`
                  : 'Student records will appear here once they are added.'}
              </p>
              {canManage && !urlSearch && (
                <Link
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  to="/students/new"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Add the first student
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[790px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold" scope="col">Student</th>
                      <th className="px-4 py-3.5 font-semibold" scope="col">Roll number</th>
                      <th className="px-4 py-3.5 font-semibold" scope="col">Course</th>
                      <th className="px-4 py-3.5 font-semibold" scope="col">Semester</th>
                      <th className="px-4 py-3.5 font-semibold" scope="col">Status</th>
                      <th className="px-5 py-3.5 text-right font-semibold" scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((student) => (
                      <tr className="transition hover:bg-slate-50/70" key={student._id}>
                        <td className="px-5 py-3.5">
                          <Link className="font-semibold text-slate-800 hover:text-brand-700" to={`/students/${student._id}`}>
                            {student.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">{student.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{student.rollNumber}</td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-2 text-slate-600">
                            <BookOpen aria-hidden="true" className="h-4 w-4 text-slate-400" />
                            {student.course}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{student.semester}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={student.status} /></td>
                        <td className="px-5 py-3.5">
                          <StudentActions canManage={canManage} onDelete={setStudentToDelete} student={student} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-slate-100 md:hidden">
                {students.map((student) => (
                  <article className="p-4" key={student._id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link className="truncate font-semibold text-slate-800 hover:text-brand-700" to={`/students/${student._id}`}>
                          {student.name}
                        </Link>
                        <p className="mt-1 truncate text-sm text-slate-500">{student.email}</p>
                      </div>
                      <StatusBadge status={student.status} />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-slate-500">
                      <span>Roll: <span className="font-medium text-slate-700">{student.rollNumber}</span></span>
                      <span>Semester: <span className="font-medium text-slate-700">{student.semester}</span></span>
                      <span className="col-span-2">Course: <span className="font-medium text-slate-700">{student.course}</span></span>
                      <span className="col-span-2">Added: {formatDate(student.createdAt)}</span>
                    </div>
                    <div className="mt-2 flex justify-end border-t border-slate-100 pt-2">
                      <StudentActions canManage={canManage} onDelete={setStudentToDelete} student={student} />
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                limit={limit}
                onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
                onPageChange={(value) => updateQuery({ page: value })}
                page={page}
                total={pagination.total}
                totalPages={pagination.totalPages}
              />
            </>
          )}
        </section>
      </main>

      {studentToDelete && (
        <Modal
          footer={
            <>
              <button
                className="min-h-10 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                disabled={deleting}
                onClick={() => setStudentToDelete(null)}
                type="button"
              >
                Cancel
              </button>
              <LoadingButton className="bg-red-600 hover:bg-red-700 focus:ring-red-500" loading={deleting} onClick={confirmDelete} type="button">
                Delete student
              </LoadingButton>
            </>
          }
          onClose={() => !deleting && setStudentToDelete(null)}
          title="Delete student?"
        >
          <p className="text-sm leading-6 text-slate-600">
            Are you sure you want to delete <span className="font-semibold text-slate-900">{studentToDelete.name}</span>?
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </DashboardLayout>
  );
}
