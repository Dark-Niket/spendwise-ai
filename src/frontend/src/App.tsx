import { useState } from 'react';
import { AppShell } from './components/AppShell';

export function App() {
  const [isMockMode, setIsMockMode] = useState(false);

  return (
    <AppShell
      isMockMode={isMockMode}
      onToggleMockMode={() => setIsMockMode((prev) => !prev)}
      apiStatusLabel={isMockMode ? 'Mock Fixtures' : 'API Ready'}
    >
      <section className="card">
        <h2 className="section-title">Campaign Workspace</h2>
        <p className="section-subtitle">
          Frontend scaffold initialized. Campaign brief composer and plan workspace loading next.
        </p>
      </section>
    </AppShell>
  );
}

export default App;
