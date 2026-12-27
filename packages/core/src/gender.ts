export const GENDERS = ['der', 'die', 'das'] as const

export type Gender = typeof GENDERS[number]
