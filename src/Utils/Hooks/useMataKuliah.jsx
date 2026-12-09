import { useQuery } from "@tanstack/react-query";

export const useMataKuliah = () =>
  useQuery({
    queryKey: ["mata-kuliah"],
    select: (res) => res?.data ?? [],
  });