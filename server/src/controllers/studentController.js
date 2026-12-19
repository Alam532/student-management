const { matchedData } = require('express-validator');
const Student = require('../models/Student');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listStudents = asyncHandler(async (req, res) => {
  const query = matchedData(req, { locations: ['query'] });
  const page = query.page || DEFAULT_PAGE;
  const limit = query.limit || DEFAULT_LIMIT;
  const search = query.search || '';
  const sort = query.sort || { createdAt: -1 };
  const filter = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = ['name', 'rollNumber', 'email', 'course'].map((field) => ({
      [field]: pattern
    }));
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy', 'name email')
      .lean(),
    Student.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: {
      students,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  });
});

const getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('createdBy', 'name email')
    .lean();
  if (!student) throw new AppError('Student not found', 404);

  res.status(200).json({ success: true, data: { student } });
});

const createStudent = asyncHandler(async (req, res) => {
  const fields = matchedData(req, { locations: ['body'] });
  const student = await Student.create({ ...fields, createdBy: req.user._id });

  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: { student }
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const fields = matchedData(req, { locations: ['body'] });
  const student = await Student.findByIdAndUpdate(req.params.id, fields, {
    new: true,
    runValidators: true,
    context: 'query'
  }).populate('createdBy', 'name email');
  if (!student) throw new AppError('Student not found', 404);

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: { student }
  });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw new AppError('Student not found', 404);

  res.status(200).json({ success: true, message: 'Student deleted successfully' });
});

const getStudentStats = asyncHandler(async (req, res) => {
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  weekStart.setHours(0, 0, 0, 0);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCDate(1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5);

  const [totalStudents, activeStudents, newThisWeek, totalCourses, recentRegistrations, trend] =
    await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'active' }),
      Student.countDocuments({ createdAt: { $gte: weekStart } }),
      Student.distinct('course').then((courses) => courses.length),
      Student.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name rollNumber email course status createdAt')
        .lean(),
      Student.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

  const trendByMonth = new Map(trend.map(({ _id, count }) => [_id, count]));
  const monthlyRegistrations = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(sixMonthsAgo);
    date.setUTCMonth(date.getUTCMonth() + index);
    const month = date.toISOString().slice(0, 7);
    return { month, count: trendByMonth.get(month) || 0 };
  });

  res.status(200).json({
    success: true,
    data: {
      stats: { totalStudents, activeStudents, newThisWeek, totalCourses },
      recentRegistrations,
      monthlyRegistrations
    }
  });
});

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats
};
