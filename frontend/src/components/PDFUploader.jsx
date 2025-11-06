import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, BookOpen, Play, Download, ChevronRight, Loader2 } from 'lucide-react';
import api from '../services/api';

const PDFUploader = ({ onTextExtracted, onClose }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [selectedChunk, setSelectedChunk] = useState(null);
  const [pageRange, setPageRange] = useState({ start: '', end: '' });
  const [extractMode, setExtractMode] = useState('full'); // full, pages, chunks

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setExtractedData(null);
      setChunks([]);
    } else {
      alert('Please select a valid PDF file');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      setExtractedData(null);
      setChunks([]);
    } else {
      alert('Please drop a valid PDF file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const extractText = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      if (extractMode === 'pages' && pageRange.start) {
        formData.append('start_page', pageRange.start);
        if (pageRange.end) {
          formData.append('end_page', pageRange.end);
        }
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/pdf/extract`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.success) {
        setExtractedData(data);
        
        // If chunks are available, process them
        if (data.chunks && data.chunks.length > 0) {
          setChunks(data.chunks);
          if (extractMode === 'full') {
            setExtractMode('chunks');
          }
        }
      } else {
        throw new Error(data.error || 'Failed to extract text');
      }
    } catch (error) {
      console.error('Error extracting PDF:', error);
      alert('Failed to extract text from PDF: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getChunks = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/pdf/chunks`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.success) {
        setChunks(data.chunks);
        setExtractMode('chunks');
      } else {
        throw new Error(data.error || 'Failed to get chunks');
      }
    } catch (error) {
      console.error('Error getting chunks:', error);
      alert('Failed to process PDF: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const useExtractedText = () => {
    if (extractMode === 'chunks' && selectedChunk !== null) {
      const chunk = chunks[selectedChunk];
      if (chunk) {
        onTextExtracted(chunk.text);
      }
    } else if (extractedData) {
      onTextExtracted(extractedData.full_text || extractedData.text || '');
    }
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            PDF to Audiobook
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* File Upload Area */}
        {!file ? (
          <div
            className="border-2 border-dashed border-gray-700 rounded-xl p-12 text-center hover:border-purple-500 transition-colors"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">
              Drag and drop your PDF here, or click to browse
            </p>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
              id="pdf-upload"
            />
            <label
              htmlFor="pdf-upload"
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-pointer inline-block"
            >
              Choose PDF File
            </label>
            <p className="text-gray-500 text-sm mt-4">
              Maximum file size: 10MB
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Info */}
            <div className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-purple-400" />
                <div>
                  <p className="text-white font-medium">{file.name}</p>
                  <p className="text-gray-400 text-sm">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setExtractedData(null);
                  setChunks([]);
                  setExtractMode('full');
                }}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Extraction Options */}
            <div className="bg-gray-800 rounded-lg p-4 space-y-4">
              <h3 className="text-white font-medium mb-3">Extraction Options</h3>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setExtractMode('full')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    extractMode === 'full'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Full Document
                </button>
                <button
                  onClick={() => setExtractMode('pages')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    extractMode === 'pages'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Page Range
                </button>
                <button
                  onClick={() => {
                    setExtractMode('chunks');
                    if (chunks.length === 0) getChunks();
                  }}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    extractMode === 'chunks'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Chapters/Chunks
                </button>
              </div>

              {/* Page Range Input */}
              {extractMode === 'pages' && (
                <div className="flex gap-3 items-center">
                  <input
                    type="number"
                    placeholder="Start page"
                    value={pageRange.start}
                    onChange={(e) => setPageRange({ ...pageRange, start: e.target.value })}
                    className="px-3 py-2 bg-gray-700 text-white rounded-lg w-32"
                    min="1"
                  />
                  <span className="text-gray-400">to</span>
                  <input
                    type="number"
                    placeholder="End page"
                    value={pageRange.end}
                    onChange={(e) => setPageRange({ ...pageRange, end: e.target.value })}
                    className="px-3 py-2 bg-gray-700 text-white rounded-lg w-32"
                    min="1"
                  />
                </div>
              )}
            </div>

            {/* Extract Button */}
            {!extractedData && extractMode !== 'chunks' && (
              <button
                onClick={extractText}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Extracting Text...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    Extract Text
                  </>
                )}
              </button>
            )}

            {/* Chunks Display */}
            {extractMode === 'chunks' && chunks.length > 0 && (
              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-white font-medium mb-3">
                  Select Chapter/Chunk ({chunks.length} total)
                </h3>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {chunks.map((chunk, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedChunk(index)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedChunk === index
                          ? 'bg-purple-600/20 border border-purple-500'
                          : 'bg-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-white">
                          Chapter {chunk.number}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {chunk.char_count} chars • {chunk.estimated_duration}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                        {chunk.text.substring(0, 100)}...
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extracted Data Preview */}
            {extractedData && (
              <div className="bg-gray-800 rounded-lg p-4 space-y-3">
                <h3 className="text-white font-medium">Extracted Content</h3>
                
                {extractedData.metadata && (
                  <div className="text-sm text-gray-400 space-y-1">
                    {extractedData.metadata.title && (
                      <p>Title: {extractedData.metadata.title}</p>
                    )}
                    {extractedData.metadata.author && (
                      <p>Author: {extractedData.metadata.author}</p>
                    )}
                    {extractedData.metadata.pages && (
                      <p>Pages: {extractedData.metadata.pages}</p>
                    )}
                    {extractedData.estimated_audio_duration && (
                      <p>Est. Audio Duration: {extractedData.estimated_audio_duration}</p>
                    )}
                  </div>
                )}
                
                <div className="bg-gray-900 rounded-lg p-3 max-h-40 overflow-y-auto">
                  <p className="text-gray-300 text-sm whitespace-pre-wrap">
                    {(extractedData.full_text || extractedData.text || '').substring(0, 500)}...
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {(extractedData || (extractMode === 'chunks' && selectedChunk !== null)) && (
              <div className="flex gap-3">
                <button
                  onClick={useExtractedText}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2"
                >
                  <ChevronRight className="w-5 h-5" />
                  Use This Text
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default PDFUploader;
