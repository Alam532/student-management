import { useState } from 'react';
import LoadingButton from './LoadingButton.jsx';

const genders = [
  ['female', 'Female'],
  ['male', 'Male'],
  ['non-binary', 'Non-binary'],
  ['prefer-not-to-say', 'Prefer not to say']
];

function dateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function getInitialValues(student) {
  return {
    name: student?.name || '',
    rollNumber: student?.rollNumber || '',
    email: student?.email || '',
    phone: student?.phone || '',
    gender: student?.gender || '',
    dateOfBirth: dateInputValue(student?.dateOfBirth),
    course: student?.course || '',
    semester: student?.semester ? String(student.semester) : '',
    address: student?.address || '',
    status: student?.status || 'active'
  };
}

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2 || values.name.trim().length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }
  if (!values.rollNumber.trim() || values.rollNumber.trim().length > 30) {
    errors.rollNumber = 'Roll number is required and must be 30 characters or fewer.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!/^\+?[0-9\s().-]{7,20}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (!genders.some(([value]) => value === values.gender)) {
    errors.gender = 'Select a gender.';
  }
  if (!values.dateOfBirth || new Date(values.dateOfBirth) >= new Date()) {
    errors.dateOfBirth = 'Date of birth must be in the past.';
  }
  if (values.course.trim().length < 2 || values.course.trim().length > 100) {
    errors.course = 'Course/department must be between 2 and 100 characters.';
  }
  const semester = Number(values.semester);
  if (!Number.isInteger(semester) || semester < 1 || semester > 12) {
    errors.semester = 'Semester must be a whole number between 1 and 12.';
  }
  if (values.address.trim().length < 5 || values.address.trim().length > 500) {
    errors.address = 'Address must be between 5 and 500 characters.';
  }
  if (!['active', 'inactive'].includes(values.status)) {
    errors.status = 'Select a valid status.';
  }
  return errors;
}

function Field({ id, label, error, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function StudentForm({
  student,
  submitting,
  onSubmit,
  onCancel,
  serverErrors = {}
}) {
  const [values, setValues] = useState(() => getInitialValues(student));
  const [errors, setErrors] = useState({});
  const fieldErrors = { ...serverErrors, ...errors };
  const inputClass = (error) =>
    `min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:ring-2 ${
      error
        ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
    }`;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    await onSubmit({
      ...values,
      name: values.name.trim(),
      rollNumber: values.rollNumber.trim().toUpperCase(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      course: values.course.trim(),
      semester: Number(values.semester),
      address: values.address.trim()
    });
  }

  return (
    <form className="space-y-6" noValidate onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field error={fieldErrors.name} id="name" label="Full name">
          <input
            aria-describedby={fieldErrors.name ? 'name-error' : undefined}
            aria-invalid={Boolean(fieldErrors.name)}
            autoComplete="name"
            className={inputClass(fieldErrors.name)}
            maxLength={100}
            name="name"
            onChange={updateField}
            required
            value={values.name}
          />
        </Field>
        <Field error={fieldErrors.rollNumber} id="rollNumber" label="Roll number">
          <input
            aria-describedby={fieldErrors.rollNumber ? 'rollNumber-error' : undefined}
            aria-invalid={Boolean(fieldErrors.rollNumber)}
            className={inputClass(fieldErrors.rollNumber)}
            maxLength={30}
            name="rollNumber"
            onChange={updateField}
            required
            value={values.rollNumber}
          />
        </Field>
        <Field error={fieldErrors.email} id="studentEmail" label="Email address">
          <input
            aria-describedby={fieldErrors.email ? 'studentEmail-error' : undefined}
            aria-invalid={Boolean(fieldErrors.email)}
            autoComplete="email"
            className={inputClass(fieldErrors.email)}
            maxLength={254}
            name="email"
            onChange={updateField}
            required
            type="email"
            value={values.email}
          />
        </Field>
        <Field error={fieldErrors.phone} id="phone" label="Phone number">
          <input
            aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
            aria-invalid={Boolean(fieldErrors.phone)}
            autoComplete="tel"
            className={inputClass(fieldErrors.phone)}
            maxLength={20}
            name="phone"
            onChange={updateField}
            required
            type="tel"
            value={values.phone}
          />
        </Field>
        <Field error={fieldErrors.gender} id="gender" label="Gender">
          <select
            aria-describedby={fieldErrors.gender ? 'gender-error' : undefined}
            aria-invalid={Boolean(fieldErrors.gender)}
            className={inputClass(fieldErrors.gender)}
            name="gender"
            onChange={updateField}
            required
            value={values.gender}
          >
            <option value="">Select gender</option>
            {genders.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <Field error={fieldErrors.dateOfBirth} id="dateOfBirth" label="Date of birth">
          <input
            aria-describedby={fieldErrors.dateOfBirth ? 'dateOfBirth-error' : undefined}
            aria-invalid={Boolean(fieldErrors.dateOfBirth)}
            className={inputClass(fieldErrors.dateOfBirth)}
            max={new Date().toISOString().slice(0, 10)}
            name="dateOfBirth"
            onChange={updateField}
            required
            type="date"
            value={values.dateOfBirth}
          />
        </Field>
        <Field error={fieldErrors.course} id="course" label="Course / department">
          <input
            aria-describedby={fieldErrors.course ? 'course-error' : undefined}
            aria-invalid={Boolean(fieldErrors.course)}
            className={inputClass(fieldErrors.course)}
            maxLength={100}
            name="course"
            onChange={updateField}
            required
            value={values.course}
          />
        </Field>
        <Field error={fieldErrors.semester} id="semester" label="Semester">
          <select
            aria-describedby={fieldErrors.semester ? 'semester-error' : undefined}
            aria-invalid={Boolean(fieldErrors.semester)}
            className={inputClass(fieldErrors.semester)}
            name="semester"
            onChange={updateField}
            required
            value={values.semester}
          >
            <option value="">Select semester</option>
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>{index + 1}</option>
            ))}
          </select>
        </Field>
        <Field error={fieldErrors.status} id="status" label="Status">
          <select
            aria-describedby={fieldErrors.status ? 'status-error' : undefined}
            aria-invalid={Boolean(fieldErrors.status)}
            className={inputClass(fieldErrors.status)}
            name="status"
            onChange={updateField}
            value={values.status}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <Field className="sm:col-span-2" error={fieldErrors.address} id="address" label="Address">
          <textarea
            aria-describedby={fieldErrors.address ? 'address-error' : undefined}
            aria-invalid={Boolean(fieldErrors.address)}
            className={`${inputClass(fieldErrors.address)} min-h-24 resize-y`}
            maxLength={500}
            name="address"
            onChange={updateField}
            required
            rows={3}
            value={values.address}
          />
        </Field>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button
          className="min-h-11 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          disabled={submitting}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <LoadingButton loading={submitting} type="submit">
          {student ? 'Save changes' : 'Add student'}
        </LoadingButton>
      </div>
    </form>
  );
}
