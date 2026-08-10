const Job = require('../models/job.model');

// Demo tech job records for initial database seeding
const SEED_JOBS = [
  {
    customId: 'JOB-1001',
    title: 'Staff Full-Stack Engineer',
    company: 'Stripe',
    department: 'Engineering',
    location: 'San Francisco, CA',
    workplaceType: 'Remote',
    jobType: 'Full-Time',
    experienceLevel: 'Senior',
    salaryMin: 185000,
    salaryMax: 230000,
    salaryCurrency: 'USD',
    skillsRequired: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Distributed Systems'],
    description: 'Lead architecture for global payment settlement infrastructure, building highly resilient APIs with low latency.',
    contactEmail: 'engineering-jobs@stripe.com',
    applicantsCount: 42,
    isFeatured: true,
    status: 'Active'
  },
  {
    customId: 'JOB-1002',
    title: 'Senior Frontend Architect',
    company: 'Vercel',
    department: 'Engineering',
    location: 'San Francisco, CA',
    workplaceType: 'Remote',
    jobType: 'Full-Time',
    experienceLevel: 'Senior',
    salaryMin: 170000,
    salaryMax: 215000,
    salaryCurrency: 'USD',
    skillsRequired: ['Next.js', 'React 19', 'Turbopack', 'TailwindCSS', 'Web Performance'],
    description: 'Design next-generation developer tooling, edge runtime integrations, and frontend optimization workflows.',
    contactEmail: 'careers@vercel.com',
    applicantsCount: 38,
    isFeatured: true,
    status: 'Active'
  },
  {
    customId: 'JOB-1003',
    title: 'Lead AI Systems Researcher',
    company: 'OpenAI',
    department: 'Data & AI',
    location: 'San Francisco, CA',
    workplaceType: 'Hybrid',
    jobType: 'Full-Time',
    experienceLevel: 'Lead / Principal',
    salaryMin: 220000,
    salaryMax: 310000,
    salaryCurrency: 'USD',
    skillsRequired: ['PyTorch', 'Transformers', 'Distributed Training', 'Python', 'CUDA'],
    description: 'Pioneer advanced agentic reasoning paradigms and scale state-of-the-art multimodal deep learning models.',
    contactEmail: 'research-hiring@openai.com',
    applicantsCount: 65,
    isFeatured: true,
    status: 'Interviewing'
  },
  {
    customId: 'JOB-1004',
    title: 'Principal Product Designer',
    company: 'Figma',
    department: 'Product & Design',
    location: 'New York, NY',
    workplaceType: 'Remote',
    jobType: 'Full-Time',
    experienceLevel: 'Lead / Principal',
    salaryMin: 175000,
    salaryMax: 225000,
    salaryCurrency: 'USD',
    skillsRequired: ['Figma Tokens', 'Design Systems', 'Prototyping', 'User Research', 'Typography'],
    description: 'Craft frictionless multiplayer creative experiences and evolve world-class enterprise design systems.',
    contactEmail: 'design-team@figma.com',
    applicantsCount: 29,
    isFeatured: false,
    status: 'Active'
  },
  {
    customId: 'JOB-1005',
    title: 'Product Operations & Growth Lead',
    company: 'Linear',
    department: 'Operations',
    location: 'San Francisco, CA',
    workplaceType: 'Remote',
    jobType: 'Full-Time',
    experienceLevel: 'Mid-Level',
    salaryMin: 140000,
    salaryMax: 180000,
    salaryCurrency: 'USD',
    skillsRequired: ['Product Analytics', 'SQL', 'Customer Onboarding', 'SaaS Metrics', 'Notion'],
    description: 'Drive high-velocity customer expansion, streamline release workflows, and analyze user retention loops.',
    contactEmail: 'hiring@linear.app',
    applicantsCount: 18,
    isFeatured: false,
    status: 'Active'
  }
];

/**
 * Helper: Find by customId or MongoDB ObjectId
 */
const findJobByIdOrCustomId = async (id) => {
  if (id.startsWith('JOB-')) {
    return await Job.findOne({ customId: id });
  }
  return (await Job.findOne({ customId: id })) || (await Job.findById(id));
};

/**
 * 1. GET /api/jobs - Retrieve all job postings with multi-criteria filtering & search
 */
