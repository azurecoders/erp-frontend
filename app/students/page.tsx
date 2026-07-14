'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select as SelectUI, Badge, Modal, Toast, Card } from '@/components/ui'
import { Search } from 'lucide-react'

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [detailModal, setDetailModal] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [stats, setStats] = useState<any>({})
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [form, setForm] = useState({
    admissionNumber: '', rollNumber: '', classId: '', sessionId: '',
    firstName: '', lastName: '', gender: 'male', dateOfBirth: '',
    fatherName: '', fatherPhone: '', motherName: '', motherPhone: '',
    city: '',
  })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' })
      if (search) params.set('search', search)
      const [s, st] = await Promise.all([api.students.list(params.toString()), api.students.stats()])
      setStudents(s.students)
      setTotalPages(s.pagination?.pages || 1)
      setTotal(s.pagination?.total || 0)
      setStats(st)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = async () => {
    setForm({ admissionNumber: '', rollNumber: '', classId: '', sessionId: '', firstName: '', lastName: '', gender: 'male', dateOfBirth: '', fatherName: '', fatherPhone: '', motherName: '', motherPhone: '', city: '' })
    try {
      const [c, s] = await Promise.all([api.classes.list(), api.sessions.list()])
      setClasses(c)
      setSessions(s)
    } catch (_) {}
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.classId || !form.sessionId) {
      t('Please select both class and session', 'error')
      return
    }
    try {
      await api.students.create({
        admissionNumber: form.admissionNumber,
        rollNumber: form.rollNumber,
        class: form.classId,
        session: form.sessionId,
        personalInfo: { firstName: form.firstName, lastName: form.lastName, gender: form.gender, dateOfBirth: form.dateOfBirth },
        guardian: { fatherName: form.fatherName, fatherPhone: form.fatherPhone, motherName: form.motherName, motherPhone: form.motherPhone },
        address: { city: form.city },
      })
      t('Student created')
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const viewDetail = (student: any) => {
    setSelected(student)
    setDetailModal(true)
  }

  const columns = [
    { key: 'name', header: 'Name', render: (s: any) => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-xs font-bold text-white">
          {s.personalInfo?.firstName?.[0]}{s.personalInfo?.lastName?.[0]}
        </div>
        <div>
          <span className="font-medium text-gray-900">{s.personalInfo?.firstName} {s.personalInfo?.lastName}</span>
          <p className="text-xs text-gray-400">{s.admissionNumber}</p>
        </div>
      </div>
    )},
    { key: 'rollNumber', header: 'Roll #' },
    { key: 'class', header: 'Class', render: (s: any) => s.class?.name || '—' },
    { key: 'session', header: 'Session', render: (s: any) => s.session?.name || '—' },
    { key: 'status', header: 'Status', render: (s: any) => <Badge variant={s.status === 'active' ? 'success' : s.status === 'graduated' ? 'info' : 'warning'}>{s.status}</Badge> },
  ]

  return (
    <div>
      <PageHeader title="Students" subtitle="Manage student records" action={{ label: 'Add Student', onClick: openCreate }} />

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <Card className="text-center"><p className="text-3xl font-bold text-emerald-600">{stats.total || 0}</p><p className="mt-1 text-sm text-gray-500">Total Students</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-blue-600">{stats.active || 0}</p><p className="mt-1 text-sm text-gray-500">Active</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-purple-600">{stats.graduated || 0}</p><p className="mt-1 text-sm text-gray-500">Graduated</p></Card>
      </div>

      <div className="mb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="block w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-2.5 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            placeholder="Search students..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
      </div>

      <Table columns={columns} data={students} loading={loading} onRowClick={viewDetail} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <span>Showing {students.length} of {total} students</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Add Student" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Admission Number" value={form.admissionNumber} onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })} required />
            <Input label="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SelectUI label="Class *" options={classes.map((c: any) => ({ value: c._id, label: c.name }))} placeholder="Select class" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} required />
            <SelectUI label="Session *" options={sessions.map((s: any) => ({ value: s._id, label: s.name }))} placeholder="Select session" value={form.sessionId} onChange={(e) => setForm({ ...form, sessionId: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SelectUI label="Gender" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} required />
          </div>
          <hr className="border-gray-100" />
          <p className="text-sm font-medium text-gray-700">Guardian Information</p>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Father Name" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            <Input label="Father Phone" value={form.fatherPhone} onChange={(e) => setForm({ ...form, fatherPhone: e.target.value })} />
            <Input label="Mother Name" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
            <Input label="Mother Phone" value={form.motherPhone} onChange={(e) => setForm({ ...form, motherPhone: e.target.value })} />
          </div>
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={detailModal} onClose={() => { setDetailModal(false); setSelected(null) }} title="Student Details" size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-xl font-bold text-white">
                {selected.personalInfo?.firstName?.[0]}{selected.personalInfo?.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selected.personalInfo?.firstName} {selected.personalInfo?.lastName}</h3>
                <p className="text-sm text-gray-500">{selected.admissionNumber} · Roll #{selected.rollNumber}</p>
                <Badge variant={selected.status === 'active' ? 'success' : 'warning'} className="mt-1">{selected.status}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Class</span><p className="text-gray-900">{selected.class?.name || '—'}</p></div>
              <div><span className="text-gray-500">Session</span><p className="text-gray-900">{selected.session?.name || '—'}</p></div>
              <div><span className="text-gray-500">Gender</span><p className="text-gray-900">{selected.personalInfo?.gender || '—'}</p></div>
              <div><span className="text-gray-500">DOB</span><p className="text-gray-900">{selected.personalInfo?.dateOfBirth ? new Date(selected.personalInfo.dateOfBirth).toLocaleDateString() : '—'}</p></div>
            </div>
            {(selected.guardian?.fatherName || selected.guardian?.motherName) && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Guardian</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {selected.guardian.fatherName && <div><span className="text-gray-500">Father</span><p className="text-gray-900">{selected.guardian.fatherName} ({selected.guardian.fatherPhone})</p></div>}
                  {selected.guardian.motherName && <div><span className="text-gray-500">Mother</span><p className="text-gray-900">{selected.guardian.motherName} ({selected.guardian.motherPhone})</p></div>}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
