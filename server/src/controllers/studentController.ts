import { Request, Response } from 'express';
import Student, { IStudent } from '../models/Student';
import { encrypt, decrypt } from '../utils/crypto';

const decryptStudentToLevel1 = (student: IStudent) => {
  return {
    _id: student._id,
    fullName: decrypt(student.fullName),
    email: decrypt(student.email),
    phoneNumber: decrypt(student.phoneNumber),
    dateOfBirth: decrypt(student.dateOfBirth),
    gender: decrypt(student.gender),
    address: decrypt(student.address),
    courseEnrolled: decrypt(student.courseEnrolled),
  };
};

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, email, phoneNumber, dateOfBirth, gender, address, courseEnrolled, password } = req.body;

    if (!fullName || !email || !phoneNumber || !dateOfBirth || !gender || !address || !courseEnrolled || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const level2Email = encrypt(email);
    
    const existingStudent = await Student.findOne({ email: level2Email });
    if (existingStudent) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const newStudent = new Student({
      fullName: encrypt(fullName),
      email: level2Email,
      phoneNumber: encrypt(phoneNumber),
      dateOfBirth: encrypt(dateOfBirth),
      gender: encrypt(gender),
      address: encrypt(address),
      courseEnrolled: encrypt(courseEnrolled),
      password: encrypt(password)
    });

    const savedStudent = await newStudent.save();
    return res.status(201).json({
      message: 'Student registered successfully',
      student: decryptStudentToLevel1(savedStudent)
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Server error during registration.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const level2Email = encrypt(email);
    const level2Password = encrypt(password);

    const student = await Student.findOne({ email: level2Email });
    if (!student) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    if (student.password !== level2Password) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    return res.status(200).json({
      message: 'Login successful',
      student: decryptStudentToLevel1(student)
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login.' });
  }
};

export const getStudents = async (req: Request, res: Response) => {
  try {
    const students = await Student.find();
    const level1Students = students.map(student => decryptStudentToLevel1(student));
    return res.status(200).json(level1Students);
  } catch (error) {
    console.error('Fetch students error:', error);
    return res.status(500).json({ error: 'Server error fetching students.' });
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { fullName, email, phoneNumber, dateOfBirth, gender, address, courseEnrolled, password } = req.body;

    const existingStudent = await Student.findById(id);
    if (!existingStudent) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    if (fullName) existingStudent.fullName = encrypt(fullName);
    if (email) existingStudent.email = encrypt(email);
    if (phoneNumber) existingStudent.phoneNumber = encrypt(phoneNumber);
    if (dateOfBirth) existingStudent.dateOfBirth = encrypt(dateOfBirth);
    if (gender) existingStudent.gender = encrypt(gender);
    if (address) existingStudent.address = encrypt(address);
    if (courseEnrolled) existingStudent.courseEnrolled = encrypt(courseEnrolled);
    if (password) existingStudent.password = encrypt(password);

    const updatedStudent = await existingStudent.save();
    return res.status(200).json({
      message: 'Student updated successfully',
      student: decryptStudentToLevel1(updatedStudent)
    });
  } catch (error) {
    console.error('Update student error:', error);
    return res.status(500).json({ error: 'Server error updating student.' });
  }
};

export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    return res.status(200).json({ message: 'Student deleted successfully.' });
  } catch (error) {
    console.error('Delete student error:', error);
    return res.status(500).json({ error: 'Server error deleting student.' });
  }
};
