import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function ResolveQueryModal({ isOpen, onClose, queryId, onResolved }) {
  const [resolutionText, setResolutionText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error('File size should be less than 5MB');
      return;
    }
    setSelectedFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!resolutionText.trim()) {
      toast.error('Please provide resolution notes');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('resolutionText', resolutionText);
      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const response = await api.put(`/api/dashboard/resolve/${queryId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Query resolved successfully!');
      onResolved(response.data);
      handleClose();
    } catch (error) {
      console.error('Error resolving query:', error);
      toast.error(error.response?.data?.message || 'Failed to resolve query');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setResolutionText('');
    setSelectedFile(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-white">Resolve Query</h3>
                <button
                  onClick={handleClose}
                  className="text-gray-400 hover:text-white transition-colors"
                  disabled={isSubmitting}
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="resolutionText" className="block text-sm font-medium text-gray-300 mb-1">
                    Resolution Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="resolutionText"
                    rows={4}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Provide a detailed resolution for this query..."
                    value={resolutionText}
                    onChange={(e) => setResolutionText(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Attach File (Optional)
                  </label>
                  <div className="mt-1 flex items-center">
                    <label className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-center px-4 py-2 border-2 border-dashed border-gray-600 rounded-lg hover:border-indigo-500 transition-colors">
                        <Upload className="w-5 h-5 mr-2 text-gray-400" />
                        <span className="text-sm text-gray-300">
                          {selectedFile ? selectedFile.name : 'Click to upload file (max 5MB)'}
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          onChange={handleFileChange}
                          accept=".pdf,.jpg,.jpeg,.png"
                          disabled={isSubmitting}
                        />
                      </div>
                    </label>
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        className="ml-2 p-1 text-gray-400 hover:text-red-400 transition-colors"
                        disabled={isSubmitting}
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Supported formats: PDF, JPG, PNG (max 5MB)
                  </p>
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!resolutionText.trim() || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Resolving...
                      </>
                    ) : (
                      'Resolve Query'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
