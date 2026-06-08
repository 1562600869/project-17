import React, { useState } from 'react';

interface GitHubRepoData {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  html_url: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const GitHubRepoCard: React.FC = () => {
  const [repoName, setRepoName] = useState('');
  const [repoData, setRepoData] = useState<GitHubRepoData | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchRepo = async () => {
    const trimmed = repoName.trim();
    if (!trimmed) return;

    setStatus('loading');
    setErrorMsg('');
    setRepoData(null);

    try {
      const res = await fetch(`https://api.github.com/repos/${trimmed}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`仓库 "${trimmed}" 不存在，请检查输入`);
        }
        throw new Error(`请求失败 (${res.status})`);
      }
      const data: GitHubRepoData = await res.json();
      setRepoData(data);
      setStatus('success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '网络错误，请稍后重试');
      setStatus('error');
    }
  };

  const formatStars = (count: number): string => {
    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
    return String(count);
  };

  const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>GitHub Repo Card</h1>

      <div style={styles.inputRow}>
        <input
          style={styles.input}
          type="text"
          placeholder="输入仓库名，如 facebook/react"
          value={repoName}
          onChange={(e) => setRepoName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchRepo()}
        />
        <button
          style={{ ...styles.button, opacity: status === 'loading' ? 0.6 : 1 }}
          onClick={fetchRepo}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? '加载中...' : '查询'}
        </button>
      </div>

      {/* 空状态 */}
      {status === 'idle' && (
        <div style={styles.placeholder}>
          <span style={{ fontSize: 48 }}>🔍</span>
          <p>输入 GitHub 仓库名称开始查询</p>
        </div>
      )}

      {/* 加载状态 */}
      {status === 'loading' && (
        <div style={styles.placeholder}>
          <div style={styles.spinner} />
          <p>正在获取仓库信息...</p>
        </div>
      )}

      {/* 错误状态 */}
      {status === 'error' && (
        <div style={{ ...styles.placeholder, color: '#dc3545' }}>
          <span style={{ fontSize: 48 }}>⚠️</span>
          <p>{errorMsg}</p>
        </div>
      )}

      {/* 成功状态 */}
      {status === 'success' && repoData && (
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <img src={repoData.owner.avatar_url} alt={repoData.owner.login} style={styles.avatar} />
            <div>
              <a href={repoData.html_url} target="_blank" rel="noopener noreferrer" style={styles.repoLink}>
                {repoData.full_name}
              </a>
              <p style={styles.desc}>{repoData.description || '暂无描述'}</p>
            </div>
          </div>

          <div style={styles.stats}>
            <div style={styles.stat}>
              <span style={styles.statIcon}>⭐</span>
              <span>{formatStars(repoData.stargazers_count)}</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statIcon}>🍴</span>
              <span>{formatStars(repoData.forks_count)}</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statIcon}>🔵</span>
              <span>{repoData.language || '未知'}</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statIcon}>📅</span>
              <span>{formatDate(repoData.updated_at)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 560,
    margin: '60px auto',
    padding: '0 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    marginBottom: 24,
    color: '#24292f',
  },
  inputRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    fontSize: 15,
    border: '1px solid #d0d7de',
    borderRadius: 6,
    outline: 'none',
  },
  button: {
    padding: '10px 20px',
    fontSize: 15,
    backgroundColor: '#2da44e',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 600,
  },
  placeholder: {
    textAlign: 'center',
    padding: '48px 0',
    color: '#57606a',
  },
  spinner: {
    width: 36,
    height: 36,
    margin: '0 auto 12px',
    border: '3px solid #e1e4e8',
    borderTopColor: '#2da44e',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  card: {
    border: '1px solid #d0d7de',
    borderRadius: 8,
    padding: 20,
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  cardHeader: {
    display: 'flex',
    gap: 14,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    flexShrink: 0,
  },
  repoLink: {
    fontSize: 17,
    fontWeight: 600,
    color: '#0969da',
    textDecoration: 'none',
  },
  desc: {
    margin: '6px 0 0',
    color: '#57606a',
    fontSize: 14,
    lineHeight: 1.5,
  },
  stats: {
    display: 'flex',
    gap: 20,
    marginTop: 16,
    paddingTop: 16,
    borderTop: '1px solid #e1e4e8',
    flexWrap: 'wrap',
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 14,
    color: '#57606a',
  },
  statIcon: {
    fontSize: 16,
  },
};

export default GitHubRepoCard;
