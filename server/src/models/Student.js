const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [1, 'Roll number is required'],
      maxlength: [30, 'Roll number cannot exceed 30 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^\+?[0-9\s().-]{7,20}$/, 'Enter a valid phone number']
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['female', 'male', 'non-binary', 'prefer-not-to-say']
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
      validate: {
        validator: (date) => date < new Date(),
        message: 'Date of birth must be in the past'
      }
    },
    course: {
      type: String,
      required: [true, 'Course/department is required'],
      trim: true,
      minlength: [2, 'Course/department must be at least 2 characters'],
      maxlength: [100, 'Course/department cannot exceed 100 characters']
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
      validate: {
        validator: Number.isInteger,
        message: 'Semester must be a whole number'
      }
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      minlength: [5, 'Address must be at least 5 characters'],
      maxlength: [500, 'Address cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    }
  },
  { timestamps: true }
);

studentSchema.index({ name: 'text', rollNumber: 'text', email: 'text', course: 'text' });

module.exports = mongoose.model('Student', studentSchema);
