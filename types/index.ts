export interface AcademicSession {
  _id: string
  name: string
  code: string
  startDate: string
  endDate: string
  admissionStartDate?: string
  admissionEndDate?: string
  isCurrent: boolean
  status: 'upcoming' | 'active' | 'completed' | 'archived'
  description?: string
  createdAt: string
}

export interface Class {
  _id: string
  name: string
  code: string
  description?: string
  academicSession: { _id: string; name: string } | string
  classTeacher?: { _id: string; personalInfo: { firstName: string; lastName: string }; employeeId: string } | string
  capacity: number
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Department {
  _id: string
  name: string
  code: string
  description?: string
  head?: { _id: string; personalInfo: { firstName: string; lastName: string }; employeeId: string }
  officePhone?: string
  officeEmail?: string
  location?: string
  status: 'active' | 'inactive'
}

export interface Subject {
  _id: string
  name: string
  code: string
  shortName?: string
  description?: string
  type: 'compulsory' | 'elective'
  creditHours: number
  passingMarks: number
  totalMarks: number
  department?: { _id: string; name: string; code: string }
  status: 'active' | 'inactive'
}

export interface Teacher {
  _id: string
  userId?: string
  employeeId: string
  joiningDate?: string
  employmentType: 'full-time' | 'part-time' | 'contract' | 'visiting'
  status: 'active' | 'on-leave' | 'retired' | 'terminated'
  personalInfo: {
    firstName: string
    middleName?: string
    lastName: string
    gender: 'male' | 'female' | 'other'
    dateOfBirth: string
    bloodGroup?: string
    nationality?: string
    religion?: string
    maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed'
    profileImage?: string
  }
  contact: {
    phone: string
    alternatePhone?: string
    emergencyPhone?: string
    address?: string
    city?: string
    province?: string
    country?: string
    postalCode?: string
  }
  professional: {
    designation: string
    department?: { _id: string; name: string }
    qualification: string
    specialization?: string[]
    experience: number
    salary: number
    subjects?: { _id: string; name: string }[]
    classes?: { _id: string; name: string }[]
  }
}

export interface Student {
  _id: string
  userId?: { _id: string; email: string; role: string }
  admissionNumber: string
  rollNumber: string
  class: { _id: string; name: string; code: string }
  session: { _id: string; name: string }
  admissionDate?: string
  status: 'active' | 'graduated' | 'suspended' | 'left'
  personalInfo: {
    firstName: string
    middleName?: string
    lastName: string
    gender: 'male' | 'female' | 'other'
    dateOfBirth: string
    bloodGroup?: string
    nationality?: string
    religion?: string
    profileImage?: string
  }
  guardian: {
    fatherName?: string
    fatherPhone?: string
    fatherOccupation?: string
    motherName?: string
    motherPhone?: string
    motherOccupation?: string
    guardianName?: string
    guardianRelation?: string
    guardianPhone?: string
    guardianEmail?: string
  }
  address: {
    currentAddress?: string
    permanentAddress?: string
    city?: string
    province?: string
    country?: string
    postalCode?: string
  }
  emergencyContact: {
    name?: string
    relationship?: string
    phone?: string
  }
}

export interface Examination {
  _id: string
  name: string
  code: string
  type: 'monthly' | 'mid-term' | 'final' | 'practical' | 'quiz' | 'assignment'
  academicSession: { _id: string; name: string }
  classes: { _id: string; name: string }[]
  startDate: string
  endDate: string
  description?: string
  status: 'draft' | 'published' | 'completed' | 'cancelled'
  isPublished: boolean
}

export interface FeeStructure {
  _id: string
  name: string
  academicSession: { _id: string; name: string }
  classes: { _id: string; name: string }[]
  components: { name: string; amount: number; type: string }[]
  totalAmount: number
  frequency: 'monthly' | 'quarterly' | 'half-yearly' | 'yearly'
  status: 'active' | 'inactive'
}

export interface Attendance {
  _id: string
  student: { _id: string; personalInfo: { firstName: string; lastName: string }; admissionNumber: string }
  class: { _id: string; name: string }
  date: string
  status: 'present' | 'absent' | 'late' | 'leave'
  remarks?: string
  markedBy?: { _id: string; personalInfo: { firstName: string; lastName: string } }
}

export interface Assignment {
  _id: string
  teacher: { _id: string; personalInfo: { firstName: string; lastName: string } }
  class: { _id: string; name: string }
  subject: { _id: string; name: string }
  session?: { _id: string; name: string }
  type: 'homework' | 'assignment' | 'project' | 'activity'
  title: string
  description: string
  dueDate: string
  totalMarks: number
  status: 'draft' | 'published' | 'closed'
  submissions?: any[]
}

export interface Timetable {
  _id: string
  class: { _id: string; name: string }
  subject: { _id: string; name: string; code: string }
  teacher: { _id: string; personalInfo: { firstName: string; lastName: string }; employeeId: string }
  day: string
  startTime: string
  endTime: string
  room?: string
  academicSession?: { _id: string; name: string }
}

export interface Stats {
  total: number
  active?: number
  [key: string]: number | undefined
}
