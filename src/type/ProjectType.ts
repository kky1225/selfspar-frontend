import type { UncheckedGroupRes } from './ScanType.ts'

// 환경 단계 하나의 배포 판정. 대상이 없는 단계는 로컬·운영은 no_targets, 스테이징은 unused다.
export type VerdictStatus = 'passed' | 'blocked' | 'no_targets' | 'unused'

export interface ProjectRes {
  id: number
  name: string
  description: string
  stack: string[]
  target_count: number
  // 단계마다 판정 결과만. 예: { local: 'blocked', staging: 'unused', prod: 'no_targets' }
  verdicts: Record<TargetEnvironment, VerdictStatus>
  created_at: string
}

export interface ProjectCreateReq {
  name: string
  description: string
  stack: string[]
}

// 400 응답: 칸 이름마다 오류 문구 목록. 예: { name: ['같은 이름의 프로젝트가 이미 있습니다.'] }
export type ProjectFieldErrors = Partial<Record<keyof ProjectCreateReq, string[]>>

export type TargetKind = 'repo' | 'domain' | 'api' | 'apk' | 'cloud'
export type TargetEnvironment = 'local' | 'staging' | 'prod'

export interface TargetRes {
  id: number
  name: string
  kind: TargetKind
  kind_label: string
  environment: TargetEnvironment
  environment_label: string
  // 종류마다 담긴 칸이 다르다. 예: 저장소는 { path }, API는 { base_url, token_location, ... }
  config: Record<string, string>
  account_count: number
  created_at: string
}

// 판정의 칸 하나(대상 × 모듈)의 가장 최근에 끝난 결과. 실행 중·취소된 실행은 결과로 치지 않는다.
export interface VerdictCellRes {
  target_id: number
  target_name: string
  module: string
  module_label: string
  // 결과가 없으면(점검 안 함) 번호들과 finished_at이 null이고 status가 'none'이다.
  run_id: number | null
  scan_id: number | null
  status: 'passed' | 'found' | 'failed' | 'none'
  status_label: string
  finished_at: string | null
  // 결과가 7일 지났다.
  stale: boolean
  // 최신 결과에서 확인하지 못한 규칙 묶음. 오탐·위험 수용으로 정한 규칙도 담기며, 판정에서만 빠진다.
  unchecked: UncheckedGroupRes[]
}

export interface StageVerdictRes {
  environment: TargetEnvironment
  environment_label: string
  status: VerdictStatus
  status_label: string
  // 불가 이유. 통과면 비어 있다.
  reasons: string[]
  // 배포를 막지는 않는 참고(낮음·정보 발견)
  warnings: string[]
  cells: VerdictCellRes[]
}

export interface ProjectDetailRes {
  id: number
  name: string
  description: string
  stack: string[]
  targets: TargetRes[]
  // 로컬, 스테이징, 운영 순서
  verdicts: StageVerdictRes[]
  created_at: string
}

export interface TargetCreateReq {
  name: string
  kind: TargetKind
  environment: TargetEnvironment
  config: Record<string, string>
}

// 400 응답. config 오류는 칸마다 나뉘어 온다. 예: { config: { path: ['/로 시작하는 ...'] } }
export interface TargetFieldErrors {
  name?: string[]
  kind?: string[]
  environment?: string[]
  config?: Record<string, string[]> | string[]
}

// 비밀번호는 서버가 돌려주지 않는다.
export interface TestAccountRes {
  id: number
  label: string
  username: string
  created_at: string
}

export interface TestAccountCreateReq {
  label: string
  username: string
  password: string
}

export type TestAccountFieldErrors = Partial<Record<keyof TestAccountCreateReq, string[]>> & { detail?: string }
