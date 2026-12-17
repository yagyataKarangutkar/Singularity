import { create } from 'zustand'
import { createCrewSlice } from './crewSlice.js'
import { createHospitalSlice } from './hospitalSlice.js'

export const useStore = create((...args) => ({
  ...createCrewSlice(...args),
  ...createHospitalSlice(...args),
}))

export default useStore
