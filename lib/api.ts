const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: 'Request failed' }))
    throw new ApiError(data.message || 'Request failed', res.status)
  }
  return res.json()
}

export const api = {
  // Academic Sessions
  sessions: {
    list: (params?: string) => request<any[]>(`/academic-sessions${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/academic-sessions/${id}`),
    create: (data: any) => request<any>('/academic-sessions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/academic-sessions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/academic-sessions/${id}`, { method: 'DELETE' }),
    setCurrent: (id: string) => request<any>(`/academic-sessions/${id}/current`, { method: 'PATCH' }),
    changeStatus: (id: string, status: string) => request<any>(`/academic-sessions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    complete: (id: string) => request<any>(`/academic-sessions/${id}/complete`, { method: 'PATCH' }),
    archive: (id: string) => request<any>(`/academic-sessions/${id}/archive`, { method: 'PATCH' }),
    stats: () => request<any>('/academic-sessions/stats'),
  },

  // Classes
  classes: {
    list: (params?: string) => request<any[]>(`/classes${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/classes/${id}`),
    create: (data: any) => request<any>('/classes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/classes/${id}`, { method: 'DELETE' }),
    assignTeacher: (id: string, teacherId: string) => request<any>(`/classes/${id}/teacher`, { method: 'PATCH', body: JSON.stringify({ teacherId }) }),
    removeTeacher: (id: string) => request<any>(`/classes/${id}/teacher`, { method: 'DELETE' }),
    changeStatus: (id: string, status: string) => request<any>(`/classes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    students: (id: string) => request<any[]>(`/classes/${id}/students`),
    capacity: (id: string) => request<any>(`/classes/${id}/capacity`),
    stats: () => request<any>('/classes/stats'),
  },

  // Departments
  departments: {
    list: (params?: string) => request<any[]>(`/departments${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/departments/${id}`),
    create: (data: any) => request<any>('/departments', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/departments/${id}`, { method: 'DELETE' }),
    assignHead: (id: string, teacherId: string) => request<any>(`/departments/${id}/head`, { method: 'PATCH', body: JSON.stringify({ teacherId }) }),
    removeHead: (id: string) => request<any>(`/departments/${id}/head`, { method: 'DELETE' }),
    changeStatus: (id: string, status: string) => request<any>(`/departments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    teachers: (id: string) => request<any[]>(`/departments/${id}/teachers`),
    subjects: (id: string) => request<any[]>(`/departments/${id}/subjects`),
    stats: () => request<any>('/departments/stats'),
  },

  // Subjects
  subjects: {
    list: (params?: string) => request<any[]>(`/subjects${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/subjects/${id}`),
    create: (data: any) => request<any>('/subjects', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/subjects/${id}`, { method: 'DELETE' }),
    assignDepartment: (id: string, departmentId: string) => request<any>(`/subjects/${id}/department`, { method: 'PATCH', body: JSON.stringify({ departmentId }) }),
    removeDepartment: (id: string) => request<any>(`/subjects/${id}/department`, { method: 'DELETE' }),
    changeStatus: (id: string, status: string) => request<any>(`/subjects/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    byDepartment: (departmentId: string) => request<any[]>(`/subjects/department/${departmentId}`),
    assignTeacher: (id: string, teacherId: string) => request<any>(`/subjects/${id}/teacher`, { method: 'PATCH', body: JSON.stringify({ teacherId }) }),
    stats: () => request<any>('/subjects/stats'),
  },

  // Teachers
  teachers: {
    list: (params?: string) => request<any[]>(`/teachers${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/teachers/${id}`),
    create: (data: any) => request<any>('/teachers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/teachers/${id}`, { method: 'DELETE' }),
    changeStatus: (id: string, status: string) => request<any>(`/teachers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    assignDepartment: (id: string, departmentId: string) => request<any>(`/teachers/${id}/department`, { method: 'PATCH', body: JSON.stringify({ departmentId }) }),
    assignSubjects: (id: string, subjectIds: string[]) => request<any>(`/teachers/${id}/subjects`, { method: 'PATCH', body: JSON.stringify({ subjectIds }) }),
    assignClasses: (id: string, classIds: string[]) => request<any>(`/teachers/${id}/classes`, { method: 'PATCH', body: JSON.stringify({ classIds }) }),
    workload: (id: string) => request<any>(`/teachers/${id}/workload`),
    stats: () => request<any>('/teachers/stats'),
  },

  // Students
  students: {
    list: (params?: string) => request<any>(`/students${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/students/${id}`),
    create: (data: any) => request<any>('/students', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/students/${id}`, { method: 'DELETE' }),
    changeStatus: (id: string, status: string) => request<any>(`/students/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    assignClass: (id: string, classId: string) => request<any>(`/students/${id}/assign-class`, { method: 'PATCH', body: JSON.stringify({ classId }) }),
    promote: (id: string, newClass: string, newSession: string) => request<any>(`/students/${id}/promote`, { method: 'PATCH', body: JSON.stringify({ newClass, newSession }) }),
    byClass: (classId: string) => request<any[]>(`/students/class/${classId}`),
    bySession: (sessionId: string) => request<any[]>(`/students/session/${sessionId}`),
    stats: () => request<any>('/students/stats'),
  },

  // Examinations
  examinations: {
    list: (params?: string) => request<any[]>(`/examinations${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/examinations/${id}`),
    create: (data: any) => request<any>('/examinations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/examinations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/examinations/${id}`, { method: 'DELETE' }),
    publish: (id: string) => request<any>(`/examinations/${id}/publish`, { method: 'PATCH' }),
    stats: () => request<any>('/examinations/stats'),
    enterResult: (data: any) => request<any>('/examinations/result', { method: 'POST', body: JSON.stringify(data) }),
    bulkResult: (results: any[]) => request<any>('/examinations/result/bulk', { method: 'POST', body: JSON.stringify({ results }) }),
    studentResults: (studentId: string) => request<any[]>(`/examinations/result/student/${studentId}`),
    examResults: (examId: string) => request<any[]>(`/examinations/result/exam/${examId}`),
  },

  // Fees
  fees: {
    structures: {
      list: () => request<any[]>('/fees/structure'),
      create: (data: any) => request<any>('/fees/structure', { method: 'POST', body: JSON.stringify(data) }),
      update: (id: string, data: any) => request<any>(`/fees/structure/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      delete: (id: string) => request<any>(`/fees/structure/${id}`, { method: 'DELETE' }),
    },
    invoices: {
      create: (data: any) => request<any>('/fees/invoice', { method: 'POST', body: JSON.stringify(data) }),
      student: (studentId: string) => request<any[]>(`/fees/invoice/student/${studentId}`),
    },
    payments: {
      create: (data: any) => request<any>('/fees/payment', { method: 'POST', body: JSON.stringify(data) }),
      history: (studentId: string) => request<any[]>(`/fees/payment/student/${studentId}`),
    },
    stats: () => request<any>('/fees/stats'),
  },

  // Attendance
  attendance: {
    mark: (data: any) => request<any>('/attendance', { method: 'POST', body: JSON.stringify(data) }),
    bulk: (data: any) => request<any>('/attendance/bulk', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    class: (classId: string, date: string) => request<any[]>(`/attendance/class?classId=${classId}&date=${date}`),
    delete: (id: string) => request<any>(`/attendance/admin/${id}`, { method: 'DELETE' }),
    stats: () => request<any>('/attendance/admin/stats'),
  },

  // Assignments
  assignments: {
    list: (params?: string) => request<any[]>(`/assignments/admin/all${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/assignments/${id}`),
    delete: (id: string) => request<any>(`/assignments/admin/${id}`, { method: 'DELETE' }),
    close: (id: string) => request<any>(`/assignments/admin/${id}/close`, { method: 'PATCH' }),
    stats: () => request<any>('/assignments/admin/stats'),
  },

  // Timetables
  timetables: {
    list: (params?: string) => request<any[]>(`/timetables${params ? `?${params}` : ''}`),
    get: (id: string) => request<any>(`/timetables/${id}`),
    create: (data: any) => request<any>('/timetables', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request<any>(`/timetables/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/timetables/${id}`, { method: 'DELETE' }),
    byClass: (classId: string) => request<any[]>(`/timetables/class/${classId}`),
    stats: () => request<any>('/timetables/stats'),
  },
}
