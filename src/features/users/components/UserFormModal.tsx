import { useState, type SubmitEvent } from "react";
import {
  Shield,
  Mail,
  Phone,
  Briefcase,
  User as UserIcon,
  KeyRound,
} from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { Input, Select } from "@/components/forms";
import type {
  UserFormContentProps,
  UserFormModalProps,
  UserRole,
} from "@/types/users/user";
import { getDefaultDept, USER_ROLE_OPTIONS } from "../utils/user-utils";

const UserFormContent = ({
  userToEdit,
  onClose,
  onSave,
}: UserFormContentProps) => {
  const isEdit = Boolean(userToEdit);

  const [name, setName] = useState(userToEdit?.name || "");
  const [email, setEmail] = useState(userToEdit?.email || "");
  const [role, setRole] = useState<UserRole>(userToEdit?.role || "operasional");
  const [department, setDepartment] = useState(
    userToEdit?.department || getDefaultDept(userToEdit?.role || "operasional"),
  );
  const [phone, setPhone] = useState(userToEdit?.phone || "");
  const [status, setStatus] = useState<"Aktif" | "Nonaktif">(
    userToEdit?.status || "Aktif",
  );
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedName) {
      nextErrors.name = "Nama lengkap staf wajib diisi.";
    }
    if (!trimmedEmail) {
      nextErrors.email = "Alamat email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Format email tidak valid.";
    }
    if (!isEdit && !trimmedPassword) {
      nextErrors.password = "Kata sandi wajib diisi.";
    } else if (trimmedPassword.length > 0 && trimmedPassword.length < 8) {
      nextErrors.password = "Kata sandi minimal 8 karakter.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    onSave({
      name: trimmedName,
      email: trimmedEmail,
      role,
      department: department || getDefaultDept(role),
      phone: phone || "-",
      status,
      ...(trimmedPassword
        ? {
            password: trimmedPassword,
          }
        : {}),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      icon={Shield}
      title={isEdit ? "Edit Data Pengguna" : "Tambah Pengguna Baru"}
      description={
        isEdit
          ? `Mengubah hak akses & profil ID: ${userToEdit?.id}`
          : "Daftarkan akun staf baru untuk mengakses sistem ARMADA"
      }>
      <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4">
        {/* Nama Lengkap */}
        <Input
          label="Nama Lengkap Staf"
          required
          startIcon={UserIcon}
          placeholder="Contoh: Budi Santoso"
          value={name}
          error={fieldErrors.name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) {
              setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }
          }}
        />

        {/* Email & No HP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Alamat Email"
            type="email"
            required
            startIcon={Mail}
            placeholder="nama@gds.co.id"
            value={email}
            error={fieldErrors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />

          <Input
            label="No. WhatsApp / HP"
            startIcon={Phone}
            placeholder="Contoh: 0812-3456-7890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {/* Role & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Hak Akses (Role)"
            required
            startIcon={Shield}
            value={role}
            onChange={(e) => {
              const newRole = e.target.value as UserRole;
              setRole(newRole);
              setDepartment(getDefaultDept(newRole));
            }}
            options={USER_ROLE_OPTIONS}
          />

          <Select
            label="Status Akun"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value as "Aktif" | "Nonaktif")}
            options={[
              { label: "Aktif", value: "Aktif" },
              { label: "Nonaktif", value: "Nonaktif" },
            ]}
          />
        </div>

        {/* Divisi (Otomatis) */}
        <Input
          label="Divisi / Departemen Kerja"
          readOnly
          badgeText="Otomatis"
          startIcon={Briefcase}
          value={department}
          helperText="Divisi terisi otomatis mengikuti pilihan Hak Akses (Role) di atas."
        />

        {/* Password (dengan auto eye toggle) */}
        <Input
          label={
            isEdit
              ? "Password Baru (Kosongkan jika tidak diubah)"
              : "Kata Sandi (Password)"
          }
          type="password"
          required={!isEdit}
          minLength={!isEdit || password.trim().length > 0 ? 8 : undefined}
          startIcon={KeyRound}
          placeholder={isEdit ? "••••••••" : "Minimal 8 karakter"}
          value={password}
          error={fieldErrors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          helperText={
            !isEdit
              ? "Klik ikon mata untuk memastikan kata sandi sudah benar."
              : undefined
          }
        />

        {/* Footer Tombol */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary">
            {isEdit ? "Simpan Perubahan" : "Daftarkan Pengguna"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const UserFormModal = ({
  isOpen,
  userToEdit,
  onClose,
  onSave,
}: UserFormModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <UserFormContent
      key={userToEdit?.id || "new-user"}
      userToEdit={userToEdit}
      onClose={onClose}
      onSave={onSave}
    />
  );
};
