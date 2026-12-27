import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Project } from '../../types';
import { ProjectDetailModal } from './ProjectDetailModal';
import { Building, MapPin, Calendar, Camera, ArrowRight } from 'lucide-react';

export const ProjectsSection: React.FC = () => {
  const { projects } = useWebsiteData();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = ['All', 'Residential', 'Commercial', 'Renovation', 'Industrial', 'Other'];

  const publishedProjects = projects.filter((p) => p.is_published);

  const filteredProjects = activeCategory === 'All'
    ? publishedProjects
    : publishedProjects.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="py-24 bg-dark-900 border-t border-dark-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-950 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Building className="w-3.5 h-3.5" />
            <span>Master Portfolio</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Completed Construction Projects
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            A curated portfolio of high-end private residences, commercial facilities, and architectural renovations delivered under the engineering direction of Mohammad Mahfooz.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                activeCategory === category
                  ? 'bg-gold-500 text-dark-950 shadow-md shadow-gold-500/20 font-bold'
                  : 'bg-dark-950 text-slate-300 hover:text-white border border-dark-700 hover:border-gold-500/40'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 bg-dark-950 rounded-2xl border border-dark-800">
            <Building className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-300">No projects found in this category</h3>
            <p className="text-xs text-slate-500 mt-1">Please select another category or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project) => {
              const photoCount = project.photos?.length || (project.cover_image_url ? 1 : 0);

              return (
                <div
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className="bg-dark-950 border border-dark-800 hover:border-gold-500/40 rounded-2xl overflow-hidden glow-card cursor-pointer group flex flex-col justify-between"
                >
                  {/* Project Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                    {project.cover_image_url ? (
                      <img
                        src={project.cover_image_url}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-95"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-dark-950 text-slate-600">
                        <Building className="w-10 h-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent opacity-80" />

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full bg-dark-950/80 border border-gold-500/30 text-gold-400 text-[11px] font-semibold backdrop-blur-md">
                        {project.category}
                      </span>
                    </div>

                    {/* Photo Count Pill */}
                    <div className="absolute bottom-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dark-950/80 border border-dark-700 text-slate-300 text-[11px] backdrop-blur-md">
                      <Camera className="w-3.5 h-3.5 text-gold-400" />
                      <span>{photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}</span>
                    </div>
                  </div>

                  {/* Project Summary */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold font-display text-white group-hover:text-gold-300 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    {/* Meta pills */}
                    <div className="pt-3 border-t border-dark-800 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gold-400" />
                        <span className="truncate max-w-[140px]">{project.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-400" />
                        <span>{project.completion_year}</span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 flex items-center justify-between text-xs font-semibold text-gold-400 group-hover:text-gold-300">
                      <span>View Specifications & Gallery</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox / Project Details Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
