import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  confirmDelete,
  confirmUpdate,
} from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";


import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";

import { mahasiswaList } from "@/Data/Dummy";
import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";

import {
  getAllMahasiswa,
  storeMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "@/Utils/Apis/MahasiswaApi";


const Mahasiswa = () => {
  const { user } = useAuthStateContext();
  const permissions = Array.isArray(user?.permission) ? user.permission : [];
  const canCreateMahasiswa = permissions.includes("mahasiswa.create");
  const canReadMahasiswa = permissions.includes("mahasiswa.read");

  // Hanya gunakan SATU deklarasi state untuk mahasiswa
  const [mahasiswa, setMahasiswa] = useState([]);
  
  // State untuk form dan modal
  const [form, setForm] = useState({ nim: "", nama: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !canReadMahasiswa) return;

    const timeoutId = setTimeout(() => {
      getAllMahasiswa().then((res) => setMahasiswa(res.data));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [user, canReadMahasiswa]);

  // Handler untuk menambah data
  const addMahasiswa = (newData) => {
    setMahasiswa([...mahasiswa, newData]);
  };
  
  // Handler untuk mengubah data
  const updateMahasiswa = (nim, newData) => {
    const updated = mahasiswa.map((mhs) => 
      mhs.nim === nim ? { ...mhs, ...newData } : mhs
    );
    setMahasiswa(updated);
  };
  
  // Handler untuk menghapus data
  const deleteMahasiswa = (nim) => {
    const filtered = mahasiswa.filter((mhs) => mhs.nim !== nim);
    setMahasiswa(filtered);
  };

  // Handler perubahan input form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handler saat form disubmit
  const handleSubmit = (e) => {
  e.preventDefault();
  if (!form.nim || !form.nama) {
    toastError("NIM dan Nama wajib diisi");
    return;
  }

  if (isEdit) {
    confirmUpdate(() => {
      // updateMahasiswa(form.nim, form);
      updateMahasiswa(form.id, form);
      toastSuccess("Data berhasil diperbarui");
      setForm({ nim: "", nama: "" });
      setIsEdit(false);
      setIsModalOpen(false);
    });
  } else {
    const exists = mahasiswa.find((m) => m.nim === form.nim);
    if (exists) {
      toastError("NIM sudah terdaftar!");
      return;
    }
    // addMahasiswa(form);
    storeMahasiswa(form);
    toastSuccess("Data berhasil ditambahkan");
    setForm({ nim: "", nama: "" });
    setIsModalOpen(false);
  }
};

  // Handler membuka modal tambah
  const openAddModal = () => {
    setIsModalOpen(true);
    setForm({ nim: "", nama: "" });
    setIsEdit(false);
  };

  // Handler membuka modal edit
  const handleEdit = (mhs) => {
    //setForm({ nim: mhs.nim, nama: mhs.nama });
    setForm({ id: mhs.id, nim: mhs.nim, nama: mhs.nama });
    setIsEdit(true);
    setIsModalOpen(true);
  };

  // Handler konfirmasi hapus
  const handleDelete = (nim) => {
      confirmDelete(() => {
      // deleteMahasiswa(nim);
      deleteMahasiswa(nim);
      toastSuccess("Data berhasil dihapus");
    });
  };

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Heading as="h2" className="mb-0 text-left">Daftar Mahasiswa</Heading>
          {canCreateMahasiswa && (
            <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>
          )}
        </div>

        {canReadMahasiswa && (
          <MahasiswaTable
            data={mahasiswa}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDetail={(id) => navigate(`/admin/mahasiswa/${id}`)}
          />
        )}
      </Card>
      
      {isModalOpen && (
        <MahasiswaModal
	      isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        onChange={handleChange}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        />
      )}
    </>
  );
};

export default Mahasiswa;