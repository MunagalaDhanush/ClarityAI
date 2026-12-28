import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import { Theme } from '@astryxdesign/core/theme';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorScreen } from './components/ErrorScreen';
import { useTheme } from './hooks/useTheme';
import './styles/fonts.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/pages.css';
import './styles/plan.css';
import './styles/footer.css';
import './styles/companion.css';
import { theme as clarity } from './styles/theme';

function Root() {
  const { theme, toggle } = useTheme();
  return <Theme theme={clarity} mode={theme}><ErrorScreen><App theme={theme} onTheme={toggle} /></ErrorScreen></Theme>;
}
createRoot(document.getElementById('root')!).render(<Root />);
