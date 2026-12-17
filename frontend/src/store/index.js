import { create } from 'zustand';
import { createCrewSlice } from './crewSlice.js';
import { createHospitalSlice } from './hospitalSlice.js';

export const useStore = create((set, get) => ({
  ...createCrewSlice(set, get),
  ...createHospitalSlice(set, get),
}));
