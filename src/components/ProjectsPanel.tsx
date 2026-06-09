import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { PROJECTS, PROJECT_CATEGORY_LABELS, PROJECT_CATEGORY_COLORS } from '../engine/projects';

export function ProjectsPanel() {
  const activeProject = useGameStore(s => s.activeProject);
  const completedProjects = useGameStore(s => s.completedProjects ?? []);
  const playerCountry = useGameStore(s => s.countries[s.playerCountry]);
  const startProject = useGameStore(s => s.startProject);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const activeProj = activeProject ? PROJECTS.find(p => p.id === activeProject.projectId) : null;

  const categories = Array.from(new Set(PROJECTS.map(p => p.category)));

  const availableProjects = PROJECTS.filter(p => {
    if (completedProjects.includes(p.id)) return false;
    if (activeProject?.projectId === p.id) return false;
    if (selectedCategory && p.category !== selectedCategory) return false;
    return true;
  });

  const progressPercent = activeProject && activeProj
    ? Math.round(((activeProj.cost - activeProject.turnsLeft) / activeProj.cost) * 100)
    : 0;

  const progressBars = activeProject && activeProj
    ? Array.from({ length: activeProj.cost }, (_, i) => i < (activeProj.cost - activeProject.turnsLeft))
    : [];

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-3 border-b border-gray-700">
        <h3 className="text-sm font-bold text-white">🔬 Projets structurels</h3>
      </div>

      <div className="p-3 space-y-3">
        {/* Active project */}
        {activeProj && activeProject ? (
          <div className="bg-blue-950 border border-blue-700 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-lg">{activeProj.icon}</span>
              <div>
                <div className="text-blue-300 font-bold text-xs">{activeProj.label}</div>
                <div className="text-xs text-blue-500 capitalize">{PROJECT_CATEGORY_LABELS[activeProj.category]}</div>
              </div>
            </div>
            {/* Progress bar */}
            <div className="flex gap-0.5 mb-1">
              {progressBars.map((done, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-sm ${done ? 'bg-blue-400' : 'bg-gray-600'}`}
                />
              ))}
            </div>
            <div className="text-xs text-blue-400">
              {activeProject.turnsLeft} tour{activeProject.turnsLeft > 1 ? 's' : ''} restant{activeProject.turnsLeft > 1 ? 's' : ''}
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-xs">Aucun projet en cours.</p>
        )}

        {/* Category filters */}
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
              !selectedCategory ? 'bg-gray-500 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            Tous
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                selectedCategory === cat ? 'bg-gray-500 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
              }`}
            >
              {PROJECT_CATEGORY_LABELS[cat as keyof typeof PROJECT_CATEGORY_LABELS]}
            </button>
          ))}
        </div>

        {/* Available projects */}
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {availableProjects.map(proj => {
            const canStart = !activeProject;
            const meetsPrereq = !proj.prerequisite || proj.prerequisite(playerCountry);

            return (
              <div key={proj.id} className={`bg-gray-900 border rounded-lg p-2.5 ${meetsPrereq ? 'border-gray-700' : 'border-gray-800 opacity-60'}`}>
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{proj.icon}</span>
                    <div>
                      <div className="text-white text-xs font-medium">{proj.label}</div>
                      <div className={`text-xs ${PROJECT_CATEGORY_COLORS[proj.category]}`}>
                        {PROJECT_CATEGORY_LABELS[proj.category]} · {proj.cost} tours
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-400 mb-1.5">{proj.description}</div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {Object.entries(proj.permanentEffects).map(([key, val]) => (
                    <span key={key} className={`text-xs px-1 rounded ${(val as number) > 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      {key}: {(val as number) > 0 ? '+' : ''}{val}
                    </span>
                  ))}
                </div>
                {!meetsPrereq && proj.prerequisiteLabel && (
                  <div className="text-xs text-orange-400 mb-1">🔒 {proj.prerequisiteLabel}</div>
                )}
                <button
                  onClick={() => canStart && meetsPrereq && startProject(proj.id)}
                  disabled={!canStart || !meetsPrereq}
                  className={`w-full text-xs py-1.5 rounded font-medium transition-colors ${
                    canStart && meetsPrereq
                      ? 'bg-purple-700 hover:bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {!meetsPrereq ? 'Prérequis non rempli' : activeProject ? 'Projet déjà en cours' : 'Lancer le projet'}
                </button>
              </div>
            );
          })}
          {availableProjects.length === 0 && (
            <p className="text-gray-500 text-xs text-center py-2">Tous les projets sont terminés ou en cours.</p>
          )}
        </div>

        {/* Completed projects */}
        {completedProjects.length > 0 && (
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Terminés</div>
            <div className="flex flex-wrap gap-1">
              {completedProjects.map(id => {
                const proj = PROJECTS.find(p => p.id === id);
                return proj ? (
                  <span key={id} className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">
                    {proj.icon} {proj.label}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
