/**
 * Job Portal API Service
 * Connects to the Express & MongoDB backend (http://localhost:5004/api/jobs)
 * with automatic fallback to localStorage.
 */

const API_BASE_URL = 'http://localhost:5004/api/jobs';
const STORAGE_KEY = 'talentpulse_jobs_data';

export const DEPARTMENTS = [
  'Engineering',
  'Product & Design',
  'Data & AI',
  'Marketing',
  'Sales',
  'Operations',
  'Human Resources'
];

export const WORKPLACE_TYPES = ['Remote', 'Hybrid', 'On-Site'];

export const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];

export const EXPERIENCE_LEVELS = [
  'Entry-Level',
  'Mid-Level',
  'Senior',
  'Lead / Principal',
  'Executive'
];

// Initial mock job listings
const INITIAL_JOBS = [
  {
    id: 'JOB-1001',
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
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'JOB-1002',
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
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'JOB-1003',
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
    status: 'Interviewing',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'JOB-1004',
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
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'JOB-1005',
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
    status: 'Active',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

// LocalStorage helpers
const getStoredJobs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_JOBS));
      return INITIAL_JOBS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_JOBS;
  }
};

const saveJobs = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }
};

/**
 * Public REST Client
 */
export const api = {
  // Fetch all job postings
  async getJobs() {
    try {
      const response = await fetch(API_BASE_URL, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        saveJobs(json.data || []);
        return { data: json.data || [], success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Job Portal backend offline, using local storage cache.', e.message);
    }
    return { data: getStoredJobs(), success: true, source: 'local' };
  },

  // Fetch single job by ID
  async getJobById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const json = await response.json();
        return { data: json.data, success: true, source: 'mongodb' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, searching local storage.');
    }
    const list = getStoredJobs();
    const found = list.find((j) => j.id === id || j.customId === id);
    if (!found) throw new Error(`Job ${id} not found.`);
    return { data: found, success: true, source: 'local' };
  },

  // Create new job posting
  async createJob(jobData) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredJobs();
        saveJobs([json.data, ...current]);
        return { data: json.data, success: true, message: json.message || 'Job opening posted in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, saving locally.', e.message);
    }

    // Local fallback
    const current = getStoredJobs();
    const newJob = {
      ...jobData,
      id: `JOB-${Math.floor(1000 + Math.random() * 9000)}`,
      applicantsCount: Number(jobData.applicantsCount) || 0,
      salaryMin: Number(jobData.salaryMin) || 120000,
      salaryMax: Number(jobData.salaryMax) || 160000,
      skillsRequired: Array.isArray(jobData.skillsRequired)
        ? jobData.skillsRequired
        : (jobData.skillsRequired || '').split(',').map((s) => s.trim()).filter(Boolean),
      status: jobData.status || 'Active',
      createdAt: new Date().toISOString()
    };
    saveJobs([newJob, ...current]);
    return { data: newJob, success: true, message: 'Job opening posted successfully!' };
  },

  // Update existing job posting
  async updateJob(id, updatedFields) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        const current = getStoredJobs();
        const updated = current.map((j) => (j.id === id || j.customId === id ? json.data : j));
        saveJobs(updated);
        return { data: json.data, success: true, message: json.message || 'Updated in MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, updating locally.', e.message);
    }

    // Local fallback
    const current = getStoredJobs();
    const idx = current.findIndex((j) => j.id === id || j.customId === id);
    if (idx === -1) throw new Error(`Job ${id} not found.`);

    const formattedSkills = updatedFields.skillsRequired !== undefined
      ? Array.isArray(updatedFields.skillsRequired)
        ? updatedFields.skillsRequired
        : (updatedFields.skillsRequired || '').split(',').map((s) => s.trim()).filter(Boolean)
      : current[idx].skillsRequired;

    const updated = {
      ...current[idx],
      ...updatedFields,
      skillsRequired: formattedSkills,
      salaryMin: updatedFields.salaryMin !== undefined ? Number(updatedFields.salaryMin) : current[idx].salaryMin,
      salaryMax: updatedFields.salaryMax !== undefined ? Number(updatedFields.salaryMax) : current[idx].salaryMax,
      updatedAt: new Date().toISOString()
    };
    current[idx] = updated;
    saveJobs(current);
    return { data: updated, success: true, message: 'Job posting updated successfully!' };
  },

  // Delete job posting
  async deleteJob(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const current = getStoredJobs();
        saveJobs(current.filter((j) => j.id !== id && j.customId !== id));
        return { success: true, message: 'Deleted from MongoDB!' };
      }
    } catch (e) {
      console.warn('[API Client] Backend offline, deleting locally.', e.message);
    }

    // Local fallback
    const current = getStoredJobs();
    saveJobs(current.filter((j) => j.id !== id && j.customId !== id));
    return { success: true, message: 'Job opening removed successfully!' };
  },

  // Metadata accessors
  async getDepartments() {
    return { data: DEPARTMENTS, success: true };
  },
  async getWorkplaceTypes() {
    return { data: WORKPLACE_TYPES, success: true };
  },
  async getJobTypes() {
    return { data: JOB_TYPES, success: true };
  },
  async getExperienceLevels() {
    return { data: EXPERIENCE_LEVELS, success: true };
  },

  // Reset demo dataset
  async resetToDefault() {
    try {
      const response = await fetch(`${API_BASE_URL}/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const json = await response.json();
        saveJobs(json.data);
        return { data: json.data, success: true, message: 'Database reseeded with jobs!' };
      }
    } catch (e) {
      console.warn('[API Client] Seed offline, resetting locally.');
    }
    saveJobs(INITIAL_JOBS);
    return { data: INITIAL_JOBS, success: true, message: 'Demo job openings restored.' };
  }
};

export default api;
