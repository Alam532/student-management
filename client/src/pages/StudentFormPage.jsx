import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createStudent, getStudent, updateStudent } from '../api/students.js';
import DashboardLayout from '../components/DashboardLayout.jsx';
import Loader from '../components/Loader.jsx';
import StudentForm from '../components/StudentForm.jsx';
import { getApiErrorMessage } from '../utils/apiError.js';

function getFieldErrors(error) {
  return Object.fromEntries(
    (error.response?.data?.errors || [])
      .filter((item) => item.path && item.msg)
      .map((item) => [item.path, item.msg])
  );
}

export default function StudentFormPage({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    getStudent(id)
      .then((record) => {
        if (active) setStudent(record);
      })
      .catch((requestError) => {
        if (!active) return;
        const message = getApiErrorMessage(requestError);
        setLoadError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setFormError('');
    setServerErrors({});
    try {
      const saved = isEdit
        ? await updateStudent(id, values)
        : await createStudent(values);
      toast.success(isEdit ? 'Student details updated' : 'Student added successfully');
      navigate(`/students/${saved._id}`, { replace: true });
    } catch (requestError) {
      const fieldErrors = getFieldErrors(requestError);
      if (Object.keys(fieldErrors).length > 0) {
        setServerErrors(fieldErrors);
        setFormError(Object.values(fieldErrors).join(' '));
        toast.error('Please review the highlighted student fields');
      } else {
        const message = getApiErrorMessage(requestError);
        setFormError(message);
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 lg:px-8">
          <Loader label="Loading student details..." />
        </main>
      </DashboardLayout>
    );
  }

  if (loadError || (isEdit && !student)) {
    return (
      <DashboardLayout>
        <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <h1 className="font-semibold text-slate-900">Unable to load student</h1>
            <p className="mt-2 text-sm text-slate-600">{loadError || 'Student not found.'}</p>
            <Link className="mt-4 inline-flex text-sm font-semibold text-brand-600" to="/students">
              Back to students
            </Link>
          </div>
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 lg:px-8">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-700"
          to={isEdit ? `/students/${id}` : '/students'}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {isEdit ? 'Back to student details' : 'Back to students'}
        </Link>
        <div className="mb-6 mt-5">
          <p className="text-sm font-medium text-brand-600">Student directory</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit student' : 'Add student'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isEdit ? 'Update the student information below.' : 'Enter the student information to create a record.'}
          </p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {formError && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {formError}
            </div>
          )}
          <StudentForm
            key={student?._id || 'new-student'}
            onCancel={() => navigate(isEdit ? `/students/${id}` : '/students')}
            onSubmit={handleSubmit}
            serverErrors={serverErrors}
            student={student}
            submitting={submitting}
          />
        </section>
      </main>
    </DashboardLayout>
  );
}
