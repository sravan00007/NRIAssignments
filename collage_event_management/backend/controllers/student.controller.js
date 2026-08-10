// In-memory student dataset
let students = [
    { id: 1, name: "Rahul", email: "rahul@gmail.com", department: "CSE" }
];

// GET All Students (Supports optional query filtering if department param is provided)
exports.getStudents = (req, res) => {
    const { department } = req.query;
    if (department) {
        const filtered = students.filter(
            s => s.department && s.department.toLowerCase() === department.trim().toLowerCase()
        );
        if (filtered.length === 0) {
            return res.status(404).json({ success: false, message: "No Students Found for Given Department" });
        }
        return res.status(200).json({ success: true, data: filtered });
    }
    res.status(200).json({ success: true, data: students });
};

// GET Filter Students by Department (/api/students/filter?department=CSE)
exports.filterStudents = (req, res) => {
    const { department } = req.query;
    if (!department) {
        return res.status(400).json({ success: false, message: "Department query parameter is required" });
    }

    const filtered = students.filter(
        s => s.department && s.department.toLowerCase() === department.trim().toLowerCase()
    );

    if (filtered.length === 0) {
        return res.status(404).json({ success: false, message: "No Students Found in this Department" });
    }

    res.status(200).json({ success: true, data: filtered });
};

// GET Student by ID
exports.getStudentById = (req, res) => {
    const id = parseInt(req.params.id, 10);
    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({ success: false, message: "Student Not Found" });
    }

    res.status(200).json({ success: true, data: student });
};

// POST Create Student
exports.createStudent = (req, res) => {
    const { name, email, department } = req.body;
    const nextId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
    const student = { id: nextId, name, email, department };

    students.push(student);
    res.status(201).json({ success: true, message: "Student Created", data: student });
};

// PUT Update Student
exports.updateStudent = (req, res) => {
    const id = parseInt(req.params.id, 10);
    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({ success: false, message: "Student Not Found" });
    }

    if (req.body.name !== undefined) student.name = req.body.name;
    if (req.body.email !== undefined) student.email = req.body.email;
    if (req.body.department !== undefined) student.department = req.body.department;

    res.status(200).json({ success: true, message: "Student Updated", data: student });
};

// DELETE Student
exports.deleteStudent = (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({ success: false, message: "Student Not Found" });
    }

    students.splice(index, 1);
    res.status(200).json({ success: true, message: "Student Deleted" });
};
