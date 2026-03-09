import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import MainHeader from '../components/layout/MainHeader';
import { Mail, MessageSquare, User, Send, CheckCircle, AlertCircle, MapPin, Phone, Globe } from 'lucide-react';
import emailjs from '@emailjs/browser';
import toast from 'react-hot-toast';

const ContactUs = () => {
  const formRef = useRef();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      // EmailJS configuration from environment variables
      const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

      // Check if EmailJS is configured
      if (!serviceId || !templateId || !publicKey || 
          serviceId === 'your_service_id_here' || 
          templateId === 'your_template_id_here' || 
          publicKey === 'your_public_key_here') {
        toast.error('Email service is not configured. Please contact the administrator.');
        setLoading(false);
        return;
      }

      // Send email using EmailJS
      const result = await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: formData.name,
          from_email: formData.email,
          reply_to: formData.email,
          subject: formData.subject,
          message: formData.message,
          to_name: 'CodeMeet Team'
        },
        publicKey
      );

      if (result.status === 200) {
        setSubmitted(true);
        toast.success('Message sent successfully! We\'ll get back to you soon.');
        // Reset form
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: ''
        });
      }
    } catch (error) {
      console.error('EmailJS Error:', error);
      toast.error('Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        
        .hero-title { font-family: 'Syne', sans-serif; }
        .mono { font-family: 'DM Mono', monospace; }
        
        .contact-card {
          background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%);
          border: 1px solid rgba(255,255,255,0.07);
          transition: all 0.35s ease;
          position: relative;
          overflow: hidden;
        }
        .contact-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(6,182,212,0.06) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.35s ease;
          pointer-events: none;
        }
        .contact-card:hover {
          border-color: rgba(6,182,212,0.35);
          transform: translateY(-4px);
          box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(6,182,212,0.08);
        }
        .contact-card:hover::before { opacity: 1; }
        
        .input-field {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.08);
          transition: all 0.3s ease;
        }
        .input-field:focus {
          outline: none;
          border-color: rgba(6,182,212,0.5);
          box-shadow: 0 0 0 3px rgba(6,182,212,0.1);
          background: rgba(255,255,255,0.04);
        }
        
        .cta-primary {
          background: linear-gradient(135deg, #0891b2, #2563eb);
          box-shadow: 0 0 40px rgba(6,182,212,0.3), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .cta-primary::after {
          content: '';
          position: absolute;
          top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%);
          transform: translateX(-100%);
          transition: transform 0.6s ease;
        }
        .cta-primary:hover {
          box-shadow: 0 0 60px rgba(6,182,212,0.5), inset 0 1px 0 rgba(255,255,255,0.2);
          transform: translateY(-2px);
        }
        .cta-primary:hover::after { transform: translateX(100%); }
        .cta-primary:disabled {
          background: linear-gradient(135deg, rgba(100,116,139,0.3), rgba(71,85,105,0.3));
          box-shadow: none;
          cursor: not-allowed;
        }
      `}</style>
      
      <MainHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/20 mb-6" style={{ background: 'rgba(6,182,212,0.08)' }}>
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-300 text-sm font-medium mono" style={{ letterSpacing: '0.05em' }}>GET IN TOUCH</span>
          </div>
          <h1 className="hero-title text-5xl sm:text-6xl font-bold mb-6" style={{ letterSpacing: '-0.02em' }}>
            Contact <span className="text-transparent bg-clip-text" style={{ background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Us</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto" style={{ lineHeight: 1.7, fontWeight: 300 }}>
            Have questions, feedback, or need support? We'd love to hear from you. 
            Fill out the form below and our team will get back to you as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information Cards */}
          <div className="lg:col-span-1 space-y-6">
            {/* Email Card */}
            <div className="contact-card rounded-2xl p-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)' }}>
                <Mail className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Email Us</h3>
              <p className="text-slate-500 text-sm mb-3">Send us an email anytime</p>
              <a href="mailto:support@codemeet.dev" className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm">
                support@codemeet.dev
              </a>
            </div>

            {/* Location Card */}
            <div className="contact-card rounded-2xl p-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(129,140,248,0.15)', border: '1px solid rgba(129,140,248,0.3)' }}>
                <MapPin className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Visit Us</h3>
              <p className="text-slate-500 text-sm mb-3">Come say hello at our office</p>
              <p className="text-slate-400 text-sm leading-relaxed">
                123 Tech Street<br />
                Innovation Hub, Floor 5<br />
                San Francisco, CA 94103
              </p>
            </div>

            {/* Phone Card */}
            <div className="contact-card rounded-2xl p-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)' }}>
                <Phone className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Call Us</h3>
              <p className="text-slate-500 text-sm mb-3">Mon-Fri from 9am to 6pm</p>
              <a href="tel:+15551234567" className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm">
                +1 (555) 123-4567
              </a>
            </div>

            {/* Social Links */}
            <div className="contact-card rounded-2xl p-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
                <Globe className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Follow Us</h3>
              <p className="text-slate-500 text-sm mb-4">Stay connected on social media</p>
              <div className="flex gap-3">
                <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-white text-sm">𝕏</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-white text-sm">in</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-white text-sm">⚡</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="contact-card rounded-2xl p-8 sm:p-10">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(52,211,153,0.15)', border: '2px solid rgba(52,211,153,0.4)' }}>
                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h3 className="hero-title text-2xl font-bold text-white mb-4">Message Sent Successfully!</h3>
                  <p className="text-slate-400 mb-8">
                    Thank you for reaching out. We've received your message and will get back to you within 24-48 hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="cta-primary px-6 py-3 text-white rounded-lg font-medium"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Name Input */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
                        Your Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="John Doe"
                          required
                          className="input-field w-full pl-12 pr-4 py-3 rounded-lg text-white placeholder-slate-600"
                        />
                      </div>
                    </div>

                    {/* Email Input */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="john@example.com"
                          required
                          className="input-field w-full pl-12 pr-4 py-3 rounded-lg text-white placeholder-slate-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Subject Input */}
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-slate-300 mb-2">
                      Subject *
                    </label>
                    <div className="relative">
                      <MessageSquare className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="How can we help you?"
                        required
                        className="input-field w-full pl-12 pr-4 py-3 rounded-lg text-white placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Message Textarea */}
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us more about your inquiry..."
                      required
                      rows="6"
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-slate-600 resize-none"
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center justify-between pt-4">
                    <p className="text-sm text-slate-500">
                      <span className="text-cyan-400">*</span> Required fields
                    </p>
                    <button
                      type="submit"
                      disabled={loading}
                      className="cta-primary px-8 py-3 text-white rounded-lg font-medium flex items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* FAQ Quick Links */}
        <div className="mt-16 text-center">
          <p className="text-slate-500 mb-4">Looking for quick answers?</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/features"
              className="px-6 py-2 rounded-lg transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <span className="text-slate-300 hover:text-white">View Features</span>
            </Link>
            <Link
              to="/how-it-works"
              className="px-6 py-2 rounded-lg transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <span className="text-slate-300 hover:text-white">How It Works</span>
            </Link>
            <Link
              to="/demo"
              className="px-6 py-2 rounded-lg transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <span className="text-slate-300 hover:text-white">Try Demo</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
