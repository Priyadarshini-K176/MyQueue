import { Link } from "react-router-dom";
import "../styles/navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <h2 className="logo">My Queue</h2>

      <div className="nav-links">
        <Link to="/">Dashboard</Link>
        <Link to="/create">Create Job</Link>
        <Link to="/workers">Workers</Link>
        <Link to="/dlq">DLQ</Link>
      </div>
    </nav>
  );
}

export default Navbar;