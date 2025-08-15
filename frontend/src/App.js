/*import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ProductSearch from './components/ProductSearch';
import GoogleLoginButton from './GoogleLoginButton';
import { GoogleOAuthProvider, GoogleLogin ,useGoogleLogin} from "@react-oauth/google";
import HomePage from './HomePage';
function App() {
   const GoogleAuthWrapper=()=>{
return(
  <GoogleOAuthProvider clientId="104041074711-krfvb3p7908jmc28sl1i3il8io663dc8.apps.googleusercontent.com">
    <GoogleLoginButton></GoogleLoginButton>
  </GoogleOAuthProvider>)
   }
  return (
   <Router>
        <Routes>
          <Route path="/" element={<ProductSearch/>} />
          <Route path="/Home" element={<HomePage/>} />
         
        </Routes>
      </Router>
  );
}

export default App;
*/
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { GoogleOAuthProvider } from "@react-oauth/google";
import HomePage from './HomePage';
import ProductSearch from './components/ProductSearch';
import './App.css';

function App() {
  return (
    <GoogleOAuthProvider clientId="104041074711-krfvb3p7908jmc28sl1i3il8io663dc8.apps.googleusercontent.com">
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<ProductSearch />} />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;