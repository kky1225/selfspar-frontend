import type { ChipProps } from '@mui/material'
import type { VerdictCellRes, VerdictStatus } from '../type/ProjectType.ts'

type ChipStyle = Pick<ChipProps, 'color' | 'variant'>

// 판정 이름. 목록 응답에는 값만 오고 이름이 없어서 화면에서 붙인다. 서버 scans/verdicts.py의 STATUS_LABELS와 같다.
export const VERDICT_LABELS: Record<VerdictStatus, string> = {
  passed: '통과',
  blocked: '불가',
  no_targets: '대상 없음',
  unused: '사용 안 함',
}

// 통과는 초록, 불가는 빨강, 대상이 없는 단계는 회색 테두리
export function verdictChipStyle(status: VerdictStatus): ChipStyle {
  switch (status) {
    case 'passed':
      return { color: 'success' }
    case 'blocked':
      return { color: 'error' }
    default:
      return { variant: 'outlined' }
  }
}

// 판정 칸의 결과 색. 점검 결과 화면(ScanDetail의 RunChip)과 같은 색이다.
export function cellChipStyle(status: VerdictCellRes['status']): ChipStyle {
  switch (status) {
    case 'passed':
      return { color: 'success' }
    case 'found':
      return { color: 'error' }
    case 'failed':
      return { color: 'warning' }
    default:
      return { variant: 'outlined' }
  }
}
