import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

interface TutorialStep {
  id: number;
  title: string;
  content: string;
  icon: string;
  target: 'dashboard' | 'decisions' | 'objectives' | 'markets' | 'center';
  position: 'left' | 'center' | 'right';
}

const STEPS: TutorialStep[] = [
  {
    id: 1,
    icon: '📊',
    title: 'Vos indicateurs économiques',
    content: 'Le tableau de bord (colonne gauche) affiche l\'état de votre économie. Surveillez surtout l\'inflation, la dette et la confiance — ce sont vos ennemis principaux. Les flèches ↑↓ indiquent la tendance par rapport au trimestre précédent.',
    target: 'dashboard',
    position: 'left',
  },
  {
    id: 2,
    icon: '🎯',
    title: 'Vos objectifs',
    content: 'Chaque pays a 3 objectifs uniques à accomplir (colonne droite, en haut). Complétez-les pour marquer des points. Le jeu continue même après la victoire — visez le meilleur score possible !',
    target: 'objectives',
    position: 'right',
  },
  {
    id: 3,
    icon: '🧠',
    title: 'Prendre une décision',
    content: 'Chaque trimestre, choisissez UNE décision dans le panneau (colonne droite). Chaque décision a des effets immédiats et des effets différés — pensez aux conséquences à long terme. Une décision utilisée est grisée jusqu\'au prochain trimestre.',
    target: 'decisions',
    position: 'right',
  },
  {
    id: 4,
    icon: '🌍',
    title: 'Événements mondiaux',
    content: 'Des crises surgissent aléatoirement (pandémie, choc pétrolier, guerre commerciale...). Certains vous demanderont de choisir une réponse avec des trade-offs différents. Suivez les marchés galactiques au centre pour anticiper.',
    target: 'center',
    position: 'center',
  },
  {
    id: 5,
    icon: '⏭️',
    title: 'Avancer dans le temps',
    content: 'Cliquez sur "Passer le trimestre" pour valider votre tour. Les effets différés de vos décisions passées s\'appliquent alors. Vous pouvez aussi passer sans décision si aucune option n\'est favorable.',
    target: 'decisions',
    position: 'right',
  },
];

const STORAGE_KEY = 'worldstate_tutorial_done';

export function Tutorial() {
  const turn = useGameStore(s => s.turn);
  const phase = useGameStore(s => s.phase);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (dismissed) return;
    const done = localStorage.getItem(STORAGE_KEY);
    if (done) return;
    if (turn === 1) {
      setStep(0);
      setVisible(true);
    }
  }, [phase, turn]);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    setVisible(false);
    setDismissed(true);
    localStorage.setItem(STORAGE_KEY, '1');
  };

  if (!visible) return null;

  const current = STEPS[step];
  const positionClass = {
    left: 'left-4 lg:left-[calc(8.33%+1rem)]',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-4 lg:right-[calc(8.33%+1rem)]',
  }[current.position];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black bg-opacity-40 pointer-events-none"
      />

      {/* Bubble */}
      <div
        className={`fixed bottom-8 z-50 w-full max-w-sm ${positionClass}`}
        style={{ filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.5))' }}
      >
        <div className="bg-gray-900 border border-blue-500 rounded-2xl p-5 relative">
          {/* Step indicator */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-1">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-6 bg-blue-400' : i < step ? 'w-3 bg-blue-700' : 'w-3 bg-gray-600'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-300 text-xs transition-colors"
            >
              Passer le tutoriel ✕
            </button>
          </div>

          {/* Content */}
          <div className="flex items-start gap-3 mb-4">
            <span className="text-3xl shrink-0">{current.icon}</span>
            <div>
              <h3 className="text-white font-bold text-sm mb-1">{current.title}</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{current.content}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">{step + 1} / {STEPS.length}</span>
            <button
              onClick={handleNext}
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors font-medium"
            >
              {step < STEPS.length - 1 ? 'Suivant →' : 'C\'est parti !'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
