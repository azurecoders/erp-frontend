'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { Building2 } from 'lucide-react'

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', code: '', description: '', officePhone: '', officeEmail: '', location: '', head: '' })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [d, te] = await Promise.all([api.departments.list(), api.teachers.list()])
      setDepartments(d)
      setTeachers(te)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', description: '', officePhone: '', officeEmail: '', location: '', head: '' })
    setModal(true)
  }

  const openEdit = (d: any) => {
    setEditing(d)
    setForm({
      name: d.name, code: d.code, description: d.description || '',
      officePhone: d.officePhone || '', officeEmail: d.officeEmail || '',
      location: d.location || '',
      head: typeof d.head === 'object' ? d.head?._id || '' : d.head || '',
    })
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload: any = { ...form }
      if (!payload.head) delete payload.head
      if (editing) { await api.departments.update(editing._id, payload); t('Department updated') }
      else { await api.departments.create(payload); t('Department created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (d: any) => {
    if (!confirm(`Delete department "${d.name}"?`)) return
    try { await api.departments.delete(d._id); t('Department deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const columns = [
    { key: 'name', header: 'Name', render: (d: any) => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50"><Building2 className="h-4 w-4 text-purple-600" /></div>
        <span className="font-medium text-gray-900">{d.name}</span>
      </div>
    )},
    { key: 'code', header: 'Code' },
    { key: 'head', header: 'Head (HOD)', render: (d: any) => d.head ? `${d.head.personalInfo?.firstName || ''} ${d.head.personalInfo?.lastName || ''}`.trim() || '—' : '—' },
    { key: 'status', header: 'Status', render: (d: any) => <Badge variant={d.status === 'active' ? 'success' : 'default'}>{d.status}</Badge> },
    { key: 'actions', header: 'Actions', render: (d: any) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="sm" onClick={() => openEdit(d)} title="Edit">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => handleDelete(d)} title="Delete">
          <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Departments" subtitle="Manage academic departments" action={{ label: 'New Department', onClick: openCreate }} />
      <Table columns={columns} data={departments} loading={loading} onRowClick={openEdit} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Department' : 'New Department'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Department Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Science" />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="e.g. SCI" />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Office Phone" value={form.officePhone} onChange={(e) => setForm({ ...form, officePhone: e.target.value })} />
            <Input label="Office Email" type="email" value={form.officeEmail} onChange={(e) => setForm({ ...form, officeEmail: e.target.value })} />
          </div>
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Select label="Head (HOD)" options={teachers.map((t: any) => ({ value: t._id, label: `${t.personalInfo?.firstName || ''} ${t.personalInfo?.lastName || ''}`.trim() || t.employeeId }))} placeholder="Select teacher" value={form.head} onChange={(e) => setForm({ ...form, head: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
