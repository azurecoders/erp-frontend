'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { Users, Phone, Mail } from 'lucide-react'

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [allClasses, setAllClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [detailModal, setDetailModal] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({
    employeeId: '', department: '', designation: '', qualification: '', salary: '',
    firstName: '', lastName: '', gender: 'male', dateOfBirth: '', phone: '', email: '',
    classes: [] as string[],
  })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [te, de, cl] = await Promise.all([api.teachers.list(), api.departments.list(), api.classes.list()])
      setTeachers(te)
      setDepartments(de)
      setAllClasses(cl)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ employeeId: '', department: '', designation: '', qualification: '', salary: '', firstName: '', lastName: '', gender: 'male', dateOfBirth: '', phone: '', email: '', classes: [] })
    setModal(true)
  }

  const openEdit = (t: any) => {
    setEditing(t)
    setForm({
      employeeId: t.employeeId,
      department: t.professional?.department?._id || '',
      designation: t.professional?.designation || '',
      qualification: t.professional?.qualification || '',
      salary: String(t.professional?.salary || ''),
      firstName: t.personalInfo?.firstName || '',
      lastName: t.personalInfo?.lastName || '',
      gender: t.personalInfo?.gender || 'male',
      dateOfBirth: t.personalInfo?.dateOfBirth?.split('T')[0] || '',
      phone: t.contact?.phone || '',
      email: t.email || '',
      classes: (t.professional?.classes || []).map((c: any) => typeof c === 'object' ? c._id : c),
    })
    setModal(true)
  }

  const toggleClass = (classId: string) => {
    setForm((prev) => ({
      ...prev,
      classes: prev.classes.includes(classId)
        ? prev.classes.filter((id) => id !== classId)
        : [...prev.classes, classId],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        employeeId: form.employeeId,
        personalInfo: { firstName: form.firstName, lastName: form.lastName, gender: form.gender, dateOfBirth: form.dateOfBirth },
        contact: { phone: form.phone },
        professional: {
          designation: form.designation,
          qualification: form.qualification,
          salary: Number(form.salary),
          department: form.department || undefined,
          classes: form.classes,
        },
      }
      if (editing) { await api.teachers.update(editing._id, payload); t('Teacher updated') }
      else { await api.teachers.create(payload); t('Teacher created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const viewDetail = async (teacher: any) => {
    try {
      const full = await api.teachers.get(teacher._id)
      setSelected(full)
      setDetailModal(true)
    } catch (err: any) { t(err.message, 'error') }
  }

  const statusVariant = (s: string) => {
    if (s === 'active') return 'success'
    if (s === 'on-leave') return 'warning'
    if (s === 'retired') return 'default'
    return 'danger'
  }

  const columns = [
    { key: 'name', header: 'Name', render: (t: any) => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-bold text-white">
          {t.personalInfo?.firstName?.[0]}{t.personalInfo?.lastName?.[0]}
        </div>
        <div>
          <span className="font-medium text-gray-900">{t.personalInfo?.firstName} {t.personalInfo?.lastName}</span>
          <p className="text-xs text-gray-400">{t.employeeId}</p>
        </div>
      </div>
    )},
    { key: 'professional', header: 'Department', render: (t: any) => t.professional?.department?.name || '—' },
    { key: 'professional', header: 'Designation', render: (t: any) => t.professional?.designation || '—' },
    { key: 'contact', header: 'Contact', render: (t: any) => (
      <div className="flex items-center gap-1 text-gray-500">
        <Phone className="h-3 w-3" />
        <span className="text-sm">{t.contact?.phone || '—'}</span>
      </div>
    )},
    { key: 'status', header: 'Status', render: (t: any) => <Badge variant={statusVariant(t.status)}>{t.status}</Badge> },
  ]

  return (
    <div>
      <PageHeader title="Teachers" subtitle="Manage teaching staff" action={{ label: 'Add Teacher', onClick: openCreate }} />
      <Table columns={columns} data={teachers} loading={loading} onRowClick={viewDetail} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Teacher' : 'Add Teacher'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Employee ID" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} required />
            <Input label="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Gender" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            <Select label="Department" options={departments.map((d: any) => ({ value: d._id, label: d.name }))} placeholder="Select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} required />
            <Input label="Salary" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Assigned Classes</label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto rounded-xl border border-gray-200 p-3">
              {allClasses.map((c: any) => (
                <label key={c._id} className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={form.classes.includes(c._id)}
                    onChange={() => toggleClass(c._id)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-gray-700">{c.name} ({c.code})</span>
                </label>
              ))}
              {allClasses.length === 0 && <p className="text-sm text-gray-400 col-span-2">No classes available</p>}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={detailModal} onClose={() => { setDetailModal(false); setSelected(null) }} title="Teacher Details" size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-xl font-bold text-white">
                {selected.personalInfo?.firstName?.[0]}{selected.personalInfo?.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selected.personalInfo?.firstName} {selected.personalInfo?.lastName}</h3>
                <p className="text-sm text-gray-500">{selected.employeeId} · {selected.professional?.designation}</p>
                <Badge variant={statusVariant(selected.status)} className="mt-1">{selected.status}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Email</span><p className="text-gray-900">{selected.contact?.phone || '—'}</p></div>
              <div><span className="text-gray-500">Department</span><p className="text-gray-900">{selected.professional?.department?.name || '—'}</p></div>
              <div><span className="text-gray-500">Qualification</span><p className="text-gray-900">{selected.professional?.qualification || '—'}</p></div>
              <div><span className="text-gray-500">Salary</span><p className="text-gray-900">{selected.professional?.salary || '—'}</p></div>
              <div><span className="text-gray-500">Gender</span><p className="text-gray-900">{selected.personalInfo?.gender || '—'}</p></div>
              <div><span className="text-gray-500">Joining Date</span><p className="text-gray-900">{selected.joiningDate ? new Date(selected.joiningDate).toLocaleDateString() : '—'}</p></div>
            </div>
            {selected.professional?.subjects?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Subjects</h4>
                <div className="flex flex-wrap gap-2">
                  {selected.professional.subjects.map((s: any) => <Badge key={s._id}>{s.name}</Badge>)}
                </div>
              </div>
            )}
            {selected.professional?.classes?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Classes</h4>
                <div className="flex flex-wrap gap-2">
                  {selected.professional.classes.map((c: any) => <Badge key={c._id} variant="info">{c.name}</Badge>)}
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
