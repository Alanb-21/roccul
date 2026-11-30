import { NOW, toEur } from '@/data/demo'
import { hireItems } from '@/data/hire'
import { jobById, jobs } from '@/data/jobs'
import type { HireItem, Job } from '@/data/types'

export const revenue = (j: Job) => j.contractValue + j.approvedVariations
export const margin = (j: Job) => ((revenue(j) - j.forecastFinalCost) / revenue(j)) * 100

export type Flag = 'Behind' | 'At risk' | 'On track'
export function flag(j: Job): Flag {
  if (j.daysVariance <= -5) return 'Behind'
  if (j.daysVariance < 0 || margin(j) < 8) return 'At risk'
  return 'On track'
}

export function flagReason(j: Job) {
  const parts: string[] = []
  if (j.daysVariance < 0) parts.push(`${Math.abs(j.daysVariance)} days behind`)
  if (margin(j) < 8) parts.push(`margin ${margin(j).toFixed(1)}%`)
  return parts.join(', ') || 'Programme and margin in line'
}

export function hireStats(h: HireItem) {
  const daysOn = h.startedDaysAgo
  const overdueDays = Math.max(0, h.startedDaysAgo - h.plannedDays)
  const daily = h.weeklyRate / 7
  const expectedOff = new Date(NOW)
  expectedOff.setDate(expectedOff.getDate() - h.startedDaysAgo + h.plannedDays)
  const started = new Date(NOW)
  started.setDate(started.getDate() - h.startedDaysAgo)
  return { daysOn, overdueDays, overdue: overdueDays > 0, costToDate: daily * daysOn, overdueCost: daily * overdueDays, expectedOff, started }
}

export const currencyOf = (h: HireItem) => jobById(h.jobId).currency

/** Totals for a set of jobs, in euro. */
export function portfolio(list: Job[] = jobs) {
  const rev = list.reduce((s, j) => s + toEur(revenue(j), j.currency), 0)
  const fc = list.reduce((s, j) => s + toEur(j.forecastFinalCost, j.currency), 0)
  const contract = list.reduce((s, j) => s + toEur(j.contractValue, j.currency), 0)
  const ctd = list.reduce((s, j) => s + toEur(j.costToDate, j.currency), 0)
  return { revenue: rev, forecast: fc, contract, costToDate: ctd, margin: ((rev - fc) / rev) * 100, behind: list.filter((j) => j.daysVariance < 0) }
}

export function hireOverdueTotal(items: HireItem[] = hireItems) {
  const od = items.filter((h) => hireStats(h).overdue)
  return { count: od.length, eur: od.reduce((s, h) => s + toEur(hireStats(h).overdueCost, currencyOf(h)), 0) }
}
