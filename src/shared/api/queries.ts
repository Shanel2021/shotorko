import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { mockService } from './mock-service'
import type { ShotorkoService } from './service'
import type { NewCheckIn, PatientDetails } from './types'

const service: ShotorkoService = mockService

const keys = {
  patient: ['patient'] as const,
  checkIns: ['check-ins'] as const,
  familyNotes: ['family-notes'] as const,
  doctor: ['doctor'] as const,
  doctorPatients: ['doctor', 'patients'] as const,
  doctorPatient: (patientId: string) => ['doctor', 'patients', patientId] as const,
}

export function usePatient() {
  return useQuery({ queryKey: keys.patient, queryFn: service.getPatient })
}

export function useCheckIns() {
  return useQuery({ queryKey: keys.checkIns, queryFn: service.listCheckIns })
}

export function useFamilyNotes() {
  return useQuery({ queryKey: keys.familyNotes, queryFn: service.listNotesForFamily })
}

export function useSaveCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (checkIn: NewCheckIn) => service.saveCheckIn(checkIn),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.checkIns }),
  })
}

export function useSavePatient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: PatientDetails) => service.savePatient(details),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useLoadSamplePatient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => service.loadSamplePatient(),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDoctorAccount() {
  return useQuery({ queryKey: keys.doctor, queryFn: service.getDoctorAccount })
}

export function useSignInDoctor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => service.signInDoctor(email, password),
    onSuccess: (account) => queryClient.setQueryData(keys.doctor, account),
  })
}

export function useSignOutDoctor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => service.signOutDoctor(),
    onSuccess: () => {
      queryClient.setQueryData(keys.doctor, null)
      queryClient.removeQueries({ queryKey: keys.doctorPatients })
    },
  })
}

export function useDoctorPatients() {
  return useQuery({ queryKey: keys.doctorPatients, queryFn: service.listDoctorPatients })
}

export function useDoctorPatient(patientId: string) {
  return useQuery({ queryKey: keys.doctorPatient(patientId), queryFn: () => service.getDoctorPatient(patientId) })
}

export function useConfirmReferral(patientId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => service.confirmReferral(patientId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.doctorPatients }),
  })
}

export function useAddDoctorNote(patientId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => service.addDoctorNote(patientId, text),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.doctorPatients })
      void queryClient.invalidateQueries({ queryKey: keys.familyNotes })
    },
  })
}
