import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp, Globe, Users } from 'lucide-react';
import { api } from '../services/api';
import { DesignRequest, DesignRequestForm } from '../types';
import { useDesignStore } from '../store/designStore';

export function CreateDesign() {
  const navigate = useNavigate();
  const setDesignId = useDesignStore((state) => state.setDesignId);
  const setProductName = useDesignStore((state) => state.setProductName);
  
  const [formData, setFormData] = useState<DesignRequestForm>({
    productName: '',
    functionalRequirements: '',
    nonFunctionalRequirements: '',
    expectedDAU: 0,
    region: 'US',
    scale: 'medium',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'expectedDAU' ? parseInt(value) || 0 : value,
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      const normalizedFunctional = formData.functionalRequirements
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
      const normalizedNonFunctional = formData.nonFunctionalRequirements
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);

      const scaleMap: Record<string, DesignRequest['scale']> = {
        small: 'SMALL',
        medium: 'MEDIUM',
        large: 'LARGE',
        massive: 'HYPERSCALE',
      };

      const payload: DesignRequest = {
        productName: formData.productName.trim(),
        functionalRequirements: normalizedFunctional,
        nonFunctionalRequirements: normalizedNonFunctional,
        expectedDAU: formData.expectedDAU,
        region: formData.region,
        scale: scaleMap[formData.scale] ?? 'MEDIUM',
      };

      if (payload.functionalRequirements.length === 0 || payload.nonFunctionalRequirements.length === 0) {
        throw new Error('Please provide at least one functional and non-functional requirement.');
      }

      const response = await api.generateDesign(payload);
      setDesignId(response.designId);
      setProductName(formData.productName);
      navigate(`/workspace/${response.designId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate design. Please try again.';
      setError(message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-400">AI-Powered System Design</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-100 mb-4">
            Design Your System Architecture
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Provide your requirements and let our AI generate a comprehensive system design
            with high-level and low-level architecture diagrams.
          </p>
        </div>
        
        {/* Form */}
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl shadow-2xl p-8 border border-slate-700">
            <div className="space-y-6">
              {/* Product Name */}
              <div>
                <label htmlFor="productName" className="block text-sm font-medium text-slate-300 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  id="productName"
                  name="productName"
                  required
                  value={formData.productName}
                  onChange={handleChange}
                  placeholder="e.g., Instagram, Netflix, Uber"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              {/* Functional Requirements */}
              <div>
                <label htmlFor="functionalRequirements" className="block text-sm font-medium text-slate-300 mb-2">
                  Functional Requirements *
                </label>
                <textarea
                  id="functionalRequirements"
                  name="functionalRequirements"
                  required
                  value={formData.functionalRequirements}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe what your system should do (e.g., user authentication, photo upload, real-time chat)"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              {/* Non-Functional Requirements */}
              <div>
                <label htmlFor="nonFunctionalRequirements" className="block text-sm font-medium text-slate-300 mb-2">
                  Non-Functional Requirements *
                </label>
                <textarea
                  id="nonFunctionalRequirements"
                  name="nonFunctionalRequirements"
                  required
                  value={formData.nonFunctionalRequirements}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe quality attributes (e.g., 99.9% availability, low latency, high consistency)"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              {/* Grid for smaller inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Expected DAU */}
                <div>
                  <label htmlFor="expectedDAU" className="block text-sm font-medium text-slate-300 mb-2">
                    <Users className="w-4 h-4 inline mr-1" />
                    Expected DAU *
                  </label>
                  <input
                    type="number"
                    id="expectedDAU"
                    name="expectedDAU"
                    required
                    min="0"
                    value={formData.expectedDAU}
                    onChange={handleChange}
                    placeholder="1000000"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                {/* Region */}
                <div>
                  <label htmlFor="region" className="block text-sm font-medium text-slate-300 mb-2">
                    <Globe className="w-4 h-4 inline mr-1" />
                    Region *
                  </label>
                  <select
                    id="region"
                    name="region"
                    required
                    value={formData.region}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="US">United States</option>
                    <option value="EU">Europe</option>
                    <option value="ASIA">Asia</option>
                    <option value="GLOBAL">Global</option>
                  </select>
                </div>
                
                {/* Scale */}
                <div>
                  <label htmlFor="scale" className="block text-sm font-medium text-slate-300 mb-2">
                    <TrendingUp className="w-4 h-4 inline mr-1" />
                    Scale *
                  </label>
                  <select
                    id="scale"
                    name="scale"
                    required
                    value={formData.scale}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                    <option value="massive">Massive</option>
                  </select>
                </div>
              </div>
              
              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Design...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate System Design
                  </>
                )}
              </button>
            </div>
          </form>
          
          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">AI-Powered</h3>
              <p className="text-sm text-slate-400">
                Our AI analyzes your requirements and generates optimal system architectures
              </p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Interactive Diagrams</h3>
              <p className="text-sm text-slate-400">
                Explore your design with interactive, zoomable diagrams
              </p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Export Ready</h3>
              <p className="text-sm text-slate-400">
                Download your designs as PNG or PDF for presentations
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
