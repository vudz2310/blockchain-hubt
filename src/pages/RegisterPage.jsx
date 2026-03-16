import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Register from '../components/auth/Register';

const RegisterPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center">
        <Register />
      </main>
      <Footer />
    </div>
  );
};

export default RegisterPage;

