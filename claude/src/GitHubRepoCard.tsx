import { useState, useCallback } from 'react'

interface RepoData {
  full_name: string
  description: string | null
  stargazers_count: number
  language: string | null
  html_url: string
  forks_count: number
  open_issues_count: number
}

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function GitHubRepoCard() {
  const [input, setInput] = useState('')
  const [repo, setRepo] = useState<RepoData | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  const fetchRepo = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed) return

    setStatus('loading')
    setError('')
    setRepo(null)

    try {
      const res = await fetch(`https://api.github.com/repos/${trimmed}`)
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`仓库 "${trimmed}" 不存在`)
        }
        throw new Error(`请求失败 (${res.status})`)
      }
      const data: RepoData = await res.json()
      setRepo(data)
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
      setStatus('error')
    }
  }, [input])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') fetchRepo()
  }

  return (
    <div style={styles.container}>
      <div style={styles.inputRow}>
        <input
          style={styles.input}
          type="text"
          placeholder="输入仓库名，如 facebook/react"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button style={styles.button} onClick={fetchRepo} disabled={status === 'loading'}>
          {status === 'loading' ? '加载中...' : '查询'}
        </button>
      </div>

      {status === 'loading' && <div style={styles.loading}>正在获取仓库信息...</div>}

      {status === 'error' && <div style={styles.error}>{error}</div>}

      {status === 'idle' && (
        <div style={styles.empty}>请输入 GitHub 仓库名称以查看信息</div>
      )}

      {status === 'success' && repo && (
        <div style={styles.card}>
          <h2 style={styles.repoName}>
            <a href={repo.html_url} target="_blank" rel="noopener noreferrer" style={styles.link}>
              {repo.full_name}
            </a>
          </h2>
          <p style={styles.description}>{repo.description || '暂无描述'}</p>
          <div style={styles.stats}>
            <span style={styles.stat}>⭐ {repo.stargazers_count.toLocaleString()}</span>
            {repo.language && <span style={styles.stat}>🟢 {repo.language}</span>}
            <span style={styles.stat}>🍴 {repo.forks_count.toLocaleString()}</span>
            <span style={styles.stat}>📋 {repo.open_issues_count.toLocaleString()} issues</span>
          </div>
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 520,
    margin: '40px auto',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  inputRow: {
    display: 'flex',
    gap: 8,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    fontSize: 16,
    border: '1px solid #d0d7de',
    borderRadius: 6,
    outline: 'none',
  },
  button: {
    padding: '10px 20px',
    fontSize: 16,
    backgroundColor: '#238636',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
  },
  loading: {
    textAlign: 'center' as const,
    padding: 24,
    color: '#666',
  },
  error: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#ffeef0',
    color: '#d1242f',
    borderRadius: 6,
    border: '1px solid #ffc1c7',
  },
  empty: {
    textAlign: 'center' as const,
    padding: 24,
    color: '#999',
  },
  card: {
    marginTop: 16,
    padding: 20,
    border: '1px solid #d0d7de',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  repoName: {
    margin: '0 0 8px',
    fontSize: 20,
  },
  link: {
    color: '#0969da',
    textDecoration: 'none',
  },
  description: {
    margin: '0 0 16px',
    color: '#555',
    lineHeight: 1.5,
  },
  stats: {
    display: 'flex',
    gap: 16,
    flexWrap: 'wrap' as const,
  },
  stat: {
    fontSize: 14,
    color: '#333',
  },
}
