import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import {confirmDelete,confirmUpdate,} from "@/Utils/Helpers/SwalHelpers";

import { toastSuccess } from "@/Utils/Helpers/ToastHelpers";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";

import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";

import { mahasiswaList } from "@/Data/Dummy";
import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";

import { useAuthStateContext } from "../../../Utils/Contexts/AuthContext";
import { useKelas } from "../../../Utils/Hooks/useKelas";
import { useMataKuliah } from "../../../Utils/Hooks/useMataKuliah";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  useMahasiswa,
  useStoreMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa
} from "@/Utils/Hooks/useMahasiswa";

const Mahasiswa = () => {
  
  const { user } = useAuthStateContext();
  //const [mahasiswa, setMahasiswa] = useState([]);

  const { data: mahasiswa = [] } = useMahasiswa();
  const { data: kelas = [] } = useKelas();
  const { data: mataKuliah = [] } = useMataKuliah();
  const { mutate: store } = useStoreMahasiswa();
  const { mutate: update } = useUpdateMahasiswa();
  const { mutate: remove } = useDeleteMahasiswa();

  const fetchMahasiswa = async () => {
    getAllMahasiswa().then((res) => setMahasiswa(res.data));
  };

  // useEffect(() => {
	//   setTimeout(() => fetchMahasiswa(), 500);
	// }, []);

  const addMahasiswa = (newData) => {
    setMahasiswa([...mahasiswa, newData]);
  };

  const [form, setForm] = useState({ nim: "", nama: "" });
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nim || !form.nama) {
      toastError("NIM dan Nama wajib diisi");
      return;
    }

    if (isEdit) {
    confirmUpdate(() => {
      update({ id: form.id, data: form });
      resetForm();
    });
    } else {
      const exists = mahasiswa.find((m) => m.nim === form.nim);
      if (exists) {
        toastError("NIM sudah terdaftar!");
        return;
      }
      store(form);
      resetForm();
      toastSuccess("Data berhasil ditambahkan");
      setForm({ nim: "", nama: "" });
      setIsModalOpen(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const openAddModal = () => {
    setIsModalOpen(true);
    setForm({ nim: "", nama: "" });
    setIsEdit(false);
  }

  const handleEdit = (mhs) => {
    setForm({ id: mhs.id, nim: mhs.nim, nama: mhs.nama });
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      remove(id);
    });
  };

  const navigate = useNavigate();

  return (
    <>
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left">Daftar Mahasiswa</Heading>
        {user.permission.includes("mahasiswa.create") && (
          <Button onClick={() => openAddModal()}>+ Tambah Mahasiswa</Button>
        )}
      </div>

      {user.permission.includes("mahasiswa.read") && (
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