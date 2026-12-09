import { useQuery } from "@tanstack/react-query";

export const useKelas = () =>
  useQuery({
    queryKey: ["kelas"],
    select: (res) => res?.data ?? [],
  });