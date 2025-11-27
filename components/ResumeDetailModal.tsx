import React from 'react';
import { ResumeData } from '../types';
import { X, Briefcase, GraduationCap, Code } from 'lucide-react';

interface ResumeDetailModalProps {
  resume: ResumeData;
  onClose: () => void;
}

const ResumeDetailModal: React.FC<ResumeDetailModalProps> = ({ resume, onClose }) => {
  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" 
      onClick={onClose}
    >
      <div 
        className="bg-white w-full max-w-2xl max-h-[90vh] rounded shadow-2xl overflow-hidden flex flex-col relative transform transition-all animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition z-10"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-8 font-serif custom-scrollbar">
          {/* Header */}
          <div className="border-b-4 border-gray-900 pb-6 mb-8 text-center">
            <h1 className="text-4xl font-bold uppercase tracking-widest mb-2 text-gray-900">{resume.name}</h1>
            <p className="text-xl font-semibold text-gray-600 uppercase mb-4 tracking-wide">{resume.title}</p>
            <div className="text-sm text-gray-500 flex flex-wrap justify-center gap-x-6 gap-y-2 italic font-sans">
               <span>{resume.email}</span>
               <span className="hidden sm:inline">•</span>
               <span>(555) 012-3456</span>
               <span className="hidden sm:inline">•</span>
               <span>{resume.id.split('-')[1] || 'New York, NY'}</span>
            </div>
          </div>

          <div className="space-y-8 text-gray-800">
            {/* Summary */}
            <section>
              <h3 className="text-sm font-bold uppercase border-b-2 border-gray-300 mb-3 tracking-wider text-gray-900 flex items-center gap-2">
                Summary
              </h3>
              <p className="text-justify leading-relaxed text-lg">
                {resume.summary}
              </p>
            </section>

            {/* Experience */}
            <section>
              <h3 className="text-sm font-bold uppercase border-b-2 border-gray-300 mb-3 tracking-wider text-gray-900 flex items-center gap-2">
                <Briefcase size={16} /> Experience
              </h3>
              <ul className="list-disc list-outside ml-5 space-y-3">
                {resume.experience.map((exp, i) => (
                  <li key={i} className="pl-1 leading-relaxed">
                    <span className="font-medium text-lg">{exp}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Two Column Layout for Ed/Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Education */}
              <section>
                <h3 className="text-sm font-bold uppercase border-b-2 border-gray-300 mb-3 tracking-wider text-gray-900 flex items-center gap-2">
                  <GraduationCap size={16} /> Education
                </h3>
                <p className="font-medium text-lg leading-relaxed">{resume.education}</p>
              </section>

              {/* Skills */}
              <section>
                <h3 className="text-sm font-bold uppercase border-b-2 border-gray-300 mb-3 tracking-wider text-gray-900 flex items-center gap-2">
                  <Code size={16} /> Skills
                </h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {resume.skills.map((skill, i) => (
                    <span key={i} className="bg-gray-100 px-3 py-1.5 rounded text-sm font-medium text-gray-700 border border-gray-200 font-sans">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-between items-center text-xs text-gray-400 uppercase tracking-widest font-sans">
          <span>Confidential Candidate Profile</span>
          <span>ID: {resume.id.slice(0, 8)}</span>
        </div>
      </div>
    </div>
  );
};

export default ResumeDetailModal;