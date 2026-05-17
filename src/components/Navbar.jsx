import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();

  const navStyle = {
    background: isDark ? '#0d1117' : '#1e3a5f',
    color: '#fff',
    borderBottom: isDark ? '1px solid #2d3748' : '1px solid #1a3354',
  };

  const btnStyle = {
    background: 'transparent',
    color: '#fff',
    borderColor: 'rgba(255,255,255,0.4)',
  };

  return (
    <nav className="navbar" style={navStyle}>
      <span className="navbar-title">📈 Open High Low Scanner</span>
      <button className="theme-btn" style={btnStyle} onClick={toggleTheme}>
        {isDark ? '☀ Light' : '☾ Dark'}
      </button>
    </nav>
  );
};

export default Navbar;
