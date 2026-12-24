import type { FindingSeverity } from './FindingType.ts'
import type { TargetEnvironment, TargetKind } from './ProjectType.ts'

export type ScanStatus = 'queued' | 'running' | 'done' | 'cancelled'

export type ModuleRunStatus = 'queued' | 'running' | 'passed' | 'found' | 'failed' | 'cancelled'

// 프로젝트 상세의 최근 점검 목록 한 줄
export interface ScanSummaryRes {
  id: number
  // 재점검이면 다시 돌린 지난 점검 번호, 전체 점검이면 null
  source_scan: number | null
  status: ScanStatus
  status_label: string
  created_at: string
  finished_at: string | null
  run_count: number
  finished_run_count: number
  // 발견 건수 합계(칸 수가 아니다)
  finding_count: number
  failed_count: number
}

export interface ScanModuleRes {
  key: string
  label: string
}

export interface ScanTargetRes {
  id: number
  name: string
  kind: TargetKind
  kind_label: string
  environment: TargetEnvironment
  environment_label: string
  // 지금 이 대상에 해당하는 모듈 key 목록. 종류와 환경으로 정해지며 서버가 계산한다. 여기에 없는 모듈은 '해당 없음'이다.
  modules: string[]
}

// 칸에서 확인하지 못한 규칙 하나. 제목·심각도는 점검할 때의 값이다.
export interface UncheckedRuleRes {
  id: string
  title: string
  severity: FindingSeverity
  severity_label: string
}

// 확인하지 못한 규칙 묶음. 원인마다 하나다.
export interface UncheckedGroupRes {
  // 인증서 오류, 다른 주소로 넘어감, 오류 응답, https 응답 없음
  reason: 'certificate' | 'redirect' | 'error_response' | 'no_https'
  // 원인 한 줄
  message: string
  // 고치는 방법. 없으면 빈 문자열이다.
  hint: string
  rules: UncheckedRuleRes[]
}

// 모듈 실행 하나(결과 격자의 칸 하나). target은 대상 번호다.
export interface ModuleRunRes {
  id: number
  target: number
  module: string
  status: ModuleRunStatus
  status_label: string
  finding_count: number
  // 확인하지 못한 규칙 묶음. 모두 확인했거나 이 기능 전에 끝난 칸이면 빈 목록이다.
  unchecked: UncheckedGroupRes[]
  tool_version: string
  error_message: string
  started_at: string | null
  finished_at: string | null
}

export interface ScanDetailRes {
  id: number
  project: { id: number; name: string }
  source_scan: number | null
  status: ScanStatus
  status_label: string
  created_at: string
  finished_at: string | null
  modules: ScanModuleRes[]
  targets: ScanTargetRes[]
  runs: ModuleRunRes[]
}

// 재점검 요청. 지난 점검에서 다시 돌릴 칸(모듈 실행) 번호들
export interface RescanReq {
  source_scan: number
  run_ids: number[]
}
