import GitHubRepoCard from './GitHubRepoCard'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f6f8fa' }}>
      <h1 style={{ textAlign: 'center', paddingTop: 32, color: '#24292f' }}>
        GitHub Repo Card
      </h1>
      <GitHubRepoCard />
    </div>
  )
}
