/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState, useEffect } from 'react';
import { 
  TreePine, 
  Leaf, 
  Users,  
  Shield, 
  BarChart3,
  Zap,
  CheckCircle,
  ArrowRight,
  Menu,
  X,
  Sprout,
  Globe,
  TrendingUp,
  Target,
  Database,
  CloudUpload,
  Phone,
  Mail,
  MapPin,
  Clock
} from 'lucide-react';

const HomePage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  // Gérer le scroll pour la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-rotate des features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Smooth scroll function
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  // Navigation Component améliorée
  const Navigation = () => (
    <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/95 backdrop-blur-xl shadow-xl border-b border-green-100' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo amélioré */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <TreePine className="h-6 w-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-lime-400 to-green-500 rounded-full flex items-center justify-center animate-pulse">
                <Leaf className="h-2 w-2 text-white" />
              </div>
            </div>
            <div>
              <h1 className={`text-xl font-bold transition-colors duration-300 ${
                isScrolled 
                  ? 'bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent' 
                  : 'text-white'
              }`}>
                ORMVA Souss-Massa
              </h1>
              <p className={`text-xs transition-colors duration-300 ${
                isScrolled ? 'text-gray-600' : 'text-green-100'
              }`}>
                Office Régional de Mise en Valeur Agricole
              </p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {[
              { id: 'fonctionnalites', label: 'Fonctionnalités' },
              { id: 'apropos', label: 'À propos' },
              { id: 'contact', label: 'Contact' }
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`font-medium transition-all duration-300 hover:scale-105 ${
                  isScrolled 
                    ? 'text-gray-700 hover:text-green-600' 
                    : 'text-white/90 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button 
              onClick={() => window.location.href = '/login'}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105"
            >
              Se connecter
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 transition-colors duration-300 ${
                isScrolled ? 'text-gray-700' : 'text-white'
              }`}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu amélioré */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white/95 backdrop-blur-xl border-t border-gray-200 rounded-b-xl shadow-xl">
              {[
                { id: 'fonctionnalites', label: 'Fonctionnalités' },
                { id: 'apropos', label: 'À propos' },
                { id: 'contact', label: 'Contact' }
              ].map((item) => (
                <button 
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left px-3 py-2 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                >
                  {item.label}
                </button>
              ))}
              <button 
                onClick={() => window.location.href = '/login'}
                className="w-full mt-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300"
              >
                Se connecter
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );

  // Hero Section améliorée
  const HeroSection = () => (
    <div className="relative min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-green-700 flex items-center justify-center overflow-hidden">
      {/* Video background effect */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-gradient-to-r from-lime-400/20 to-green-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-gradient-to-r from-emerald-400/20 to-green-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-pulse" style={{ animationDelay: '4s' }}></div>
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/10 rounded-full animate-bounce opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Révolutionnez la
              <span className="block bg-gradient-to-r from-lime-400 via-green-300 to-emerald-400 bg-clip-text text-transparent animate-pulse">
                Gestion Agricole
              </span>
            </h1>
            
            <p className="text-xl text-green-100 mb-8 leading-relaxed">
              Solution digitale complète pour la gestion intelligente des éleveurs, cheptels et 
              coopératives. Optimisez vos processus avec des outils modernes et l'analyse avancée.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
              <button 
                onClick={() => window.location.href = '/login'}
                className="group bg-gradient-to-r from-lime-500 via-green-500 to-emerald-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-lime-600 hover:via-green-600 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                <Shield className="h-5 w-5 group-hover:scale-110 transition-transform" />
                Démarrer Maintenant
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Trust indicators */}
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-white">15K+</div>
                <div className="text-sm text-green-200">Éleveurs Actifs</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">500K+</div>
                <div className="text-sm text-green-200">Animaux Suivis</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">99.9%</div>
                <div className="text-sm text-green-200">Uptime Garanti</div>
              </div>
            </div>
          </div>

          {/* Right Content - Interactive Dashboard Preview */}
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-xl shadow-2xl border border-white/20 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-lime-400 via-green-400 to-emerald-500"></div>
              
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-lime-400" />
                Tableau de Bord Intelligent
              </h3>
              
              <div className="space-y-4">
                {[
                  { icon: Users, title: "Gestion Centralisée", desc: "Interface unifiée pour tous vos besoins", color: "text-lime-400" },
                  { icon: Database, title: "Données en Temps Réel", desc: "Synchronisation automatique et instantanée", color: "text-green-400" },
                  { icon: Target, title: "Analytics Avancées", desc: "Rapports intelligents et analyses détaillées", color: "text-emerald-400" },
                  { icon: CloudUpload, title: "Cloud Sécurisé", desc: "Sauvegarde automatique et sécurité maximale", color: "text-green-300" }
                ].map((item, index) => (
                  <div 
                    key={index}
                    className={`flex items-start gap-3 transition-all duration-300 ${
                      activeFeature === index ? 'scale-105 bg-white/5 rounded-lg p-2 -m-2' : ''
                    }`}
                  >
                    <div className={`w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      activeFeature === index ? 'bg-white/20' : ''
                    }`}>
                      <item.icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{item.title}</h4>
                      <p className="text-green-100 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Progress indicators */}
              <div className="flex gap-2 mt-6">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i === activeFeature ? 'bg-lime-400 w-8' : 'bg-white/20 w-2'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -top-4 -right-4 bg-gradient-to-r from-lime-500 to-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl animate-bounce">
              ✨ Nouveau!
            </div>
            <div className="absolute -bottom-4 -left-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl">
              🔒 100% Sécurisé
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/60 animate-bounce">
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm">Découvrez plus</span>
          <ArrowRight className="h-4 w-4 rotate-90" />
        </div>
      </div>
    </div>
  );

  // Features Section améliorée
  const FeaturesSection = () => {
    const features = [
      {
        icon: Users,
        title: "Gestion Intelligente des Éleveurs",
        description: "Centralisation complète avec géolocalisation, historique détaillé et notifications automatiques pour un suivi optimal de vos éleveurs.",
        color: "from-green-500 to-green-600",
        benefits: ["Interface intuitive", "Géolocalisation GPS", "Historique complet"]
      },
      {
        icon: Sprout,
        title: "Monitoring Avancé du Cheptel",
        description: "Suivi intelligent avec reconnaissance automatique, analyses détaillées et alertes en temps réel pour optimiser la production agricole.",
        color: "from-emerald-500 to-emerald-600",
        benefits: ["Suivi automatisé", "Alertes temps réel", "Analyses détaillées"]
      },
      {
        icon: Globe,
        title: "Écosystème Coopératif",
        description: "Plateforme collaborative pour groupements avec outils de communication, partage de ressources et gestion collective optimisée.",
        color: "from-lime-500 to-lime-600",
        benefits: ["Collaboration", "Ressources partagées", "Communication"]
      },
      {
        icon: TrendingUp,
        title: "Financement Intelligent",
        description: "Système automatisé de gestion des subventions avec évaluation automatique d'éligibilité, processus dématérialisé et suivi en temps réel.",
        color: "from-green-600 to-emerald-600",
        benefits: ["Processus automatisé", "Évaluation automatique", "Suivi temps réel"]
      }
    ];

    return (
      <section id="fonctionnalites" className="py-20 bg-gradient-to-br from-gray-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold mb-6">
              <Zap className="h-4 w-4" />
              Fonctionnalités Avancées
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Technologies de Pointe pour une 
              <span className="block bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Agriculture Moderne
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez comment notre plateforme révolutionne la gestion agricole avec 
              des outils intelligents et l'automatisation avancée.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group bg-white rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 border border-green-100/50 hover:border-green-200 transform hover:-translate-y-3 relative overflow-hidden"
              >
                {/* Background gradient on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 to-emerald-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-green-700 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {feature.description}
                  </p>

                  <div className="space-y-2">
                    {feature.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-green-700">
                        <CheckCircle className="h-4 w-4" />
                        {benefit}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute top-4 right-4 bg-gradient-to-r from-lime-400 to-green-500 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Premium
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // Stats Section
  const StatsSection = () => {
    const stats = [
      { number: "15K+", label: "Éleveurs Enregistrés", icon: Users, trend: "+23%" },
      { number: "500K+", label: "Animaux Recensés", icon: Sprout, trend: "+18%" },
      { number: "750+", label: "Coopératives Actives", icon: Globe, trend: "+31%" },
      { number: "99.9%", label: "Satisfaction Utilisateurs", icon: CheckCircle, trend: "Excellent" }
    ];

    return (
      <section className="py-20 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Performance et Impact Mesurables
            </h2>
            <p className="text-xl text-green-100">
              Des résultats concrets qui transforment l'agriculture
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 group"
              >
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-8 w-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-green-100 font-medium mb-2">{stat.label}</div>
                <div className="text-lime-300 text-sm font-semibold">
                  📈 {stat.trend}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // About Section
  const AboutSection = () => (
    <section id="apropos" className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold mb-6">
              <Leaf className="h-4 w-4" />
              À propos de l'ORMVA Souss-Massa
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Innovation Agricole au Service du Développement Durable
            </h2>
            <p className="text-lg text-gray-700 mb-6 leading-relaxed">
              L'Office Régional de Mise en Valeur Agricole de Souss-Massa accompagne les éleveurs 
              et coopératives dans leur transformation digitale avec des solutions innovantes et durables.
            </p>
            <div className="space-y-4 mb-8">
              {[
                "Interface moderne et intuitive",
                "Analyses avancées et rapports détaillés",
                "Sécurité de niveau bancaire",
                "Support technique 24/7"
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700 font-medium">{item}</span>
                </div>
              ))}
            </div>
            <button 
              onClick={() => scrollToSection('contact')}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              <Phone className="h-4 w-4" />
              Nous Contacter
            </button>
          </div>
          
          <div className="relative">
            <div className="bg-white shadow-2xl rounded-2xl p-8 border border-green-100">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <h4 className="font-bold text-gray-900">Rapports Avancés</h4>
                  <p className="text-sm text-gray-600 mt-1">Analytics détaillées</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                  <h4 className="font-bold text-gray-900">Sécurité Max</h4>
                  <p className="text-sm text-gray-600 mt-1">Protection totale</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-lime-500 to-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <h4 className="font-bold text-gray-900">Ultra Rapide</h4>
                  <p className="text-sm text-gray-600 mt-1">Performance optimale</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <h4 className="font-bold text-gray-900">Support 24/7</h4>
                  <p className="text-sm text-gray-600 mt-1">Assistance continue</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  // CTA Section
  const CTASection = () => (
    <section className="py-20 bg-gradient-to-r from-green-900 via-emerald-900 to-green-800 relative overflow-hidden">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
          Prêt à Révolutionner votre Agriculture ?
        </h2>
        <p className="text-xl text-green-100 mb-8 leading-relaxed">
          Rejoignez plus de 15 000 professionnels qui font confiance à notre plateforme 
          pour optimiser leurs processus agricoles et améliorer leur productivité.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => window.location.href = '/login'}
            className="bg-gradient-to-r from-lime-500 to-green-500 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-lime-600 hover:to-green-600 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 inline-flex items-center justify-center gap-2"
          >
            <Shield className="h-5 w-5" />
            Commencer maintenant
            <ArrowRight className="h-5 w-5" />
          </button>
          <button 
            onClick={() => scrollToSection('contact')}
            className="border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-300 inline-flex items-center justify-center gap-2"
          >
            <Phone className="h-5 w-5" />
            Nous Contacter
          </button>
        </div>
      </div>
    </section>
  );

  // Footer amélioré
  const Footer = () => (
    <footer id="contact" className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6 group">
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
              la région Souss-Massa. Innovation, durabilité et performance au service des professionnels agricoles.
            </p>
            <div className="flex gap-4">
              {[
                { name: 'Facebook', icon: 'F' },
                { name: 'Twitter', icon: 'T' },
                { name: 'LinkedIn', icon: 'L' },
                { name: 'YouTube', icon: 'Y' }
              ].map((social, index) => (
                <button 
                  key={social.name}
                  className="w-10 h-10 bg-gray-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors duration-300 group"
                  title={social.name}
                >
                  <span className="text-sm font-bold group-hover:scale-110 transition-transform duration-200">
                    {social.icon}
                  </span>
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
                'Subventions automatisées',
                'Analytics avancées',
                'Rapports détaillés'
              ].map((item, index) => (
                <li key={index}>
                  <a href="#" className="text-gray-300 hover:text-white transition-colors duration-200 text-sm hover:underline">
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
                <MapPin className="h-4 w-4 text-green-500" />
                ORMVA Souss-Massa, Agadir
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-green-500" />
                <a href="mailto:contact.orsm@ormvasm.ma" className="hover:text-white transition-colors">
                  contact.orsm@ormvasm.ma
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-green-500" />
                <a href="tel:+212528000000" className="hover:text-white transition-colors">
                  +212 528 84 65 21
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-500" />
                Support 24/7 disponible
              </li>
            </ul>
            
            {/* Newsletter signup */}
            <div className="mt-6">
              <h5 className="font-medium text-green-400 mb-2">Newsletter</h5>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Votre email"
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-green-500 transition-colors"
                />
                <button className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2025 ORMVA Souss-Massa - Tous droits réservés
            </p>
            <div className="flex gap-6 text-sm">
              {[
                'Politique de confidentialité', 
                'Conditions d\'utilisation', 
                'Cookies',
                'Mentions légales'
              ].map((item, index) => (
                <a 
                  key={index}
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline"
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
    <div className="min-h-screen">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <AboutSection />
      <CTASection />
      <Footer />
    </div>
  );
};

export default HomePage;