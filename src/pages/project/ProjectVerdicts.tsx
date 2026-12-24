import { Box, Chip, Link, Paper, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import type { StageVerdictRes, VerdictCellRes, VerdictStatus } from '../../type/ProjectType.ts'
import { formatDateTime } from '../../utils/scan.ts'
import { cellChipStyle, verdictChipStyle } from '../../utils/verdict.ts'
import UncheckedChip from '../scan/UncheckedChip.tsx'

interface Props {
  projectId: number
  verdicts: StageVerdictRes[]
  // 실행 중인 점검이 있다. 끝나면 판정이 바뀔 수 있다.
  scanActive: boolean
}

// 대상이 없는 단계에 보여 줄 설명
const EMPTY_STAGE_TEXT: Partial<Record<VerdictStatus, string>> = {
  no_targets: '등록한 대상이 없습니다.',
  unused: '등록한 대상이 없어 건너뜁니다.',
}

// 칸 하나: 대상 · 모듈, 최신 결과, 그 결과를 낸 점검 번호와 끝난 시각
function VerdictCell({ projectId, cell }: { projectId: number; cell: VerdictCellRes }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
      <Typography variant="body2">
        {cell.target_name} · {cell.module_label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        <Chip size="small" label={cell.status_label} {...cellChipStyle(cell.status)} />
        <UncheckedChip groups={cell.unchecked} title={`${cell.target_name} · ${cell.module_label}`} />
        {cell.scan_id !== null && (
          <Link
            component={RouterLink}
            to={`/projects/${projectId}/scans/${cell.scan_id}`}
            variant="body2"
            aria-label={`${cell.target_name} · ${cell.module_label} 결과, 점검 #${cell.scan_id}`}
          >
            #{cell.scan_id}
          </Link>
        )}
        {cell.finished_at && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {formatDateTime(cell.finished_at)}
          </Typography>
        )}
        {cell.stale && (
          <Typography variant="body2" sx={{ color: 'warning.main' }}>
            7일 지남
          </Typography>
        )}
      </Box>
    </Box>
  )
}

function StageCard({ projectId, verdict }: { projectId: number; verdict: StageVerdictRes }) {
  const emptyText = EMPTY_STAGE_TEXT[verdict.status]
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle1" component="h3">
          {verdict.environment_label}
        </Typography>
        <Chip size="small" label={verdict.status_label} {...verdictChipStyle(verdict.status)} />
      </Box>

      {emptyText && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {emptyText}
        </Typography>
      )}
      {verdict.status === 'passed' && (
        <Typography variant="body2" sx={{ color: 'success.main' }}>
          배포 조건을 모두 만족합니다.
        </Typography>
      )}
      {verdict.reasons.length > 0 && (
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {verdict.reasons.map((reason) => (
            <Typography key={reason} component="li" variant="body2" sx={{ color: 'error.main' }}>
              {reason}
            </Typography>
          ))}
        </Box>
      )}
      {verdict.warnings.map((warning) => (
        <Typography key={warning} variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
          {warning}
        </Typography>
      ))}

      {verdict.cells.length > 0 && (
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 1.5, pt: 1.5, display: 'grid', gap: 1 }}>
          {verdict.cells.map((cell) => (
            <VerdictCell key={`${cell.target_id}-${cell.module}`} projectId={projectId} cell={cell} />
          ))}
        </Box>
      )}
    </Paper>
  )
}

// 프로젝트 상세의 배포 판정 영역. 환경 단계마다 카드 하나.
export default function ProjectVerdicts({ projectId, verdicts, scanActive }: Props) {
  return (
    <Box>
      <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
        배포 판정
      </Typography>
      {/* 문구가 나타나고 사라질 때 화면 읽기 프로그램이 알려 주도록 영역은 항상 둔다. */}
      <Box role="status">
        {scanActive && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            점검이 실행 중입니다. 끝나면 판정을 다시 계산합니다.
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
        {verdicts.map((verdict) => (
          <StageCard key={verdict.environment} projectId={projectId} verdict={verdict} />
        ))}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
        수동 체크리스트는 아직 판정에 들어가지 않습니다.
      </Typography>
    </Box>
  )
}
