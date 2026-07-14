'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { ClipboardList } from 'lucide-react'

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [c, s] = await Promise.all([api.classes.list(), api.attendance.stats()])
      setClasses(c)
      setStats(s)
      if (selectedClass && selectedDate) {
        const a = await api.attendance.class(selectedClass, selectedDate)
        setAttendance(a)
      } else {
        setAttendance([])
      }
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [selectedClass, selectedDate])

  useEffect(() => { fetchData() }, [fetchData])

  const columns = [
    { key: 'student', header: 'Student', render: (a: any) => a.student ? `${a.student.personalInfo?.firstName || ''} ${a.student.personalInfo?.lastName || ''}`.trim() || '—' : '—' },
    { key: 'admission', header: 'Admission #', render: (a: any) => a.student?.admissionNumber || '—' },
    { key: 'status', header: 'Status', render: (a: any) => {
      const map: Record<string, { variant: 'success' | 'danger' | 'warning' | 'info'; label: string }> = {
        present: { variant: 'success', label: 'Present' },
        absent: { variant: 'danger', label: 'Absent' },
        late: { variant: 'warning', label: 'Late' },
        leave: { variant: 'info', label: 'Leave' },
      }
      const s = map[a.status] || { variant: 'default' as const, label: a.status }
      return <Badge variant={s.variant}>{s.label}</Badge>
    }},
    { key: 'date', header: 'Date', render: (a: any) => new Date(a.date).toLocaleDateString() },
  ]

  return (
    <div>
      <PageHeader title="Attendance" subtitle="View and manage attendance records" />

      <div className="grid gap-4 sm:grid-cols-4 mb-8">
        <Card className="text-center"><p className="text-3xl font-bold text-emerald-600">{stats.present || 0}</p><p className="mt-1 text-sm text-gray-500">Present</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-red-600">{stats.absent || 0}</p><p className="mt-1 text-sm text-gray-500">Absent</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-amber-600">{stats.late || 0}</p><p className="mt-1 text-sm text-gray-500">Late</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-blue-600">{stats.leave || 0}</p><p className="mt-1 text-sm text-gray-500">Leave</p></Card>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="w-64">
          <Select
            label="Class"
            options={classes.map((c: any) => ({ value: c._id, label: c.name }))}
            placeholder="Select class"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Input label="Date" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>
      </div>

      <div className="rounded-xl bg-white border border-gray-200 p-4 mb-6">
        <p className="text-sm text-gray-500">
          {attendance.length > 0
            ? `Showing ${attendance.length} attendance records`
            : 'Select a class and date to view attendance'}
        </p>
      </div>

      <Table columns={columns} data={attendance} loading={loading && !!selectedClass} />

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
