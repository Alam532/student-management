import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Mail, MapPin, Pencil, Phone, Trash2, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { deleteStudent, getStudent } from '../api/students.js';
import DashboardLayout from '../components/DashboardLayout.jsx';
import Loader from '../components/Loader.jsx';
import LoadingButton from '../components/LoadingButton.jsx';
import Modal from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiErrorMessage } from '../utils/apiError.js';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="flex gap-3">
      {Icon && (
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
      )}
      <div className={Icon ? '' : 'pl-11'}>
        <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
        <dd className="mt-1 break-words text-sm font-medium text-slate-800">{value || '—'}</dd>
      </div>
    </div>
  );
}

export default function StudentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const canManage = user?.role === 'admin';

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStudent(await getStudent(id));
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteStudent(id);
      toast.success('Student deleted successfully');
      navigate('/students', { replace: true });
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <DashboardLayout>
      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 lg:px-8">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-700"
          to="/students"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to students
        </Link>

        {loading ? (
          <Loader label="Loading student details..." />
        ) : error ? (
          <section className="mt-6 rounded-xl border border-red-200 bg-white p-6">
            <h1 className="font-semibold text-slate-900">Unable to load student</h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <button className="mt-4 text-sm font-semibold text-brand-600" onClick={loadStudent} type="button">
              Try again
            </button>
          </section>
        ) : student ? (
          <>
            <div className="mb-6 mt-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-600">Student profile</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {student.name}
                </h1>
                <p className="mt-2 text-sm text-slate-500">Roll number: {student.rollNumber}</p>
              </div>
              {canManage && (
                <div className="flex flex-wrap gap-2">
                  <Link
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    to={`/students/${id}/edit`}
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    onClick={() => setConfirmDelete(true)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <h2 className="font-semibold text-slate-900">Personal and academic information</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    student.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {student.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <dl className="grid gap-x-8 gap-y-7 p-5 sm:grid-cols-2 sm:p-7">
                <Detail icon={Mail} label="Email address" value={student.email} />
                <Detail icon={Phone} label="Phone number" value={student.phone} />
                <Detail icon={UserRound} label="Gender" value={student.gender?.replaceAll('-', ' ')} />
                <Detail icon={CalendarDays} label="Date of birth" value={formatDate(student.dateOfBirth)} />
                <Detail label="Course / department" value={student.course} />
                <Detail label="Semester" value={student.semester} />
                <Detail icon={MapPin} label="Address" value={student.address} />
                <Detail label="Registered" value={formatDate(student.createdAt)} />
                {student.createdBy && (
                  <Detail label="Added by" value={student.createdBy.name} />
                )}
              </dl>
            </section>
          </>
        ) : null}
      </main>

      {confirmDelete && student && (
        <Modal
          footer={
            <>
              <button
                className="min-h-10 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                type="button"
              >
                Cancel
              </button>
              <LoadingButton className="bg-red-600 hover:bg-red-700 focus:ring-red-500" loading={deleting} onClick={handleDelete} type="button">
                Delete student
              </LoadingButton>
            </>
          }
          onClose={() => !deleting && setConfirmDelete(false)}
          title="Delete student?"
        >
          <p className="text-sm leading-6 text-slate-600">
            This permanently deletes <span className="font-semibold text-slate-900">{student.name}</span>&apos;s student record.
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </DashboardLayout>
  );
}
