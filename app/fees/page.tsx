'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { PiggyBank, DollarSign } from 'lucide-react'

export default function FeesPage() {
  const [structures, setStructures] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [view, setView] = useState<'structures' | 'invoices'>('structures')
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [form, setForm] = useState({ name: '', academicSession: '', frequency: 'monthly', components: [{ name: '', amount: '', type: 'tuition' }] })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [st, inv, s] = await Promise.all([
        api.fees.structures.list(),
        api.fees.invoices.student('').catch(() => []),
        api.fees.stats(),
      ])
      setStructures(st)
      setInvoices(inv)
      setStats(s)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const addComponent = () => {
    setForm({ ...form, components: [...form.components, { name: '', amount: '', type: 'tuition' }] })
  }

  const removeComponent = (i: number) => {
    setForm({ ...form, components: form.components.filter((_: any, idx: number) => idx !== i) })
  }

  const updateComponent = (i: number, field: string, value: string) => {
    const updated = [...form.components]
    updated[i] = { ...updated[i], [field]: value }
    setForm({ ...form, components: updated })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.fees.structures.create({
        ...form,
        components: form.components.map((c: any) => ({ ...c, amount: Number(c.amount) })),
      })
      t('Fee structure created')
      setModal(false)
      fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const structureColumns = [
    { key: 'name', header: 'Name', render: (s: any) => <span className="font-medium text-gray-900">{s.name}</span> },
    { key: 'frequency', header: 'Frequency', render: (s: any) => <Badge variant="info">{s.frequency}</Badge> },
    { key: 'totalAmount', header: 'Total', render: (s: any) => `PKR ${s.totalAmount?.toLocaleString() || 0}` },
    { key: 'status', header: 'Status', render: (s: any) => <Badge variant={s.status === 'active' ? 'success' : 'default'}>{s.status}</Badge> },
  ]

  const invoiceColumns = [
    { key: 'student', header: 'Student', render: (i: any) => i.student ? `${i.student.personalInfo?.firstName || ''} ${i.student.personalInfo?.lastName || ''}`.trim() || '—' : '—' },
    { key: 'totalAmount', header: 'Amount', render: (i: any) => `PKR ${i.totalAmount?.toLocaleString() || 0}` },
    { key: 'payableAmount', header: 'Payable', render: (i: any) => `PKR ${i.payableAmount?.toLocaleString() || 0}` },
    { key: 'status', header: 'Status', render: (i: any) => <Badge variant={i.status === 'paid' ? 'success' : i.status === 'partial' ? 'warning' : 'danger'}>{i.status}</Badge> },
  ]

  return (
    <div>
      <PageHeader title="Fees" subtitle="Manage fee structures and payments" action={{ label: 'New Structure', onClick: () => setModal(true) }} />

      <div className="grid gap-4 sm:grid-cols-4 mb-8">
        <Card className="text-center"><p className="text-3xl font-bold text-indigo-600">{stats.totalInvoices || 0}</p><p className="mt-1 text-sm text-gray-500">Total Invoices</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-emerald-600">{stats.paid || 0}</p><p className="mt-1 text-sm text-gray-500">Paid</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-red-600">{stats.unpaid || 0}</p><p className="mt-1 text-sm text-gray-500">Unpaid</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-emerald-600">{stats.revenue ? `PKR ${stats.revenue.toLocaleString()}` : 'PKR 0'}</p><p className="mt-1 text-sm text-gray-500">Revenue</p></Card>
      </div>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex gap-6">
          <button onClick={() => setView('structures')} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${view === 'structures' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Fee Structures</button>
          <button onClick={() => setView('invoices')} className={`pb-3 text-sm font-medium border-b-2 transition-colors ${view === 'invoices' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Invoices</button>
        </nav>
      </div>

      {view === 'structures' ? (
        <Table columns={structureColumns} data={structures} loading={loading} />
      ) : (
        <Table columns={invoiceColumns} data={invoices} loading={loading} />
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="New Fee Structure" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Structure Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Frequency" options={[
            { value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' },
            { value: 'half-yearly', label: 'Half Yearly' }, { value: 'yearly', label: 'Yearly' },
          ]} value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">Components</p>
              <Button variant="ghost" size="sm" type="button" onClick={addComponent}>+ Add</Button>
            </div>
            {form.components.map((comp: any, i: number) => (
              <div key={i} className="flex gap-2 items-start">
                <Input placeholder="Name" value={comp.name} onChange={(e) => updateComponent(i, 'name', e.target.value)} required />
                <Input placeholder="Amount" type="number" value={comp.amount} onChange={(e) => updateComponent(i, 'amount', e.target.value)} required />
                <Select options={[
                  { value: 'tuition', label: 'Tuition' }, { value: 'admission', label: 'Admission' },
                  { value: 'exam', label: 'Exam' }, { value: 'transport', label: 'Transport' },
                  { value: 'library', label: 'Library' }, { value: 'other', label: 'Other' },
                ]} value={comp.type} onChange={(e) => updateComponent(i, 'type', e.target.value)} />
                {form.components.length > 1 && (
                  <Button variant="ghost" size="sm" type="button" onClick={() => removeComponent(i)}>
                    <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </Button>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
