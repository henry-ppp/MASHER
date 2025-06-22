// stores/useTAApplicationStore.ts
import { create } from "zustand";

export const useTAApplicationStore = create((set) => ({
  formData: {},
  updateFormData: (data: any) => set((state) => ({
    formData: { ...state.formData, ...data }
  })),
}));
