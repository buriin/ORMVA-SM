/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState, useEffect } from 'react';
import { 
  Eye, EyeOff, User, Lock, TreePine, Leaf, Shield, CheckCircle, Menu, X 
} from 'lucide-react';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';

// Bouton stylé professionnel
const Button = ({ children, variant = 'primary', className = '', onClick, disabled, ...props }) => {
  const baseClasses = 'px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus:ring-4 transform active:scale-95';
  const variants = {
    primary: 'bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 hover:from-green-700 hover:via-emerald-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl focus:ring-green-300 hover:-translate-y-0.5',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-300 focus:ring-gray-300',
    ghost: 'text-green-600 hover:text-green-700 hover:bg-green-50 focus:ring-green-300',
  };

  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed transform-none' : ''}`}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

// Input professionnel avec animations améliorées
const Input = ({ icon: Icon, type = 'text', placeholder, value, onChange, className = '', name, required, error, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const inputType = type === 'password' && showPassword ? 'text' : type;

  useEffect(() => {
    setHasValue(value && value.length > 0);
  }, [value]);

  return (
    <div className="relative group">
      <div className={`absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-0'}`} style={{ padding: '2px' }}>
        <div className={`bg-white rounded-xl h-full w-full ${error ? 'bg-red-50' : ''}`}></div>
      </div>
      <div className="relative">
        {Icon && (
          <Icon className={`absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
            error ? 'text-red-500' : 
            isFocused ? 'text-green-600' : 
            hasValue ? 'text-emerald-600' : 'text-gray-400'
          }`} />
        )}
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          name={name}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`relative w-full ${Icon ? 'pl-12' : 'pl-4'} ${type === 'password' ? 'pr-12' : 'pr-4'} py-4 border-2 ${
            error ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-green-500'
          } rounded-xl focus:outline-none transition-all duration-200 bg-white backdrop-blur-sm placeholder-gray-500 text-gray-800 text-lg ${className}`}
          {...props}
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={`absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors duration-200 focus:outline-none ${
              error ? 'text-red-400 hover:text-red-600' : 'text-gray-400 hover:text-green-600'
            }`}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
};

// Checkbox Remember Me amélioré
const Checkbox = ({ checked, onChange, label, className = '' }) => {
  return (
    <label className={`flex items-center cursor-pointer group ${className}`}>
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div className={`w-5 h-5 rounded-lg border-2 transition-all duration-200 flex items-center justify-center ${
          checked 
            ? 'bg-gradient-to-r from-green-600 to-emerald-600 border-green-600 shadow-lg' 
            : 'border-gray-300 group-hover:border-green-400 bg-white'
        }`}>
          {checked && (
            <CheckCircle className="w-3 h-3 text-white" strokeWidth={3} />
          )}
        </div>
      </div>
      <span className="ml-3 text-sm text-gray-700 group-hover:text-green-700 transition-colors duration-200 select-none font-medium">
        {label}
      </span>
    </label>
  );
};

// Card professionnelle avec effets améliorés
const Card = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-white/95 backdrop-blur-xl shadow-2xl border border-green-100/50 rounded-3xl p-10 relative overflow-hidden transition-all duration-300 ${className}`}
      {...props}
    >
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-green-600"></div>
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-green-100/30 to-emerald-100/30 rounded-full blur-2xl"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-emerald-100/30 to-green-100/30 rounded-full blur-2xl"></div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Formulaire de connexion professionnel
const LoginForm = ({ onSubmit, loading, errors }) => {
  const [formData, setFormData] = useState({
    identifiant: '',
    mot_de_passe: '',
    remember_me: false
  });

  // Charger les données sauvegardées au chargement
  useEffect(() => {
    const savedUser = localStorage.getItem('remember_user');
    if (savedUser) {
      setFormData(prev => ({
        ...prev,
        identifiant: savedUser,
        remember_me: true
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleCheckboxChange = (checked) => {
    setFormData({
      ...formData,
      remember_me: checked
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5">
        <Input
          icon={User}
          type="text"
          name="identifiant"
          placeholder="Nom d'utilisateur ou Email"
          value={formData.identifiant}
          onChange={handleChange}
          required
          error={errors?.identifiant}
        />

        <Input
          icon={Lock}
          type="password"
          name="mot_de_passe"
          placeholder="Mot de passe"
          value={formData.mot_de_passe}
          onChange={handleChange}
          required
          error={errors?.mot_de_passe}
        />
      </div>

      <div className="flex items-center justify-between">
        <Checkbox
          checked={formData.remember_me}
          onChange={handleCheckboxChange}
          label="Se souvenir de moi"
        />
      </div>

      <Button type="submit" className="w-full text-lg py-4" disabled={loading}>
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            Connexion en cours...
          </>
        ) : (
          <>
            <Shield className="h-5 w-5" />
            Se connecter
          </>
        )}
      </Button>
    </form>
  );
};

// Page de connexion principale professionnelle
const LoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Gérer le scroll pour la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Vérifier si l'utilisateur est déjà connecté au chargement
  useEffect(() => {
    const checkExistingAuth = () => {
      const token = localStorage.getItem('auth_token');
      const userData = localStorage.getItem('user_data');
      
      if (token && userData) {
        navigate('/dashboard', { replace: true });
      }
    };

    checkExistingAuth();
  }, [navigate]);

  const handleLogin = async (formData) => {
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      const response = await authService.login({
        identifiant: formData.identifiant,
        mot_de_passe: formData.mot_de_passe,
        remember_me: formData.remember_me
      });

      if (response.success) {
        // Gestion du remember me
        if (formData.remember_me) {
          localStorage.setItem('remember_user', formData.identifiant);
        } else {
          localStorage.removeItem('remember_user');
        }

        // Redirection après délai
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 100);

      } else {
        setError(response.message || 'Erreur lors de la connexion.');
      }
    } catch (err) {
      if (err.response) {
        if (err.response.status === 422) {
          const errors = err.response.data.errors;
          if (errors) {
            setFieldErrors(errors);
            setError('Veuillez corriger les erreurs dans le formulaire.');
          } else {
            setError(err.response.data.message || 'Erreur de validation');
          }
        } else if (err.response.status === 401) {
          setError('Identifiants incorrects. Veuillez vérifier votre nom d\'utilisateur et mot de passe.');
        } else {
          setError(err.response.data.message || 'Une erreur est survenue.');
        }
      } else if (err.request) {
        setError('Erreur de connexion au serveur. Veuillez vérifier votre connexion internet.');
      } else {
        setError('Erreur de configuration: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const goToHomepage = () => {
    window.location.href = '/';
  };

  // Navigation Component améliorée
  const Navigation = () => (
    <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/95 backdrop-blur-xl shadow-xl border-b border-green-100' 
        : 'bg-white/90 backdrop-blur-xl shadow-lg border-b border-green-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo amélioré */}
          <div className="flex items-center gap-3 group cursor-pointer" onClick={goToHomepage}>
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <TreePine className="h-6 w-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-lime-400 to-green-500 rounded-full flex items-center justify-center animate-pulse">
                <Leaf className="h-2 w-2 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                ORMVA Souss-Massa
              </h1>
              <p className="text-xs text-gray-600">
                Office Régional de Mise en Valeur Agricole
              </p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <a 
              href="/#fonctionnalites"
              className="font-medium text-gray-700 hover:text-green-600 transition-all duration-300 hover:scale-105"
            >
              Fonctionnalités
            </a>
            <a 
              href="/#apropos"
              className="font-medium text-gray-700 hover:text-green-600 transition-all duration-300 hover:scale-105"
            >
              À propos
            </a>
            <a 
              href="/#contact"
              className="font-medium text-gray-700 hover:text-green-600 transition-all duration-300 hover:scale-105"
            >
              Contact
            </a>
            <button 
              onClick={goToHomepage}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105"
            >
              Accueil
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-700 transition-colors duration-300"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu amélioré */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white/95 backdrop-blur-xl border-t border-gray-200 rounded-b-xl shadow-xl">
              <a 
                href="/#fonctionnalites"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                Fonctionnalités
              </a>
              <a 
                href="/#apropos"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                À propos
              </a>
              <a 
                href="/#contact"
                className="block px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </a>
              <button 
                onClick={goToHomepage}
                className="w-full mt-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300"
              >
                Accueil
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );

  // Footer amélioré
  const Footer = () => (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6 group cursor-pointer" onClick={goToHomepage}>
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <TreePine className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">ORMVA Souss-Massa</h3>
                <p className="text-gray-400 text-sm">Office Régional de Mise en Valeur Agricole</p>
              </div>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Solution digitale de référence pour la modernisation de l'agriculture dans 
              la région Souss-Massa. Innovation, durabilité et performance.
            </p>
            <div className="flex gap-4">
              {['facebook', 'twitter', 'linkedin', 'youtube'].map((social, index) => (
                <button 
                  key={social}
                  className="w-10 h-10 bg-gray-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors duration-300"
                >
                  <span className="text-sm font-bold">{social[0].toUpperCase()}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-green-400">Solutions</h4>
            <ul className="space-y-2">
              {[
                'Gestion des éleveurs',
                'Suivi du cheptel',
                'Coopératives',
                'Subventions IA',
                'Analytics avancées'
              ].map((item, index) => (
                <li key={index}>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors duration-200 text-sm">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-green-400">Contact</h4>
            <ul className="space-y-3 text-gray-300 text-sm">
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                ORMVA Souss-Massa, Agadir
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                contact@ormva-sm.ma
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                +212 528 84 65 21
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                Support 24/7 disponible
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2025 ORMVA Souss-Massa - Tous droits réservés
            </p>
            <div className="flex gap-6 text-sm">
              {['Politique de confidentialité', 'Conditions d\'utilisation', 'Cookies'].map((item, index) => (
                // eslint-disable-next-line jsx-a11y/anchor-is-valid
                <a 
                  key={index}
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
          <div className="text-center mt-4">
            <p className="text-gray-500 text-xs">
              Développé avec ❤️ pour une agriculture durable et intelligente
            </p>
          </div>
        </div>
      </div>
    </footer>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <div className="flex-grow pt-24 bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Décorations animées améliorées */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-green-200/20 to-emerald-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-gradient-to-r from-lime-200/20 to-green-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-gradient-to-r from-emerald-200/20 to-green-300/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse" style={{ animationDelay: '4s' }}></div>
          
          <div className="absolute top-20 left-20 w-3 h-3 bg-green-400/60 rounded-full animate-bounce opacity-60" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/3 right-20 w-4 h-4 bg-emerald-400/60 rounded-full animate-bounce opacity-60" style={{ animationDelay: '3s' }}></div>
          <div className="absolute bottom-20 left-1/4 w-2 h-2 bg-lime-400/60 rounded-full animate-bounce opacity-60" style={{ animationDelay: '5s' }}></div>
        </div>

        <div className="relative z-10 w-full max-w-lg">


          <Card className="transform hover:scale-105 transition-all duration-300">
            {/* En-tête avec logo professionnel */}
            <div className="text-center mb-10">
              <div className="flex justify-center mb-8">
                <div className="relative group">
                  <div className="w-24 h-24 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 rounded-3xl flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all duration-300 transform group-hover:rotate-3">
                    <TreePine className="h-12 w-12 text-white" />
                  </div>
                  <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-lime-400 to-green-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    <Leaf className="h-5 w-5 text-white" />
                  </div>
                  <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full opacity-60 animate-ping"></div>
                </div>
              </div>

              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-700 via-emerald-700 to-green-800 bg-clip-text text-transparent mb-3">
                ORMVA Souss-Massa
              </h1>
              <p className="text-gray-600 font-medium mb-2">
                Office Régional de Mise en Valeur Agricole
              </p>
              <p className="text-sm text-gray-500">
                Plateforme de Gestion Agricole Professionnelle
              </p>
              <div className="mt-4 w-20 h-1 bg-gradient-to-r from-green-500 to-emerald-500 mx-auto rounded-full"></div>
            </div>

            <LoginForm onSubmit={handleLogin} loading={loading} errors={fieldErrors} />

            {error && (
              <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 text-red-700 rounded-xl">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            <div className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center justify-center gap-3 text-sm text-gray-600">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="font-medium">Connexion sécurisée SSL</span>
              </div>
            </div>
          </Card>

          <div className="text-center mt-8 text-sm text-gray-500">
            <p>© 2025 ORMVA Souss-Massa - Tous droits réservés</p>
            <p className="mt-2 font-medium">Version 2.0 - Plateforme Professionnelle</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default LoginPage;