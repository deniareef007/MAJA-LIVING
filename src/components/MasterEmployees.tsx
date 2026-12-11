import React, { useMemo, useState } from 'react';
import { Employee, EmployeeDepartment, EmployeeStatus } from '../types';
import { formatIDR, formatDate } from '../utils/formatters';
import {
  Users,
  UserPlus,
  Search,
  Edit3,
  Trash2,
  Phone,
  Mail,
  Briefcase,
  Check,
  X,
  UserCheck,
  Hammer,
  Wallet,
} from 'lucide-react';

interface MasterEmployeesProps {
  employees: Employee[];
  onAddEmployee: (employee: Employee) => Promise<void> | void;
  onUpdateEmployee: (employee: Employee) => Promise<void> | void;
  onDeleteEmployee: (id: string) => Promise<void> | void;
}

const DEPARTMENTS: EmployeeDepartment[] = [
  'Workshop',
  'Lapangan & Pemasangan',
  'Desain & Estimasi',
  'Keuangan & Admin',
];

const STATUSES: EmployeeStatus[] = ['Aktif', 'Cuti', 'Nonaktif'];

export const MasterEmployees: React.FC<MasterEmployeesProps> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState<EmployeeDepartment>('Workshop');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dailyWage, setDailyWage] = useState(250000);
  const [status, setStatus] = useState<EmployeeStatus>('Aktif');
  const [joinDate, setJoinDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.code.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'ALL' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'ALL' || emp.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.status === 'Aktif');
    const workshopAndField = active.filter(
      (e) => e.department === 'Workshop' || e.department === 'Lapangan & Pemasangan'
    );
    const totalDailyWage = active.reduce((sum, e) => sum + (e.dailyWage || 0), 0);
    return {
      total: employees.length,
      activeCount: active.length,
      productionCount: workshopAndField.length,
      totalDailyWage,
    };
  }, [employees]);

  const handleOpenModal = (emp?: Employee) => {
    if (emp) {
      setEditingEmployee(emp);
      setCode(emp.code);
      setName(emp.name);
      setPosition(emp.position);
      setDepartment(emp.department);
      setPhone(emp.phone);
      setEmail(emp.email);
      setDailyWage(emp.dailyWage);
      setStatus(emp.status);
      setJoinDate(emp.joinDate || new Date().toISOString().split('T')[0]);
      setNotes(emp.notes || '');
    } else {
      setEditingEmployee(null);
      setCode(`KRY-${String(employees.length + 1).padStart(3, '0')}`);
      setName('');
      setPosition('Tukang Kayu / Pengawas');
      setDepartment('Workshop');
      setPhone('');
      setEmail('');
      setDailyWage(250000);
      setStatus('Aktif');
      setJoinDate(new Date().toISOString().split('T')[0]);
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Employee = {
      id: editingEmployee ? editingEmployee.id : `emp-${Date.now()}`,
      code: code.trim() || `KRY-${String(employees.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      position: position.trim() || 'Staf Workshop',
      department,
      phone: phone.trim(),
      email: email.trim(),
      dailyWage: Number(dailyWage) || 0,
      status,
      joinDate,
      notes: notes.trim(),
    };

    if (editingEmployee) {
      await onUpdateEmployee(payload);
    } else {
      await onAddEmployee(payload);
    }
    setIsModalOpen(false);
  };

  const getStatusBadgeStyle = (st: EmployeeStatus) => {
    if (st === 'Aktif') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'Cuti') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Master Karyawan</h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Database pengawas workshop, tukang kayu, tim pemasangan lapangan, estimator, dan staf administrasi Maja Living.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center justify-center space-x-2 shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Karyawan</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Karyawan</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Karyawan Aktif</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.activeCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <UserCheck className="w-5 h-5 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Tim Workshop & Lapangan</p>
            <p className="text-2xl font-bold text-sky-600 mt-1">{stats.productionCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center">
            <Hammer className="w-5 h-5 text-sky-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Upah Harian (Aktif)</p>
            <p className="text-xl font-bold font-mono text-slate-900 mt-1">
              {formatIDR(stats.totalDailyWage)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIP/kode, jabatan, atau telepon..."
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">Semua Divisi</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">Semua Status</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Daftar Karyawan & Tenaga Ahli</h2>
          <span className="text-xs text-slate-500 font-medium">
            Menampilkan {filteredEmployees.length} dari {employees.length} Karyawan
          </span>
        </div>

        {filteredEmployees.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-500">Tidak ada data karyawan yang sesuai filter.</p>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Karyawan Baru</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                  <th className="py-4 px-6">Kode & Nama</th>
                  <th className="py-4 px-6">Jabatan & Divisi</th>
                  <th className="py-4 px-6">Kontak</th>
                  <th className="py-4 px-6">Upah Harian</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{emp.name}</div>
                      <div className="text-xs font-mono text-blue-600">{emp.code}</div>
                      {emp.joinDate && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Gabung: {formatDate(emp.joinDate)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-800 flex items-center space-x-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{emp.position}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{emp.department}</div>
                      {emp.notes && (
                        <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                          {emp.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600 space-y-1">
                      {emp.phone && (
                        <div className="flex items-center space-x-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono">{emp.phone}</span>
                        </div>
                      )}
                      {emp.email && (
                        <div className="flex items-center space-x-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{emp.email}</span>
                        </div>
                      )}
                      {!emp.phone && !emp.email && <span className="text-slate-400">-</span>}
                    </td>
                    <td className="py-4 px-6 font-mono font-semibold text-slate-900">
                      {formatIDR(emp.dailyWage)}
                      <span className="text-[11px] font-sans font-normal text-slate-400"> / hari</span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-lg border font-semibold ${getStatusBadgeStyle(
                          emp.status
                        )}`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {confirmDeleteId === emp.id ? (
                        <div className="inline-flex items-center space-x-1.5">
                          <button
                            onClick={async () => {
                              await onDeleteEmployee(emp.id);
                              setConfirmDeleteId(null);
                            }}
                            title="Konfirmasi Hapus"
                            className="p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            title="Batal"
                            className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center space-x-1">
                          <button
                            onClick={() => handleOpenModal(emp)}
                            className="p-2 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                            title="Edit Karyawan"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(emp.id)}
                            className="p-2 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Hapus Karyawan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-900">
                {editingEmployee ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode / NIP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    placeholder="KRY-001"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="Contoh: Pak Made Suardana"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jabatan / Keahlian
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="Contoh: Kepala Workshop, Tukang Finishing"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Divisi / Departemen
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as EmployeeDepartment)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Telepon / WhatsApp
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-600"
                    placeholder="0812XXXXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                    placeholder="nama@majaliving.id"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Upah Harian (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={dailyWage}
                    onChange={(e) => setDailyWage(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Kerja
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Bergabung
                  </label>
                  <input
                    type="date"
                    value={joinDate}
                    onChange={(e) => setJoinDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Keahlian / Penugasan
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
                  placeholder="Contoh: Spesialis kusen jati, finishing cat duco, atau koordinator pemasangan proyek luar kota..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-md cursor-pointer"
                >
                  {editingEmployee ? 'Simpan Perubahan' : 'Simpan Karyawan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
