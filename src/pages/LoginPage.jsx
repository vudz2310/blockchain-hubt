import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Login from '../components/auth/Login';

const LoginPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center">
        <Login />
      </main>
      <Footer />
    </div>
  );
};

export default LoginPage;