exports.getAllJobs = async (req, res, next) => {
  try {
    const {
      search,
      department,
      workplaceType,
      jobType,
      experienceLevel,
      status,
      isFeatured,
      sort
    } = req.query;

    const filter = {};

    if (department && department !== 'ALL') {
      filter.department = department;
    }
    if (workplaceType && workplaceType !== 'ALL') {
      filter.workplaceType = workplaceType;
    }
    if (jobType && jobType !== 'ALL') {
      filter.jobType = jobType;
    }
    if (experienceLevel && experienceLevel !== 'ALL') {
      filter.experienceLevel = experienceLevel;
    }
    if (status && status !== 'ALL') {
      filter.status = status;
    }
    if (isFeatured !== undefined) {
      filter.isFeatured = isFeatured === 'true';
    }

    // Search across Title, Company, Location, Skills, Description
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
        { skillsRequired: searchRegex },
        { description: searchRegex },
        { customId: searchRegex }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'salary-desc') sortOption = { salaryMax: -1 };
    if (sort === 'salary-asc') sortOption = { salaryMin: 1 };
    if (sort === 'applicants-desc') sortOption = { applicantsCount: -1 };

    const jobs = await Job.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. GET /api/jobs/stats - Get Live Hiring KPIs
 */
exports.getJobStats = async (req, res, next) => {
  try {
    const total = await Job.countDocuments();
    const active = await Job.countDocuments({ status: 'Active' });
    const interviewing = await Job.countDocuments({ status: 'Interviewing' });
    const filled = await Job.countDocuments({ status: 'Filled' });
    const archived = await Job.countDocuments({ status: 'Archived' });
    const remoteRoles = await Job.countDocuments({ workplaceType: 'Remote' });

    // Aggregate applicants
    const applicantsAgg = await Job.aggregate([
      { $group: { _id: null, totalApplicants: { $sum: '$applicantsCount' } } }
    ]);
    const totalApplicants = applicantsAgg.length > 0 ? applicantsAgg[0].totalApplicants : 0;

    // Aggregate by department
    const departmentBreakdown = await Job.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        active,
        interviewing,
        filled,
        archived,
        remoteRoles,
        totalApplicants,
        departmentBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. GET /api/jobs/:id - Get single job details
 */
exports.getJobById = async (req, res, next) => {
  try {
    const job = await findJobByIdOrCustomId(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: `Job opening with ID '${req.params.id}' was not found in MongoDB.`
      });
    }

    res.status(200).json({
      success: true,
      data: job
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. POST /api/jobs - Post a new job opening
 */
exports.createJob = async (req, res, next) => {
  try {
    const jobData = { ...req.body };

    // Format skills array if sent as string
    if (typeof jobData.skillsRequired === 'string') {
      jobData.skillsRequired = jobData.skillsRequired
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const newJob = await Job.create(jobData);

    res.status(201).json({
      success: true,
      message: 'Job opening posted successfully in MongoDB!',
      data: newJob
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. PUT /api/jobs/:id - Update an existing job opening
 */
exports.updateJob = async (req, res, next) => {
  try {
    const updateData = { ...req.body };

    if (typeof updateData.skillsRequired === 'string') {
      updateData.skillsRequired = updateData.skillsRequired
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    let job = await findJobByIdOrCustomId(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: `Job opening '${req.params.id}' not found.`
      });
    }

    job = await Job.findByIdAndUpdate(job._id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: `Job '${job.customId}' for ${job.title} at ${job.company} updated successfully!`,
      data: job
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 6. PATCH /api/jobs/:id/status - Quick patch status
 */
exports.updateJobStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Active', 'Interviewing', 'Filled', 'Archived'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    let job = await findJobByIdOrCustomId(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: `Job opening '${req.params.id}' not found.`
      });
    }

    job.status = status;
    await job.save();

    res.status(200).json({
      success: true,
      message: `Job status updated to '${status}' successfully!`,
      data: job
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 7. DELETE /api/jobs/:id - Delete a job opening
 */
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await findJobByIdOrCustomId(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: `Job opening '${req.params.id}' not found.`
      });
    }

    await Job.findByIdAndDelete(job._id);

    res.status(200).json({
      success: true,
      message: `Job '${job.customId}' (${job.title} at ${job.company}) was deleted from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 8. POST /api/jobs/seed - Seed demo tech job postings
 */
exports.seedData = async (req, res, next) => {
  try {
    await Job.deleteMany({});
    const seeded = await Job.insertMany(SEED_JOBS);

    res.status(201).json({
      success: true,
      message: 'Database successfully seeded with demo job postings!',
      count: seeded.length,
      data: seeded
    });
  } catch (error) {
    next(error);
  }
};
