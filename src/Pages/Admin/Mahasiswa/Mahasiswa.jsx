import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import {confirmDelete,confirmUpdate,} from "@/Utils/Helpers/SwalHelpers";

import { toastError, toastSuccess } from "@/Utils/Helpers/ToastHelpers";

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
import { getAllMahasiswa, storeMahasiswa, updateMahasiswa, deleteMahasiswa } from "@/Utils/Apis/MahasiswaApi";
import { getAllKelas } from "@/Utils/Apis/KelasApi";
import { getAllMataKuliah } from "@/Utils/Apis/MataKuliahApi";

import {
  useMahasiswa,
  useStoreMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa
} from "@/Utils/Hooks/useMahasiswa";

const Mahasiswa = () => {
  const [kelas, setKelas] = useState([]);
  const [mataKuliah, setMataKuliah] = useState([]);
  
  const { user } = useAuthStateContext();
  const queryClient = useQueryClient();
  
  const { mutate: store } = useStoreMahasiswa();
  const { mutate: update } = useUpdateMahasiswa();
  const { mutate: remove } = useDeleteMahasiswa();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  useEffect(() => {
    // ...
    setTimeout(() => fetchData(), 500) // diganti ini karena akan digunakan fetch banyak
  }, []);

  const fetchData = async () => {
  const [resKelas, resMataKuliah] = await Promise.all([
    getAllKelas(),
    getAllMataKuliah(),
  ]);
  setKelas(resKelas.data);
  setMataKuliah(resMataKuliah.data);
};

    const {
    data: result = { data: [], total: 0 },
    isLoading: isLoadingMahasiswa,
  } = useMahasiswa({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const { data: mahasiswa = [] } = result;
  const totalCount = result.total;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  const fetchMahasiswa = async () => {
    await queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
  };

  const addMahasiswa = (newData) => {
    store(newData);
  };

  const [form, setForm] = useState({ nim: "", name: "", max_sks: 0 });
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === "max_sks" ? Number(value) : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nim || !form.name || !form.max_sks) {
      toastError("NIM, Nama, dan Max SKS wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        update({
          id: form.id,
          data: {
            nim: form.nim,
            name: form.name,
            max_sks: Number(form.max_sks),
          },
        });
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
      setForm({ nim: "", name: "", max_sks: 0 });
      setIsModalOpen(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const resetForm = () => {
    setForm({ nim: "", name: "", max_sks: 0 });
    setIsEdit(false);
    setIsModalOpen(false);
  };

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

  const openAddModal = () => {
    setIsModalOpen(true);
    setForm({ nim: "", name: "", max_sks: 0 });
    setIsEdit(false);
  }
  const openEditModal = (mhs) => {
  setForm({ id: mhs.id, nim: mhs.nim, name: mhs.name, max_sks: mhs.max_sks });
  // ...
};

  const handleEdit = (mhs) => {
    setForm({ id: mhs.id, nim: mhs.nim, name: mhs.name, max_sks: mhs.max_sks });
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      remove(id);
    });
  };
  const getTotalSks = (mhsId) => {
  return kelas
    .filter(k => k.mahasiswa_ids.includes(mhsId))
    .map(k => mataKuliah.find(mk => mk.id === k.mata_kuliah_id)?.sks || 0)
    .reduce((a, b) => a + b, 0);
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
            <div className="flex flex-wrap gap-2 mb-4">
        {/* Search */}
        <input
          type="text"
          placeholder="Cari nama/NIM..."
          className="border px-3 py-1 rounded flex-grow"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        {/* Sort By Field */}
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="border px-3 py-1 rounded"
        >
          <option value="name">Sort by Nama</option>
          <option value="nim">Sort by NIM</option>
          <option value="max_sks">Sort by Max SKS</option>
        </select>

        {/* Sort Order */}
        <select
          value={sortOrder}
          onChange={(e) => {
            setSortOrder(e.target.value);
            setPage(1);
          }}
          className="border px-3 py-1 rounded"
        >
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
        
        {/* Per Page */}
        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
          className="border px-3 py-1 rounded"
        >
          <option value={5}>5 / halaman</option>
          <option value={10}>10 / halaman</option>
          <option value={25}>25 / halaman</option>
        </select>
      </div>

      {user.permission.includes("mahasiswa.read") && (
        <>
          <MahasiswaTable
            data={mahasiswa}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDetail={(id) => navigate(`/admin/mahasiswa/${id}`)}
            isLoading={isLoadingMahasiswa}
            getTotalSks={getTotalSks}
          />
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Halaman {page} dari {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded bg-gray-900 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handlePrev}
                disabled={page === 1}
              >
                Prev
              </button>
              <button
                type="button"
                className="rounded bg-gray-900 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleNext}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </>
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