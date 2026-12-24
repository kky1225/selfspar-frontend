import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import type { UncheckedGroupRes } from '../../type/ScanType.ts'

interface Props {
  groups: UncheckedGroupRes[]
  // 창 제목에 쓸 칸 이름. 예: 운영 웹 · 보안 헤더
  title: string
  // false면 눌러도 창을 열지 않는다(다시 점검할 칸을 고르는 중).
  clickable?: boolean
}

// '일부 확인 못 함' 표시. 칸의 결과 칩 옆에 붙고, 누르면 확인하지 못한 규칙과 원인, 고치는 방법을 보여 준다.
// 점검 결과 표와 배포 판정 카드에서 함께 쓴다.
export default function UncheckedChip({ groups, title, clickable = true }: Props) {
  const [open, setOpen] = useState(false)
  if (groups.length === 0) return null

  return (
    <>
      <Chip
        size="small"
        variant="outlined"
        color="warning"
        label="일부 확인 못 함"
        onClick={clickable ? () => setOpen(true) : undefined}
      />
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{title} · 확인하지 못한 규칙</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {groups.map((group) => (
              <Box key={group.reason}>
                {/* 원인 문구에는 긴 주소가 들어갈 수 있어서 아무 곳에서나 줄을 바꾼다. */}
                <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                  {group.message}
                </Typography>
                <Box component="ul" sx={{ my: 1, pl: 2.5 }}>
                  {group.rules.map((rule) => (
                    <Typography key={rule.id} component="li" variant="body2">
                      {rule.title} ({rule.severity_label})
                    </Typography>
                  ))}
                </Box>
                {group.hint && <Alert severity="info">{group.hint}</Alert>}
              </Box>
            ))}
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              확인하지 못한 규칙의 기존 발견은 해결됨으로 바뀌지 않습니다. 보통 이상 규칙을 확인하지 못하면 배포 판정이
              불가가 됩니다. 오탐·위험 수용으로 정한 규칙은 판정에서 뺍니다.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>닫기</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
