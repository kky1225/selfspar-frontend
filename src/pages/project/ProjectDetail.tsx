import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { fetchProject } from '../../api/project/ProjectApi.ts'
import type { ProjectDetailRes } from '../../type/ProjectType.ts'
import { formatDate } from '../../utils/formatDate.ts'
import { configLabel, configValueLabel, LOGIN_KINDS } from '../../utils/targetConfig.ts'
import ProjectScans from '../scan/ProjectScans.tsx'
import ProjectVerdicts from './ProjectVerdicts.tsx'

export default function ProjectDetail() {
  // 주소 /projects/:id 의 id 부분. 주소에서 꺼낸 값이라 글자다.
  const { id } = useParams()
  // null이면 아직 불러오는 중이다.
  const [project, setProject] = useState<ProjectDetailRes | null>(null)
  const [error, setError] = useState<string | null>(null)
  // 실행 중인 점검이 있는지. 아래 점검 영역이 알려 준다.
  const [scanActive, setScanActive] = useState(false)
  // 올리면 프로젝트를 다시 불러온다. 점검이 끝나 판정이 바뀌었을 때 쓴다.
  const [reloadCount, setReloadCount] = useState(0)
  // 다시 불러오기에 실패해서 보이는 판정이 점검 전 것이다.
  const [reloadFailed, setReloadFailed] = useState(false)

  useEffect(() => {
    if (!id) return
    let ignore = false
    // 다시 불러올 때는 로딩 표시 없이 지금 화면을 둔 채 응답이 오면 바꾼다.
    fetchProject(id)
      .then((data) => {
        if (ignore) return
        setProject(data)
        setReloadFailed(false)
      })
      .catch((e) => {
        if (ignore) return
        // 다시 불러오기에 실패하면 지금 보이는 내용은 두고, 판정이 점검 전 것이라고 알린다.
        if (reloadCount > 0) {
          setReloadFailed(true)
          return
        }
        if (axios.isAxiosError(e) && e.response?.status === 404) {
          setError('프로젝트를 찾을 수 없습니다.')
        } else {
          setError('프로젝트를 불러오지 못했습니다.')
        }
      })
    return () => {
      ignore = true
    }
  }, [id, reloadCount])

  const handleScanActiveChange = (active: boolean) => {
    setScanActive(active)
    // 실행 중이던 점검이 모두 끝났으면 새 결과로 판정을 다시 계산하도록 다시 불러온다.
    if (!active) setReloadCount((count) => count + 1)
  }

  if (error) {
    return (
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Alert severity="error">{error}</Alert>
        <Button component={RouterLink} to="/">
          목록으로
        </Button>
      </Stack>
    )
  }

  if (project === null) {
    return <CircularProgress />
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Button component={RouterLink} to="/" sx={{ mb: 1 }}>
          ← 목록으로
        </Button>
        <Typography variant="h5" component="h1">
          {project.name}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          등록일 {formatDate(project.created_at)}
        </Typography>
      </Box>

      {project.description && <Typography sx={{ whiteSpace: 'pre-line' }}>{project.description}</Typography>}

      {project.stack.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {project.stack.map((item) => (
            <Chip key={item} label={item} size="small" />
          ))}
        </Box>
      )}

      <Stack spacing={1}>
        {reloadFailed && (
          <Alert severity="warning">
            점검이 끝났지만 판정을 새로 불러오지 못했습니다. 아래 판정은 점검 전 결과입니다. 새로고침하세요.
          </Alert>
        )}
        <ProjectVerdicts projectId={project.id} verdicts={project.verdicts} scanActive={scanActive} />
      </Stack>

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" component="h2">
            점검 대상
          </Typography>
          <Button component={RouterLink} to={`/projects/${project.id}/targets/new`} variant="contained">
            대상 추가
          </Button>
        </Box>
        {project.targets.length === 0 ? (
          <Typography sx={{ color: 'text.secondary' }}>아직 등록한 점검 대상이 없습니다.</Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>이름</TableCell>
                  <TableCell>종류</TableCell>
                  <TableCell>환경</TableCell>
                  <TableCell>정보</TableCell>
                  <TableCell>테스트 계정</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {project.targets.map((target) => (
                  <TableRow key={target.id}>
                    <TableCell>{target.name}</TableCell>
                    <TableCell>{target.kind_label}</TableCell>
                    <TableCell>{target.environment_label}</TableCell>
                    <TableCell>
                      {Object.entries(target.config).map(([key, value]) => (
                        <Typography key={key} variant="body2" sx={{ wordBreak: 'break-all' }}>
                          {configLabel(key)}: {configValueLabel(key, value)}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {LOGIN_KINDS.includes(target.kind) ? (
                        <>
                          {target.account_count}개{' '}
                          <Link component={RouterLink} to={`/projects/${project.id}/targets/${target.id}/accounts`}>
                            관리
                          </Link>
                        </>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <ProjectScans projectId={project.id} onActiveChange={handleScanActiveChange} />
    </Stack>
  )
}
